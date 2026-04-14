import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useState,
  type PropsWithChildren,
} from 'react';
import { Linking, NativeModules, Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  type PurchasesError,
  type PurchasesOffering,
} from 'react-native-purchases';
import RevenueCatUI, { CustomVariableValue, PAYWALL_RESULT } from 'react-native-purchases-ui';

const FREE_LOOKUP_LIMIT = 2;
const FREE_LOOKUP_STORAGE_KEY = 'vat-check-eu.free-lookups-used.v1';
const DEFAULT_ENTITLEMENT_ID = 'VAT Check EU Pro';
const DEFAULT_REVENUECAT_API_KEY = 'test_KfMSbKlPDulqUOlBuYevyPaQYaY';
const BILLING_LOG_PREFIX = '[RevenueCat]';

type BillingContextValue = {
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

  if (Platform.OS === 'ios') {
    return process.env.EXPO_PUBLIC_RC_APPLE_API_KEY?.trim() || DEFAULT_REVENUECAT_API_KEY;
  }

  if (Platform.OS === 'android') {
    return process.env.EXPO_PUBLIC_RC_GOOGLE_API_KEY?.trim() || DEFAULT_REVENUECAT_API_KEY;
  }

  return DEFAULT_REVENUECAT_API_KEY;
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

function maskApiKey(apiKey: string | null) {
  if (!apiKey) {
    return 'missing';
  }

  if (apiKey.length <= 10) {
    return apiKey;
  }

  return `${apiKey.slice(0, 8)}...${apiKey.slice(-4)}`;
}

function logBilling(event: string, details?: Record<string, unknown>) {
  if (!__DEV__) {
    return;
  }

  if (details) {
    console.log(`${BILLING_LOG_PREFIX} ${event}`, details);
    return;
  }

  console.log(`${BILLING_LOG_PREFIX} ${event}`);
}

function logBillingError(event: string, error: unknown, details?: Record<string, unknown>) {
  if (!__DEV__) {
    return;
  }

  console.error(`${BILLING_LOG_PREFIX} ${event}`, {
    ...(details ?? {}),
    error,
  });
}

function summarizeOffering(offering: PurchasesOffering | null) {
  if (!offering) {
    return null;
  }

  return {
    identifier: offering.identifier,
    packages: offering.availablePackages.map((pkg) => pkg.identifier),
  };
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

  const persistFreeLookupCount = useEffectEvent(async (nextCount: number) => {
    await AsyncStorage.setItem(FREE_LOOKUP_STORAGE_KEY, JSON.stringify(nextCount));
  });

  const refreshRevenueCatState = useEffectEvent(async () => {
    const [nextCustomerInfo, nextOfferings] = await Promise.all([
      Purchases.getCustomerInfo(),
      Purchases.getOfferings(),
    ]);

    logBilling('Refreshed customer info and offerings', {
      activeEntitlements: Object.keys(nextCustomerInfo.entitlements.active),
      currentOffering: summarizeOffering(nextOfferings.current),
    });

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

    logBilling('On-demand billing initialization requested', {
      apiKey: maskApiKey(apiKey),
      entitlement: getEntitlementId(),
      nativeModules: getRevenueCatNativeModuleAvailability(),
      platform: Platform.OS,
      usingDefaultTestKey: apiKey === DEFAULT_REVENUECAT_API_KEY,
    });

    if (!isNativeBillingSupported || !apiKey) {
      setBillingError('Purchases are unavailable on this platform.');
      logBilling('On-demand billing initialization aborted because platform or API key is missing', {
        apiKeyPresent: Boolean(apiKey),
        isNativeBillingSupported,
      });
      return false;
    }

    if (!hasRequiredRevenueCatNativeModules()) {
      setBillingError(getMissingNativeModulesMessage());
      logBilling('On-demand billing initialization aborted because native modules are missing', {
        nativeModules: getRevenueCatNativeModuleAvailability(),
      });
      return false;
    }

    try {
      await Purchases.setLogLevel(__DEV__ ? Purchases.LOG_LEVEL.DEBUG : Purchases.LOG_LEVEL.INFO);

      if (!(await Purchases.isConfigured())) {
        logBilling('On-demand configure call starting');
        Purchases.configure({
          apiKey,
          preferredUILocaleOverride: getPreferredLocaleOverride(),
        });
      } else {
        logBilling('On-demand init found SDK already configured');
      }

      setIsConfigured(true);
      setBillingError(null);

      await refreshRevenueCatState();

      logBilling('On-demand billing initialization completed');
      return true;
    } catch (error) {
      setIsConfigured(false);
      setBillingError(getPurchaseErrorMessage(error));
      logBillingError('On-demand billing initialization failed', error, {
        apiKey: maskApiKey(apiKey),
        entitlement: getEntitlementId(),
      });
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

    logBilling('Billing initialization started', {
      apiKey: maskApiKey(apiKey),
      entitlement: getEntitlementId(),
      nativeModules: getRevenueCatNativeModuleAvailability(),
      platform: Platform.OS,
      preferredUILocale: getPreferredLocaleOverride(),
      usingDefaultTestKey: apiKey === DEFAULT_REVENUECAT_API_KEY,
    });

    if (!isNativeBillingSupported || !apiKey) {
      logBilling('Billing disabled because platform or API key is missing', {
        apiKeyPresent: Boolean(apiKey),
        isNativeBillingSupported,
      });
      setIsConfigured(false);
      setSubscriptionReady(true);
      return;
    }

    if (!hasRequiredRevenueCatNativeModules()) {
      logBilling('Billing initialization aborted because native modules are missing', {
        nativeModules: getRevenueCatNativeModuleAvailability(),
      });
      setIsConfigured(false);
      setBillingError(getMissingNativeModulesMessage());
      setSubscriptionReady(true);
      return;
    }

    let active = true;
    const handleCustomerInfoUpdate = (nextCustomerInfo: CustomerInfo) => {
      if (active) {
        logBilling('Customer info update listener fired', {
          activeEntitlements: Object.keys(nextCustomerInfo.entitlements.active),
          managementURL: nextCustomerInfo.managementURL ?? null,
        });
        setCustomerInfo(nextCustomerInfo);
      }
    };

    void (async () => {
      try {
        await Purchases.setLogLevel(__DEV__ ? Purchases.LOG_LEVEL.DEBUG : Purchases.LOG_LEVEL.INFO);

        if (!(await Purchases.isConfigured())) {
          logBilling('Configuring Purchases SDK');
          Purchases.configure({
            apiKey,
            preferredUILocaleOverride: getPreferredLocaleOverride(),
          });
        } else {
          logBilling('Purchases SDK already configured');
        }

        Purchases.addCustomerInfoUpdateListener(handleCustomerInfoUpdate);

        if (!active) {
          return;
        }

        setIsConfigured(true);
        setBillingError(null);
        logBilling('Purchases SDK configured successfully');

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

          logBilling('Billing initialization completed', {
            activeEntitlements: Object.keys(nextCustomerInfo.entitlements.active),
            currentOffering: summarizeOffering(nextOfferings.current),
          });
        } catch (error) {
          if (!active) {
            return;
          }

          setBillingError(getPurchaseErrorMessage(error));
          logBillingError('RevenueCat state refresh failed after SDK configuration', error, {
            entitlement: getEntitlementId(),
          });
        }
      } catch (error) {
        if (!active) {
          return;
        }

        setIsConfigured(false);
        setBillingError(getPurchaseErrorMessage(error));
        logBillingError('Billing initialization failed', error, {
          apiKey: maskApiKey(apiKey),
          entitlement: getEntitlementId(),
        });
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
      logBilling('Lookup recorded without consuming free quota because entitlement is active');
      return;
    }

    setFreeLookupsUsed((currentValue) => {
      const nextValue = Math.min(FREE_LOOKUP_LIMIT, currentValue + 1);
      logBilling('Consuming free lookup', {
        nextValue,
        previousValue: currentValue,
      });
      void persistFreeLookupCount(nextValue);
      return nextValue;
    });
  });

  const presentPaywall = useEffectEvent(async () => {
    logBilling('Present paywall requested', {
      currentOffering: summarizeOffering(currentOffering),
      hasEntitlement: hasEntitlement(customerInfo),
      isConfigured,
      remainingFreeLookups,
    });

    if (!isConfigured) {
      logBilling('Billing is not configured yet, attempting on-demand initialization before paywall');

      const initialized = await initializeBillingOnDemand();

      if (!initialized) {
        logBilling('Present paywall aborted because on-demand billing initialization failed');
        return false;
      }
    }

    setIsPurchasePending(true);
    setBillingError(null);

    try {
      let offeringToPresent = currentOffering;

      if (!offeringToPresent) {
        logBilling('No current offering loaded locally, trying to refresh before presenting paywall');

        try {
          const refreshedState = await refreshRevenueCatState();
          offeringToPresent = refreshedState.currentOffering;
        } catch (error) {
          logBillingError('Offering refresh failed right before paywall presentation', error);
        }
      }

      if (!offeringToPresent) {
        logBilling('Still no current offering loaded locally, presenting paywall without explicit offering');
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

      logBilling('Paywall returned result', {
        paywallResult,
      });

      const refreshedState = await refreshRevenueCatState();

      if (paywallResult === PAYWALL_RESULT.NOT_PRESENTED && !hasEntitlement(refreshedState.customerInfo)) {
        setBillingError('Paywall was not presented. Make sure RevenueCat has a current offering and paywall configured.');
        logBilling('Paywall not presented and entitlement is still missing', {
          currentOffering: summarizeOffering(refreshedState.currentOffering),
        });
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
      logBillingError('Present paywall failed', error, {
        currentOffering: summarizeOffering(currentOffering),
        entitlement: getEntitlementId(),
      });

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
    logBilling('Customer Center requested', {
      hasEntitlement: hasEntitlement(customerInfo),
      isConfigured,
      managementURL: customerInfo?.managementURL ?? null,
    });

    if (!isConfigured) {
      setBillingError('Purchases are not configured in this build yet.');
      logBilling('Customer Center aborted because billing is not configured');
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
      logBilling('Customer Center completed');
      return true;
    } catch (error) {
      if (customerInfo?.managementURL) {
        logBilling('Customer Center failed, falling back to management URL');
        await Linking.openURL(customerInfo.managementURL);
        return true;
      }

      logBillingError('Customer Center failed', error);

      const message = getPurchaseErrorMessage(error) ?? 'Unable to open subscription management right now.';

      if (message) {
        setBillingError(message);
      }

      return false;
    }
  });

  const restorePurchases = useEffectEvent(async () => {
    logBilling('Restore purchases requested', {
      hasEntitlement: hasEntitlement(customerInfo),
      isConfigured,
    });

    if (!isConfigured) {
      setBillingError('Purchases are not configured in this build yet.');
      logBilling('Restore purchases aborted because billing is not configured');
      return false;
    }

    setIsRestorePending(true);
    setBillingError(null);

    try {
      const restoredCustomerInfo = await Purchases.restorePurchases();

      setCustomerInfo(restoredCustomerInfo);
      await refreshRevenueCatState();
      logBilling('Restore purchases completed', {
        activeEntitlements: Object.keys(restoredCustomerInfo.entitlements.active),
      });
      return hasEntitlement(restoredCustomerInfo);
    } catch (error) {
      logBillingError('Restore purchases failed', error);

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
  const remainingFreeLookups = Math.max(0, FREE_LOOKUP_LIMIT - freeLookupsUsed);

  const value: BillingContextValue = {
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
