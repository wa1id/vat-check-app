import { useDeferredValue, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { HistoryCard } from '@/components/history-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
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
              <ThemedText type="subtitle">{t.historyTitle}</ThemedText>
              <ThemedText themeColor="textSecondary">{t.historySubtitle}</ThemedText>
            </View>

            <Pressable disabled={!entries.length} onPress={() => void clearHistory()}>
              {({ pressed }) => (
                <ThemedView
                  type="backgroundElement"
                  style={[
                    styles.clearButton,
                    {
                      borderColor: theme.border,
                      opacity: pressed || !entries.length ? 0.55 : 1,
                    },
                  ]}>
                  <ThemedText type="smallBold">{t.clearHistoryLabel}</ThemedText>
                </ThemedView>
              )}
            </Pressable>
          </View>

          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setQuery}
            placeholder={t.historySearchPlaceholder}
            placeholderTextColor={theme.textSecondary}
            style={[
              styles.searchInput,
              {
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
                color: theme.text,
              },
            ]}
            value={query}
          />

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
            <ThemedView type="backgroundElement" style={[styles.emptyCard, { borderColor: theme.border }]}> 
              <ThemedText type="smallBold">{emptyTitle}</ThemedText>
              {isHydrated ? (
                <ThemedText themeColor="textSecondary" style={styles.emptyText}>
                  {emptyHint}
                </ThemedText>
              ) : null}
            </ThemedView>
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
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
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
    borderRadius: Spacing.three,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  searchInput: {
    borderRadius: Spacing.three,
    borderWidth: 1,
    fontSize: 15,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  emptyCard: {
    borderRadius: Spacing.four,
    borderWidth: 1,
    gap: Spacing.two,
    padding: Spacing.four,
  },
  emptyText: {
    lineHeight: 22,
  },
});
