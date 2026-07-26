import { useDeferredValue, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { HistoryRow } from '@/components/history-card';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useHistory } from '@/context/history-context';
import { confirmDestructiveAction } from '@/lib/confirm';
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

  async function handleClearHistory() {
    const confirmed = await confirmDestructiveAction({
      cancelLabel: t.cancelLabel,
      confirmLabel: t.clearHistoryLabel,
      message: t.clearHistoryConfirmBody.replace('{count}', String(entries.length)),
      title: t.clearHistoryConfirmTitle,
    });

    if (confirmed) {
      await clearHistory();
    }
  }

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
                <ThemedText type="small" themeColor="textSecondary">
                  {t.historySubtitle}
                </ThemedText>
              </View>

              {hasSavedEntries ? (
                <PressableScale
                  accessibilityRole="button"
                  onPress={() => void handleClearHistory()}
                  scaleTo={0.94}
                  style={styles.clearButton}>
                  <ThemedText type="smallBold" themeColor="danger">
                    {t.clearHistoryLabel}
                  </ThemedText>
                </PressableScale>
              ) : null}
            </View>

            {hasSavedEntries ? (
              <View
                style={[styles.searchWrap, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
                <Icon name="search" size={15} themeColor="textTertiary" />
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
              <View style={styles.list}>
                {filteredEntries.map((entry) => (
                  <View
                    key={`${entry.formattedVatNumber}-${entry.lookedUpAt}`}
                    style={[styles.listRow, { borderBottomColor: theme.border }]}>
                    <HistoryRow
                      entry={entry}
                      formatDateTime={formatDateTime}
                      invalidLabel={t.invalidLabel}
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
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.emptyCard}>
                <Icon name="clock" size={28} themeColor="textTertiary" />
                <ThemedText type="subtitle">{emptyTitle}</ThemedText>
                {isHydrated ? (
                  <ThemedText type="small" themeColor="textSecondary" style={styles.emptyText}>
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
    paddingTop: Spacing.three,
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
    marginTop: Spacing.one,
    paddingVertical: Spacing.one,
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
    fontSize: 15,
    paddingVertical: 12,
  },
  list: {
    gap: 0,
  },
  listRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  emptyCard: {
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
  },
  emptyText: {
    textAlign: 'center',
  },
});
