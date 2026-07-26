import * as Clipboard from 'expo-clipboard';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  extractVatCandidate,
  formatVatNumber,
  getCountryName,
  getVatExampleBody,
  isEuCountryCode,
} from '@vat-check/shared';

import { CountryPicker } from '@/components/country-picker';
import { HistoryRow } from '@/components/history-card';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { SectionHeader } from '@/components/section-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VatResultCard } from '@/components/vat-result-card';
import { BottomTabInset, Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useBilling } from '@/context/billing-context';
import { useHistory } from '@/context/history-context';
import { VatApiError, isRetryableErrorCode, lookupVat } from '@/lib/api';
import { getCountryCodeForRegion, useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

type LookupParams = {
  countryCode?: string;
  vatNumber?: string;
  lookupToken?: string;
};

function sanitizeLookupInput(value: string) {
  return value.toUpperCase().replace(/[^0-9A-Z+*.\-\s]/g, '');
}

function compactLookupInput(value: string) {
  return sanitizeLookupInput(value).replace(/[\s.\-]/g, '');
}

function detectCountryPrefix(value: string) {
  const compactValue = compactLookupInput(value);
  const rawPrefix = compactValue.slice(0, 2);
  // Greece registers as EL in VIES, but people naturally type the ISO code GR.
  const prefix = rawPrefix === 'GR' ? 'EL' : rawPrefix;

  return compactValue.length > 2 && isEuCountryCode(prefix) ? prefix : null;
}

function createPrefilledInput(countryCode: string, vatNumber: string) {
  const compactValue = compactLookupInput(vatNumber);

  // The country lives in the plate band, so the input holds only the body.
  return compactValue.startsWith(countryCode) ? compactValue.slice(2) : compactValue;
}

export default function LookupScreen() {
  const params = useLocalSearchParams<LookupParams>();
  const theme = useTheme();
  const {
    canLookup,
    hasActiveSubscription,
    isHydrated,
    isPurchasePending,
    isRestorePending,
    presentPaywall,
    recordLookup,
    remainingFreeLookups,
  } = useBilling();
  const { addEntry, entries } = useHistory();
  const { billing, formatDate, formatDateTime, formatFreeLookupsLeft, regionCode, t, translateError } = useI18n();

  const [countryCode, setCountryCode] = useState(() => getCountryCodeForRegion(regionCode));
  const [lookupInput, setLookupInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof lookupVat>> | null>(null);
  const [focused, setFocused] = useState(false);
  const [lastAttempt, setLastAttempt] = useState<{ countryCode: string; lookupValue: string } | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [clipboardAvailable, setClipboardAvailable] = useState(false);
  const [clipboardHandled, setClipboardHandled] = useState(false);

  const lookupStatusLabel = hasActiveSubscription
    ? billing.unlimitedAccessLabel
    : formatFreeLookupsLeft(remainingFreeLookups);
  const busy = loading || isPurchasePending || isRestorePending;

  const runLookup = useEffectEvent(async (nextCountryCode?: string, nextLookupInput?: string) => {
    const lookupValue = nextLookupInput ?? lookupInput;
    const effectiveCountryCode = detectCountryPrefix(lookupValue) ?? nextCountryCode ?? countryCode;

    // Out of free lookups: every entry point — button, keyboard submit, or a
    // rerun from history — goes to the paywall rather than a dead-end error.
    if (!canLookup) {
      setResult(null);
      setErrorMessage(null);
      setCanRetry(false);

      if (!(await presentPaywall())) {
        return;
      }
    }

    Keyboard.dismiss();
    setLoading(true);
    setErrorMessage(null);
    setCanRetry(false);
    setLastAttempt({ countryCode: effectiveCountryCode, lookupValue });

    try {
      const lookupResult = await lookupVat({
        countryCode: effectiveCountryCode,
        vatNumber: compactLookupInput(lookupValue),
      });

      setResult(lookupResult);
      addEntry(lookupResult);

      if (!hasActiveSubscription) {
        recordLookup();
      }
    } catch (error) {
      setResult(null);

      const errorCode = error instanceof VatApiError ? error.code : 'UPSTREAM_ERROR';

      setErrorMessage(translateError(errorCode));
      setCanRetry(isRetryableErrorCode(errorCode));
    } finally {
      setLoading(false);
    }
  });

  const retryLookup = useEffectEvent(() => {
    if (lastAttempt) {
      void runLookup(lastAttempt.countryCode, lastAttempt.lookupValue);
    }
  });

  // Only the presence of clipboard text is checked here. Reading the contents
  // is deferred to an explicit tap so iOS never shows its paste prompt (and
  // Android never shows its paste toast) just because the screen opened.
  const refreshClipboardState = useEffectEvent(async () => {
    setClipboardHandled(false);

    try {
      setClipboardAvailable(await Clipboard.hasStringAsync());
    } catch {
      setClipboardAvailable(false);
    }
  });

  const pasteFromClipboard = useEffectEvent(async () => {
    setClipboardHandled(true);

    let clipboardText = '';

    try {
      clipboardText = await Clipboard.getStringAsync();
    } catch {
      setErrorMessage(t.clipboardNoVatLabel);
      setCanRetry(false);
      return;
    }

    const candidate = extractVatCandidate(clipboardText);

    if (!candidate) {
      setErrorMessage(t.clipboardNoVatLabel);
      setCanRetry(false);
      return;
    }

    // Filled in but not submitted: a paste should never spend a metered lookup
    // on content the user has not seen yet.
    setCountryCode(candidate.countryCode);
    setLookupInput(candidate.vatNumber);
    setErrorMessage(null);
    setCanRetry(false);
  });

  useFocusEffect(
    useCallback(() => {
      void refreshClipboardState();

      const subscription = AppState.addEventListener('change', (nextState) => {
        if (nextState === 'active') {
          void refreshClipboardState();
        }
      });

      return () => subscription.remove();
    }, []),
  );

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (typeof params.countryCode !== 'string' || typeof params.vatNumber !== 'string') {
      return;
    }

    setCountryCode(params.countryCode);
    setLookupInput(createPrefilledInput(params.countryCode, params.vatNumber));

    if (typeof params.lookupToken === 'string') {
      void runLookup(params.countryCode, createPrefilledInput(params.countryCode, params.vatNumber));
    }
  }, [isHydrated, params.countryCode, params.lookupToken, params.vatNumber, runLookup]);

  const handlePurchase = useEffectEvent(async () => {
    if (!(await presentPaywall())) {
      return;
    }

    setErrorMessage(null);

    // The number they were blocked on is still in the field — finish the job
    // they were trying to do instead of making them tap again.
    if (lookupInput.trim()) {
      void runLookup();
    }
  });

  function handleVatChange(value: string) {
    const nextValue = sanitizeLookupInput(value);
    const detectedPrefix = detectCountryPrefix(nextValue);

    // A pasted full number flips the plate band and leaves the body in the input.
    if (detectedPrefix) {
      setCountryCode(detectedPrefix);
      setLookupInput(compactLookupInput(nextValue).slice(2));
      return;
    }

    setLookupInput(nextValue);
  }

  function handleCountrySelect(nextCountryCode: string) {
    setCountryCode(nextCountryCode);
  }

  function handleRecentPress(entryCountryCode: string, entryVatNumber: string) {
    const body = createPrefilledInput(entryCountryCode, entryVatNumber);

    setCountryCode(entryCountryCode);
    setLookupInput(body);
    void runLookup(entryCountryCode, body);
  }

  const locked = isHydrated && !canLookup;
  const buttonLabel = loading
    ? t.lookupButtonLoading
    : isPurchasePending
      ? billing.subscribeLoadingLabel
      : locked
        ? billing.lookupLockedLabel
        : t.lookupButton;
  // History keeps every check, so collapse repeats of the same number here —
  // the home shortcut list is for jumping back to a business, not an audit log.
  const recentEntries = entries
    .filter(
      (entry, index, all) =>
        all.findIndex((candidate) => candidate.formattedVatNumber === entry.formattedVatNumber) === index,
    )
    .slice(0, 3);
  const showPasteAction = clipboardAvailable && !clipboardHandled && !lookupInput && !busy;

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
            <View style={styles.hero}>
              <ThemedText type="display">{t.appName}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary" style={styles.subtitle}>
                {t.lookupSubtitle}
              </ThemedText>
              <View style={styles.statusLine}>
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: hasActiveSubscription ? theme.success : theme.accent },
                  ]}
                />
                <ThemedText type="caption" themeColor="textTertiary">
                  {lookupStatusLabel}
                </ThemedText>
              </View>
            </View>

            <View style={styles.formSection}>
              <SectionHeader label={t.vatLabel} />
              <View style={styles.fieldGroup}>
                <View
                  style={[
                    styles.plateRow,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: focused ? theme.accent : theme.borderStrong,
                    },
                  ]}>
                  <CountryPicker
                    closeLabel={t.closeLabel}
                    selectedCountryCode={countryCode}
                    title={t.countryPickerTitle}
                    onSelect={handleCountrySelect}
                  />
                  <TextInput
                    autoCapitalize="characters"
                    autoCorrect={false}
                    keyboardType="default"
                    onBlur={() => setFocused(false)}
                    onChangeText={handleVatChange}
                    onFocus={() => setFocused(true)}
                    onSubmitEditing={() => void (locked ? handlePurchase() : runLookup())}
                    placeholder={getVatExampleBody(countryCode)}
                    placeholderTextColor={theme.textTertiary}
                    returnKeyType="search"
                    style={[styles.plateInput, { color: theme.text }]}
                    value={lookupInput}
                  />
                </View>
                <ThemedText type="small" themeColor="textTertiary" style={styles.hint}>
                  {getCountryName(countryCode)} ·{' '}
                  {t.vatHint.replace('{example}', formatVatNumber(countryCode, getVatExampleBody(countryCode)))}
                </ThemedText>

                {showPasteAction ? (
                  <Animated.View entering={FadeIn.duration(200)}>
                    <PressableScale
                      accessibilityRole="button"
                      onPress={() => void pasteFromClipboard()}
                      scaleTo={0.96}
                      style={[
                        styles.pasteChip,
                        { backgroundColor: theme.accentSoft, borderColor: theme.accent },
                      ]}>
                      <Icon name="clipboard" size={14} themeColor="accent" />
                      <ThemedText type="smallBold" themeColor="accent">
                        {t.clipboardPasteLabel}
                      </ThemedText>
                    </PressableScale>
                  </Animated.View>
                ) : null}
              </View>

              <PressableScale
                accessibilityRole="button"
                disabled={busy || !isHydrated}
                onPress={() => void (locked ? handlePurchase() : runLookup())}
                style={[styles.button, { backgroundColor: locked ? theme.accentPressed : theme.accent }]}>
                {busy ? (
                  <ActivityIndicator color={theme.onAccent} />
                ) : locked ? (
                  <Icon name="lock" size={16} color={theme.onAccent} />
                ) : null}
                <ThemedText style={[styles.buttonText, { color: theme.onAccent }]}>{buttonLabel}</ThemedText>
                {!busy && !locked ? <Icon name="arrow-right" size={16} color={theme.onAccent} /> : null}
              </PressableScale>
            </View>

            {errorMessage ? (
              <Animated.View entering={FadeIn.duration(220)}>
                <View style={[styles.alert, { borderLeftColor: theme.danger }]}>
                  <Icon name="alert-triangle" size={16} themeColor="danger" />
                  <View style={styles.alertCopy}>
                    <ThemedText style={[styles.alertText, { color: theme.danger }]}>{errorMessage}</ThemedText>
                    {canRetry && lastAttempt ? (
                      <PressableScale
                        accessibilityRole="button"
                        disabled={busy}
                        onPress={() => void retryLookup()}
                        scaleTo={0.96}
                        style={styles.retryButton}>
                        <Icon name="refresh-cw" size={13} themeColor="accent" />
                        <ThemedText type="smallBold" themeColor="accent">
                          {t.retryLabel}
                        </ThemedText>
                      </PressableScale>
                    ) : null}
                  </View>
                </View>
              </Animated.View>
            ) : null}

            {result ? (
              <VatResultCard
                addressLabel={t.addressLabel}
                companyLabel={t.companyLabel}
                copiedLabel={t.copiedLabel}
                copyAccessibilityLabel={t.copyAccessibilityLabel}
                emptyValueLabel={t.emptyValueLabel}
                formatDate={formatDate}
                invalidLabel={t.invalidLabel}
                requestDateLabel={t.requestDateLabel}
                result={result}
                shareLabel={t.shareLabel}
                sourceLabel={t.sourceLabel}
                validLabel={t.validLabel}
              />
            ) : null}

            {!result && recentEntries.length > 0 ? (
              <View style={styles.recentsSection}>
                <SectionHeader label={t.historyTitle} />
                <View>
                  {recentEntries.map((entry) => (
                    <View
                      key={`${entry.formattedVatNumber}-${entry.lookedUpAt}`}
                      style={[styles.recentRow, { borderBottomColor: theme.border }]}>
                      <HistoryRow
                        entry={entry}
                        formatDateTime={formatDateTime}
                        invalidLabel={t.invalidLabel}
                        lastCheckedLabel={t.lastCheckedLabel}
                        showDate={false}
                        validLabel={t.validLabel}
                        onPress={() => handleRecentPress(entry.countryCode, entry.formattedVatNumber)}
                      />
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.noticeRow}>
              <Icon name="info" size={14} themeColor="textTertiary" />
              <ThemedText themeColor="textTertiary" type="small" style={styles.noticeText}>
                {t.noticeBody}
              </ThemedText>
            </View>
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
  hero: {
    gap: Spacing.one,
  },
  subtitle: {
    maxWidth: 560,
  },
  statusLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  statusDot: {
    borderRadius: Radius.pill,
    height: 6,
    width: 6,
  },
  formSection: {
    gap: Spacing.three,
    marginTop: Spacing.two,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
  plateRow: {
    alignItems: 'stretch',
    borderRadius: Radius.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  plateInput: {
    flex: 1,
    fontFamily: Fonts.mono,
    fontSize: 17,
    letterSpacing: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
  },
  hint: {
    lineHeight: 18,
  },
  pasteChip: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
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
  // Error as a ledger annotation: a rule in the margin, not a card.
  alert: {
    alignItems: 'flex-start',
    borderLeftWidth: 2,
    flexDirection: 'row',
    gap: Spacing.two,
    paddingLeft: Spacing.two + Spacing.half,
  },
  alertCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  alertText: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  retryButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  recentsSection: {
    gap: Spacing.one,
    marginTop: Spacing.two,
  },
  recentRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  noticeRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: 'auto',
    paddingTop: Spacing.two,
  },
  noticeText: {
    flex: 1,
    lineHeight: 19,
  },
});
