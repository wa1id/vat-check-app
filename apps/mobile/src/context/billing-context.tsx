import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { Linking, NativeModules, Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  type PurchasesEntitlementInfo,
  type PurchasesError,
  type PurchasesOffering,
} from 'react-native-purchases';
import RevenueCatUI, { CustomVariableValue, PAYWALL_RESULT } from 'react-native-purchases-ui';

const FREE_LOOKUP_LIMIT = 2;
const FREE_LOOKUP_STORAGE_KEY = 'vat-check-eu.free-lookups-used.v1';
const DEFAULT_ENTITLEMENT_ID = 'VAT Check EU Pro';
// Test-store key: only ever used in dev builds. Production must supply
// EXPO_PUBLIC_RC_API_KEY or a platform-specific key via EAS env vars.
const DEV_FALLBACK_REVENUECAT_API_KEY = 'test_KfMSbKlPDulqUOlBuYevyPaQYaY';

/** Translated by the screens; the raw SDK detail only goes to the dev console. */
export type BillingErrorCode = 'OFFLINE' | 'PURCHASES_UNAVAILABLE' | 'RESTORE_FAILED';

export type RestoreOutcome = 'cancelled' | 'failed' | 'nothing_found' | 'restored';

type BillingContextValue = {
  activeEntitlement: PurchasesEntitlementInfo | null;
  billingError: BillingErrorCode | null;
  canLookup: boolean;
  customerInfo: CustomerInfo | null;
  currentOffering: PurchasesOffering | null;
  freeLookupLimit: number;
  hasActiveSubscription: boolean;
  isConfigured: boolean;
  isHydrated: boolean;
  isNativeBillingSupported: boolean;
  isPurchasePending: boolean;
  isRestorePending: boolean;
  openCustomerCenter: () => Promise<boolean>;
  presentPaywall: () => Promise<boolean>;
  remainingFreeLookups: number;
  restorePurchases: () => Promise<RestoreOutcome>;
  recordLookup: () => void;
};

const BillingContext = createContext<BillingContextValue | null>(null);

function getRevenueCatApiKey() {
  const genericApiKey = process.env.EXPO_PUBLIC_RC_API_KEY?.trim();

  if (genericApiKey) {
    return genericApiKey;
  }

  const platformApiKey =
    Platform.OS === 'ios'
      ? process.env.EXPO_PUBLIC_RC_APPLE_API_KEY?.trim()
      : Platform.OS === 'android'
        ? process.env.EXPO_PUBLIC_RC_GOOGLE_API_KEY?.trim()
        : undefined;

  if (platformApiKey) {
    return platformApiKey;
  }

  return __DEV__ ? DEV_FALLBACK_REVENUECAT_API_KEY : undefined;
}

function getEntitlementId() {
  return process.env.EXPO_PUBLIC_RC_ENTITLEMENT_ID?.trim() || DEFAULT_ENTITLEMENT_ID;
}

function getRevenueCatNativeModuleAvailability() {
  return {
    purchases: Boolean(NativeModules.RNPurchases),
    paywalls: Boolean(NativeModules.RNPaywalls),
    customerCenter: Boolean(NativeModules.RNCustomerCenter),
  };
}

function hasRequiredRevenueCatNativeModules() {
  const modules = getRevenueCatNativeModuleAvailability();

  return modules.purchases && modules.paywalls && modules.customerCenter;
}

function getMissingNativeModulesMessage() {
  return 'RevenueCat native modules are missing from this dev build. Install the latest iOS development build after adding react-native-purchases and react-native-purchases-ui.';
}

function getPreferredLocaleOverride() {
  return getLocales()[0]?.languageTag ?? null;
}

function logBillingIssue(detail: unknown) {
  if (__DEV__) {
    console.warn('[billing]', detail);
  }
}

/** Null means the user backed out themselves, which is not an error. */
function getBillingErrorCode(
  error: unknown,
  fallback: BillingErrorCode = 'PURCHASES_UNAVAILABLE',
): BillingErrorCode | null {
  const code = error && typeof error === 'object' ? (error as Partial<PurchasesError>).code : undefined;

  switch (code) {
    case Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR:
      return null;
    case Purchases.PURCHASES_ERROR_CODE.NETWORK_ERROR:
    case Purchases.PURCHASES_ERROR_CODE.OFFLINE_CONNECTION_ERROR:
      return 'OFFLINE';
    default:
      return fallback;
  }
}

function hasEntitlement(customerInfo: CustomerInfo | null) {
  return typeof customerInfo?.entitlements.active[getEntitlementId()] !== 'undefined';
}

function normalizeFreeLookupCount(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.min(FREE_LOOKUP_LIMIT, Math.floor(value))
    : 0;
}

