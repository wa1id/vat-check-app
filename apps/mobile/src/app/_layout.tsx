import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppTabs from '@/components/app-tabs';
import { BillingProvider } from '@/context/billing-context';
import { HistoryProvider } from '@/context/history-context';

export default function TabLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <SafeAreaProvider>
        <BillingProvider>
          <HistoryProvider>
            <StatusBar style="dark" />
            <AppTabs />
          </HistoryProvider>
        </BillingProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
