import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useEffectEvent,
  useState,
  type PropsWithChildren,
} from 'react';

import { createHistoryEntry, type VatHistoryEntry, type VatLookupResult } from '@vat-check/shared';

const STORAGE_KEY = 'vat-check-eu.history.v1';
// Every check is kept as its own record, so the cap has to hold a verification
// trail rather than just a list of distinct numbers.
const MAX_ENTRIES = 200;

type HistoryContextValue = {
  /** Saves a check and returns the stored record, including when it ran. */
  addEntry: (result: VatLookupResult) => VatHistoryEntry;
  clearHistory: () => Promise<void>;
  entries: VatHistoryEntry[];
  isHydrated: boolean;
};

const HistoryContext = createContext<HistoryContextValue | null>(null);

export function HistoryProvider({ children }: PropsWithChildren) {
  const [entries, setEntries] = useState<VatHistoryEntry[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  const persistEntries = useEffectEvent(async (nextEntries: VatHistoryEntry[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries));
  });

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const rawValue = await AsyncStorage.getItem(STORAGE_KEY);
        const parsedValue = rawValue ? (JSON.parse(rawValue) as VatHistoryEntry[]) : [];

        if (!active) {
          return;
        }

        setEntries(Array.isArray(parsedValue) ? parsedValue : []);
      } catch {
        if (active) {
          setEntries([]);
        }
      } finally {
        if (active) {
          setIsHydrated(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const addEntry = useEffectEvent((result: VatLookupResult) => {
    const nextEntry = createHistoryEntry(result);

    startTransition(() => {
      setEntries((currentEntries) => {
        // Re-checking a number appends a new record instead of replacing the
        // previous one: each check is evidence of what VIES said at that time.
        const nextEntries = [nextEntry, ...currentEntries].slice(0, MAX_ENTRIES);

        void persistEntries(nextEntries);
        return nextEntries;
      });
    });

    return nextEntry;
  });

  async function clearHistory() {
    startTransition(() => {
      setEntries([]);
    });

    await AsyncStorage.removeItem(STORAGE_KEY);
  }

  const value: HistoryContextValue = { addEntry, clearHistory, entries, isHydrated };

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory() {
  const context = useContext(HistoryContext);

  if (!context) {
    throw new Error('useHistory must be used inside HistoryProvider.');
  }

  return context;
}
