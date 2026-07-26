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

type BillingContextValue = {
  activeEntitlement: PurchasesEntitlementInfo | null;
  billingError: string | null;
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
  restorePurchases: () => Promise<boolean>;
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

function getPurchaseErrorMessage(error: unknown) {
  if (!error || typeof error !== 'object') {
    return 'Purchases are unavailable right now.';
  }

  const purchasesError = error as Partial<PurchasesError>;

  if (purchasesError.code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) {
    return null;
  }

  return typeof purchasesError.message === 'string' && purchasesError.message.trim()
    ? purchasesError.message
    : 'Purchases are unavailable right now.';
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
  const [billingError, setBillingError] = useState<string | null>(null);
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

  const refreshRevenueCatState = useEffectEvent(async () => {
    const [nextCustomerInfo, nextOfferings] = await Promise.all([
      Purchases.getCustomerInfo(),
      Purchases.getOfferings(),
    ]);

    setCustomerInfo(nextCustomerInfo);
    setCurrentOffering(nextOfferings.current);

    return {
      customerInfo: nextCustomerInfo,
      currentOffering: nextOfferings.current,
    };
  });

  const initializeBillingOnDemand = useEffectEvent(async () => {
    const apiKey = getRevenueCatApiKey();
    const isNativeBillingSupported = Platform.OS === 'ios' || Platform.OS === 'android';

    if (!isNativeBillingSupported || !apiKey) {
      setBillingError('Purchases are unavailable on this platform.');
      return false;
    }

    if (!hasRequiredRevenueCatNativeModules()) {
      setBillingError(getMissingNativeModulesMessage());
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

      await refreshRevenueCatState();

      return true;
    } catch (error) {
      setIsConfigured(false);
      setBillingError(getPurchaseErrorMessage(error));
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
      setIsConfigured(false);
      setBillingError(getMissingNativeModulesMessage());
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
        setBillingError(null);

        try {
          const [nextCustomerInfo, nextOfferings] = await Promise.all([
            Purchases.getCustomerInfo(),
            Purchases.getOfferings(),
          ]);

          if (!active) {
            return;
          }

          setCustomerInfo(nextCustomerInfo);
          setCurrentOffering(nextOfferings.current);
        } catch (error) {
          if (!active) {
            return;
          }

          setBillingError(getPurchaseErrorMessage(error));
        }
      } catch (error) {
        if (!active) {
          return;
        }

        setIsConfigured(false);
        setBillingError(getPurchaseErrorMessage(error));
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
      let offeringToPresent = currentOffering;

      if (!offeringToPresent) {
        try {
          const refreshedState = await refreshRevenueCatState();
          offeringToPresent = refreshedState.currentOffering;
        } catch {
          // The paywall can still attempt to resolve the current offering from RevenueCat.
        }
      }

      const paywallResult = await RevenueCatUI.presentPaywallIfNeeded({
        ...(offeringToPresent ? { offering: offeringToPresent } : {}),
        requiredEntitlementIdentifier: getEntitlementId(),
        customVariables: {
          app_name: CustomVariableValue.string('VAT Check EU'),
          free_lookups_remaining: CustomVariableValue.number(remainingFreeLookups),
          has_active_subscription: CustomVariableValue.boolean(hasEntitlement(customerInfo)),
        },
      });

      const refreshedState = await refreshRevenueCatState();

      if (paywallResult === PAYWALL_RESULT.NOT_PRESENTED && !hasEntitlement(refreshedState.customerInfo)) {
        setBillingError('Paywall was not presented. Make sure RevenueCat has a current offering and paywall configured.');
        return false;
      }

      switch (paywallResult) {
        case PAYWALL_RESULT.PURCHASED:
        case PAYWALL_RESULT.RESTORED:
        case PAYWALL_RESULT.NOT_PRESENTED:
          return hasEntitlement(refreshedState.customerInfo);
        case PAYWALL_RESULT.CANCELLED:
          return false;
        case PAYWALL_RESULT.ERROR:
        default:
          setBillingError('Unable to open the paywall right now.');
          return false;
      }
    } catch (error) {
      const message = getPurchaseErrorMessage(error);

      if (message) {
        setBillingError(message);
      }

      return false;
    } finally {
      setIsPurchasePending(false);
    }
  });

  const openCustomerCenter = useEffectEvent(async () => {
    if (!isConfigured) {
      setBillingError('Purchases are not configured in this build yet.');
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
            setBillingError(error.message);
          },
        },
      });

      await refreshRevenueCatState();
      return true;
    } catch (error) {
      if (customerInfo?.managementURL) {
        await Linking.openURL(customerInfo.managementURL);
        return true;
      }

      const message = getPurchaseErrorMessage(error) ?? 'Unable to open subscription management right now.';

      if (message) {
        setBillingError(message);
      }

      return false;
    }
  });

  const restorePurchases = useEffectEvent(async () => {
    if (!isConfigured) {
      setBillingError('Purchases are not configured in this build yet.');
      return false;
    }

    setIsRestorePending(true);
    setBillingError(null);

    try {
      const restoredCustomerInfo = await Purchases.restorePurchases();

      setCustomerInfo(restoredCustomerInfo);
      await refreshRevenueCatState();
      return hasEntitlement(restoredCustomerInfo);
    } catch (error) {
      const message = getPurchaseErrorMessage(error);

      if (message) {
        setBillingError(message);
      }

      return false;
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