export function BillingProvider({ children }: PropsWithChildren) {
  const [billingError, setBillingError] = useState<BillingErrorCode | null>(null);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [currentOffering, setCurrentOffering] = useState<PurchasesOffering | null>(null);
  const [freeLookupsUsed, setFreeLookupsUsed] = useState(0);
  const [isConfigured, setIsConfigured] = useState(false);
  const [isPurchasePending, setIsPurchasePending] = useState(false);
  const [isRestorePending, setIsRestorePending] = useState(false);
  const [isUsageHydrated, setIsUsageHydrated] = useState(false);
  const [subscriptionReady, setSubscriptionReady] = useState(false);
  const isPaywallPresenting = useRef(false);

  const persistFreeLookupCount = useEffectEvent(async (nextCount: number) => {
    await AsyncStorage.setItem(FREE_LOOKUP_STORAGE_KEY, JSON.stringify(nextCount));
  });

  // Customer info and offerings are deliberately fetched apart. The entitlement
  // decides whether a paying customer gets in, the offering only decides what
  // the paywall shows — so a failed offerings request must never take a good
  // customer info response down with it and lock a subscriber out.
  const refreshCustomerInfo = useEffectEvent(async () => {
    const nextCustomerInfo = await Purchases.getCustomerInfo();

    setCustomerInfo(nextCustomerInfo);

    return nextCustomerInfo;
  });

  const refreshOffering = useEffectEvent(async () => {
    try {
      const { current } = await Purchases.getOfferings();

      setCurrentOffering(current);

      return current;
    } catch (error) {
      logBillingIssue(error);

      return null;
    }
  });

  const initializeBillingOnDemand = useEffectEvent(async () => {
    const apiKey = getRevenueCatApiKey();
    const isNativeBillingSupported = Platform.OS === 'ios' || Platform.OS === 'android';

    if (!isNativeBillingSupported || !apiKey) {
      logBillingIssue('Purchases are unavailable on this platform.');
      setBillingError('PURCHASES_UNAVAILABLE');
      return false;
    }

    if (!hasRequiredRevenueCatNativeModules()) {
      logBillingIssue(getMissingNativeModulesMessage());
      setBillingError('PURCHASES_UNAVAILABLE');
      return false;
    }

    try {
      await Purchases.setLogLevel(__DEV__ ? Purchases.LOG_LEVEL.DEBUG : Purchases.LOG_LEVEL.INFO);

      if (!(await Purchases.isConfigured())) {
        Purchases.configure({
          apiKey,
          preferredUILocaleOverride: getPreferredLocaleOverride(),
        });
      }

      setIsConfigured(true);
      setBillingError(null);

      return true;
    } catch (error) {
      logBillingIssue(error);
      setIsConfigured(false);
      setBillingError(getBillingErrorCode(error));
      return false;
    }
  });

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const rawValue = await AsyncStorage.getItem(FREE_LOOKUP_STORAGE_KEY);
        const parsedValue = rawValue ? JSON.parse(rawValue) : 0;

        if (!active) {
          return;
        }

        setFreeLookupsUsed(normalizeFreeLookupCount(parsedValue));
      } catch {
        if (active) {
          setFreeLookupsUsed(0);
        }
      } finally {
        if (active) {
          setIsUsageHydrated(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const apiKey = getRevenueCatApiKey();
    const isNativeBillingSupported = Platform.OS === 'ios' || Platform.OS === 'android';

    if (!isNativeBillingSupported || !apiKey) {
      setIsConfigured(false);
      setSubscriptionReady(true);
      return;
    }

    if (!hasRequiredRevenueCatNativeModules()) {
      logBillingIssue(getMissingNativeModulesMessage());
      setIsConfigured(false);
      setSubscriptionReady(true);
      return;
    }

    let active = true;
    const handleCustomerInfoUpdate = (nextCustomerInfo: CustomerInfo) => {
      if (active) {
        setCustomerInfo(nextCustomerInfo);
      }
    };

    void (async () => {
      try {
        await Purchases.setLogLevel(__DEV__ ? Purchases.LOG_LEVEL.DEBUG : Purchases.LOG_LEVEL.INFO);

        if (!(await Purchases.isConfigured())) {
          Purchases.configure({
            apiKey,
            preferredUILocaleOverride: getPreferredLocaleOverride(),
          });
        }

        Purchases.addCustomerInfoUpdateListener(handleCustomerInfoUpdate);

        if (!active) {
          return;
        }

        setIsConfigured(true);

        // Not awaited: the lookup button only needs to know the entitlement.
        void refreshOffering();

        // Failures while starting up stay quiet. Nobody asked for a purchase
        // yet, and opening the paywall re-checks the entitlement anyway.
        try {
          await refreshCustomerInfo();
        } catch (error) {
          logBillingIssue(error);
        }
      } catch (error) {
        logBillingIssue(error);

        if (active) {
          setIsConfigured(false);
        }
      } finally {
        if (active) {
          setSubscriptionReady(true);
        }
      }
    })();

    return () => {
      active = false;
      Purchases.removeCustomerInfoUpdateListener(handleCustomerInfoUpdate);
    };
  }, []);

  const recordLookup = useEffectEvent(() => {
    if (hasEntitlement(customerInfo)) {
      return;
    }

    setFreeLookupsUsed((currentValue) => {
      const nextValue = Math.min(FREE_LOOKUP_LIMIT, currentValue + 1);
      void persistFreeLookupCount(nextValue);
      return nextValue;
    });
  });

  const presentPaywall = useEffectEvent(async () => {
    // Synchronous latch rather than the isPurchasePending state: callers can
    // fire twice within a single tick, before React commits the flag, and a
    // second RevenueCat modal would then stack on top of the first.
    if (isPaywallPresenting.current) {
      return false;
    }

    isPaywallPresenting.current = true;

    try {
      if (!isConfigured) {
        const initialized = await initializeBillingOnDemand();

        if (!initialized) {
          return false;
        }
      }

      return await presentPaywallInternal();
    } finally {
      isPaywallPresenting.current = false;
    }
  });

  const presentPaywallInternal = useEffectEvent(async () => {
    setIsPurchasePending(true);
    setBillingError(null);

    try {
      // Without an offering the paywall still tries to resolve the current one itself.
      const offeringToPresent = currentOffering ?? (await refreshOffering());

      const paywallResult = await RevenueCatUI.presentPaywallIfNeeded({
        ...(offeringToPresent ? { offering: offeringToPresent } : {}),
        requiredEntitlementIdentifier: getEntitlementId(),
        customVariables: {
          app_name: CustomVariableValue.string('VAT Check EU'),
          free_lookups_remaining: CustomVariableValue.number(remainingFreeLookups),
          has_active_subscription: CustomVariableValue.boolean(hasEntitlement(customerInfo)),
        },
      });

      if (paywallResult === PAYWALL_RESULT.CANCELLED) {
        return false;
      }

      if (paywallResult === PAYWALL_RESULT.ERROR) {
        setBillingError('PURCHASES_UNAVAILABLE');
        return false;
      }

      // PURCHASED, RESTORED, or NOT_PRESENTED because the entitlement is active.
      const isEntitled = hasEntitlement(await refreshCustomerInfo());

      if (!isEntitled && paywallResult === PAYWALL_RESULT.NOT_PRESENTED) {
        logBillingIssue('Paywall was not presented. Check the current offering and paywall in RevenueCat.');
        setBillingError('PURCHASES_UNAVAILABLE');
      }

      return isEntitled;
    } catch (error) {
      logBillingIssue(error);
      setBillingError(getBillingErrorCode(error));

      return false;
    } finally {
      setIsPurchasePending(false);
    }
  });

  const openCustomerCenter = useEffectEvent(async () => {
    if (!isConfigured && !(await initializeBillingOnDemand())) {
      return false;
    }

    setBillingError(null);

    try {
      await RevenueCatUI.presentCustomerCenter({
        callbacks: {
          onRestoreCompleted: ({ customerInfo: restoredCustomerInfo }) => {
            setCustomerInfo(restoredCustomerInfo);
          },
          onRestoreFailed: ({ error }) => {
            logBillingIssue(error);
            setBillingError(getBillingErrorCode(error, 'RESTORE_FAILED'));
          },
        },
      });

      await refreshCustomerInfo();
      return true;
    } catch (error) {
      logBillingIssue(error);

      if (customerInfo?.managementURL) {
        await Linking.openURL(customerInfo.managementURL);
        return true;
      }

      setBillingError(getBillingErrorCode(error));

      return false;
    }
  });

  const restorePurchases = useEffectEvent(async (): Promise<RestoreOutcome> => {
    setIsRestorePending(true);
    setBillingError(null);

    try {
      if (!isConfigured && !(await initializeBillingOnDemand())) {
        return 'failed';
      }

      const restoredCustomerInfo = await Purchases.restorePurchases();

      setCustomerInfo(restoredCustomerInfo);

      return hasEntitlement(restoredCustomerInfo) ? 'restored' : 'nothing_found';
    } catch (error) {
      logBillingIssue(error);

      const errorCode = getBillingErrorCode(error, 'RESTORE_FAILED');

      setBillingError(errorCode);

      return errorCode ? 'failed' : 'cancelled';
    } finally {
      setIsRestorePending(false);
    }
  });

  const hasActiveSubscription = hasEntitlement(customerInfo);
  const activeEntitlement = customerInfo?.entitlements.active[getEntitlementId()] ?? null;
  const remainingFreeLookups = Math.max(0, FREE_LOOKUP_LIMIT - freeLookupsUsed);

  const value: BillingContextValue = {
    activeEntitlement,
    billingError,
    canLookup: hasActiveSubscription || remainingFreeLookups > 0,
    customerInfo,
    currentOffering,
    freeLookupLimit: FREE_LOOKUP_LIMIT,
    hasActiveSubscription,
    isConfigured,
    isHydrated: isUsageHydrated && subscriptionReady,
    isNativeBillingSupported: Platform.OS === 'ios' || Platform.OS === 'android',
    isPurchasePending,
    isRestorePending,
    openCustomerCenter,
    presentPaywall,
    remainingFreeLookups,
    restorePurchases,
    recordLookup,
  };

  return <BillingContext.Provider value={value}>{children}</BillingContext.Provider>;
}

export function useBilling() {
  const context = useContext(BillingContext);

  if (!context) {
    throw new Error('useBilling must be used inside BillingProvider.');
  }

  return context;
}
