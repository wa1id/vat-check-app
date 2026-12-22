import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VatResultCard } from '@/components/vat-result-card';
import { BottomTabInset, Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useHistory } from '@/context/history-context';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

/** One saved check, exactly as VIES answered it at the time. */
export default function HistoryRecordScreen() {
  const { checkedAt } = useLocalSearchParams<{ checkedAt: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { entries, isHydrated } = useHistory();
  const { formatDateTime, t } = useI18n();

  const entry = entries.find((candidate) => candidate.lookedUpAt === checkedAt);

  if (!entry) {
    return isHydrated ? <Redirect href="/history" /> : null;
  }

  function handleCheckAgain(countryCode: string, vatNumber: string) {
    // Leave the list, not this record, behind in the History tab.
    router.back();
    router.push({
      pathname: '/',
      params: { countryCode, lookupToken: String(Date.now()), vatNumber },
    });
  }

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: entry.formattedVatNumber }} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}>
        <VatResultCard
          addressLabel={t.addressLabel}
          checkedAtLabel={t.lastCheckedLabel}
          companyLabel={t.companyLabel}
          emptyValueLabel={t.emptyValueLabel}
          formatDateTime={formatDateTime}
          invalidLabel={t.invalidLabel}
          result={entry}
          savedLabel={t.savedResultLabel}
          shareLabel={t.shareLabel}
          sourceLabel={t.sourceLabel}
          validLabel={t.validLabel}
        />

        <PressableScale
          accessibilityRole="button"
          onPress={() => handleCheckAgain(entry.countryCode, entry.formattedVatNumber)}
          style={[styles.button, { backgroundColor: theme.accent }]}>
          <Icon name="refresh-cw" size={16} color={theme.onAccent} />
          <ThemedText style={[styles.buttonText, { color: theme.onAccent }]}>{t.rerunLabel}</ThemedText>
        </PressableScale>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  scroll: {
    maxWidth: MaxContentWidth,
  },
  scrollContent: {
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.five,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
  },
  button: {
    alignItems: 'center',
    borderRadius: Radius.sm,
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: 12,
  },
  buttonText: {
    fontFamily: Fonts.display,
    fontSize: 15,
  },
});
