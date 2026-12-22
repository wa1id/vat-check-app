import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { normalizeVatLookupInput } from '@vat-check/shared';

const STORAGE_KEY = 'vat-check-eu.requester.v1';

type RequesterContextValue = {
  /** The user's own VAT number. VIES needs it to issue proof of a check. */
  requesterVatNumber: string | null;
  removeRequester: () => Promise<void>;
  /** Returns false when the number is not shaped like an EU VAT number. */
  saveRequester: (value: string) => Promise<boolean>;
};

const RequesterContext = createContext<RequesterContextValue | null>(null);

function parseRequester(value: string | null) {
  return value ? (normalizeVatLookupInput({ vatNumber: value })?.formattedVatNumber ?? null) : null;
}

export function RequesterProvider({ children }: PropsWithChildren) {
  const [requesterVatNumber, setRequesterVatNumber] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void AsyncStorage.getItem(STORAGE_KEY)
      .then((storedValue) => {
        if (active) {
          setRequesterVatNumber(parseRequester(storedValue));
        }
      })
      // Checks work fine without it, so an unreadable value is simply "not set".
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  async function saveRequester(value: string) {
    const nextVatNumber = parseRequester(value);

    if (!nextVatNumber) {
      return false;
    }

    setRequesterVatNumber(nextVatNumber);
    await AsyncStorage.setItem(STORAGE_KEY, nextVatNumber);

    return true;
  }

  async function removeRequester() {
    setRequesterVatNumber(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }

  return (
    <RequesterContext.Provider value={{ removeRequester, requesterVatNumber, saveRequester }}>
      {children}
    </RequesterContext.Provider>
  );
}

export function useRequester() {
  const context = useContext(RequesterContext);

  if (!context) {
    throw new Error('useRequester must be used inside RequesterProvider.');
  }

  return context;
}
