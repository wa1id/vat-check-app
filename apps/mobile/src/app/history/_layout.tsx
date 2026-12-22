import { Stack } from 'expo-router';

import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useI18n } from '@/lib/i18n';

export const unstable_settings = {
  initialRouteName: 'index',
};

export default function HistoryLayout() {
  const theme = useTheme();
  const { t } = useI18n();

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: theme.background },
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: theme.background },
        headerTintColor: theme.accent,
        headerTitleStyle: { color: theme.text, fontFamily: Fonts.display },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false, title: t.historyTitle }} />
      <Stack.Screen name="[checkedAt]" />
    </Stack>
  );
}
