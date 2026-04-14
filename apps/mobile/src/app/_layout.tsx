import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppTabs from '@/components/app-tabs';
import { HistoryProvider } from '@/context/history-context';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SafeAreaProvider>
        <HistoryProvider>
          <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
          <AppTabs />
        </HistoryProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
