import { useDeferredValue, useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { HistoryCard } from '@/components/history-card';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useHistory } from '@/context/history-context';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

export default function HistoryScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { clearHistory, entries, isHydrated } = useHistory();
  const { formatDateTime, t } = useI18n();

  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filteredEntries = entries.filter((entry) => {
    if (!deferredQuery) {
      return true;
    }

    const haystack = `${entry.formattedVatNumber} ${entry.countryName} ${entry.companyName ?? ''}`.toLowerCase();
    return haystack.includes(deferredQuery);
  });
  const hasSavedEntries = entries.length > 0;
  const isFilteredEmpty = hasSavedEntries && deferredQuery.length > 0 && filteredEntries.length === 0;
  const emptyTitle = !isHydrated
    ? t.historyLoadingLabel
    : isFilteredEmpty
      ? t.historyNoResultsLabel
      : t.historyEmptyLabel;
  const emptyHint = isFilteredEmpty ? t.historyNoResultsHint : t.historyEmptyHint;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoidingView}>
          <ScrollView
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={styles.scrollContent}
            contentInsetAdjustmentBehavior="automatic"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.headerRow}>
              <View style={styles.headerCopy}>
                <ThemedText type="display">{t.historyTitle}</ThemedText>
                <ThemedText themeColor="textSecondary">{t.historySubtitle}</ThemedText>
              </View>

              {hasSavedEntries ? (
                <PressableScale
                  accessibilityRole="button"
                  onPress={() => void clearHistory()}
                  scaleTo={0.94}
                  style={[styles.clearButton, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
                  <ThemedText type="smallBold" themeColor="danger">
                    {t.clearHistoryLabel}
                  </ThemedText>
                </PressableScale>
              ) : null}
            </View>

            {hasSavedEntries ? (
              <View
                style={[styles.searchWrap, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
                <SymbolView
                  name="magnifyingglass"
                  size={16}
                  tintColor={theme.textTertiary}
                  fallback={<ThemedText themeColor="textTertiary">⌕</ThemedText>}
                />
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setQuery}
                  placeholder={t.historySearchPlaceholder}
                  placeholderTextColor={theme.textTertiary}
                  style={[styles.searchInput, { color: theme.text }]}
                  value={query}
                />
              </View>
            ) : null}

            {filteredEntries.length ? (
              filteredEntries.map((entry) => (
                <HistoryCard
                  entry={entry}
                  formatDateTime={formatDateTime}
                  invalidLabel={t.invalidLabel}
                  key={`${entry.formattedVatNumber}-${entry.lookedUpAt}`}
                  lastCheckedLabel={t.lastCheckedLabel}
                  onPress={() =>
                    router.push({
                      pathname: '/',
                      params: {
                        countryCode: entry.countryCode,
                        lookupToken: String(Date.now()),
                        vatNumber: entry.formattedVatNumber,
                      },
                    })
                  }
                  validLabel={t.validLabel}
                />
              ))
            ) : (
              <View style={styles.emptyCard}>
                <View style={[styles.emptyIcon, { backgroundColor: theme.accentSoft }]}>
                  <SymbolView
                    name="clock.arrow.circlepath"
                    size={30}
                    tintColor={theme.accent}
                    fallback={<ThemedText type="title" themeColor="accent">⏱</ThemedText>}
                  />
                </View>
                <ThemedText type="subtitle">{emptyTitle}</ThemedText>
                {isHydrated ? (
                  <ThemedText themeColor="textSecondary" style={styles.emptyText}>
                    {emptyHint}
                  </ThemedText>
                ) : null}
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    width: '100%',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.three,
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.three,
    justifyContent: 'space-between',
  },
  headerCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  clearButton: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  searchWrap: {
    alignItems: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.three,
  },
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },
  emptyIcon: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 72,
    justifyContent: 'center',
    marginBottom: Spacing.two,
    width: 72,
  },
  emptyText: {
    lineHeight: 22,
    textAlign: 'center',
  },
});
