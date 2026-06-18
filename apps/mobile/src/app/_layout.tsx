import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppTabs from '@/components/app-tabs';
import { BillingProvider } from '@/context/billing-context';
import { HistoryProvider } from '@/context/history-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <SafeAreaProvider>
        <BillingProvider>
          <HistoryProvider>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <AppTabs />
          </HistoryProvider>
        </BillingProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
