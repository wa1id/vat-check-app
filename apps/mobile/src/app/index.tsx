import { useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useEffectEvent, useState } from 'react';
import {
  ActivityIndicator,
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

import { isEuCountryCode } from '@vat-check/shared';

import { CountryPicker } from '@/components/country-picker';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VatResultCard } from '@/components/vat-result-card';
import { BottomTabInset, cardShadow, Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useBilling } from '@/context/billing-context';
import { useHistory } from '@/context/history-context';
import { VatApiError, lookupVat } from '@/lib/api';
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
  return sanitizeLookupInput(value).replace(/[\s-]/g, '');
}

function detectCountryPrefix(value: string) {
  const compactValue = compactLookupInput(value);
  const prefix = compactValue.slice(0, 2);

  return compactValue.length > 2 && isEuCountryCode(prefix) ? prefix : null;
}

function createPrefilledInput(countryCode: string, vatNumber: string) {
  const compactValue = compactLookupInput(vatNumber);

  if (!compactValue) {
    return '';
  }

  return compactValue.startsWith(countryCode) ? compactValue : `${countryCode}${compactValue}`;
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
  const { addEntry } = useHistory();
  const { billing, formatDate, formatFreeLookupsLeft, regionCode, t, translateError } = useI18n();

  const [countryCode, setCountryCode] = useState(() => getCountryCodeForRegion(regionCode));
  const [lookupInput, setLookupInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof lookupVat>> | null>(null);
  const [focused, setFocused] = useState(false);

  const lookupStatusLabel = hasActiveSubscription
    ? billing.unlimitedAccessLabel
    : formatFreeLookupsLeft(remainingFreeLookups);
  const busy = loading || isPurchasePending || isRestorePending;

  const runLookup = useEffectEvent(async (nextCountryCode?: string, nextLookupInput?: string) => {
    if (!canLookup) {
      setResult(null);
      setErrorMessage(billing.freeLimitReachedBody);
      return;
    }

    const lookupValue = nextLookupInput ?? lookupInput;
    const effectiveCountryCode = detectCountryPrefix(lookupValue) ?? nextCountryCode ?? countryCode;

    Keyboard.dismiss();
    setLoading(true);
    setErrorMessage(null);

    try {
      const lookupResult = await lookupVat({
        countryCode: effectiveCountryCode,
        vatNumber: lookupValue,
      });

      setResult(lookupResult);
      addEntry(lookupResult);

      if (!hasActiveSubscription) {
        recordLookup();
      }
    } catch (error) {
      setResult(null);

      if (error instanceof VatApiError) {
        setErrorMessage(translateError(error.code));
      } else {
        setErrorMessage(translateError('UPSTREAM_ERROR'));
      }
    } finally {
      setLoading(false);
    }
  });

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
    if (await presentPaywall()) {
      setErrorMessage(null);
    }
  });

  function handleVatChange(value: string) {
    const nextValue = sanitizeLookupInput(value);
    const detectedPrefix = detectCountryPrefix(nextValue);

    setLookupInput(nextValue);

    if (detectedPrefix) {
      setCountryCode(detectedPrefix);
    }
  }

  function handleCountrySelect(nextCountryCode: string) {
    setCountryCode(nextCountryCode);

    setLookupInput((currentValue) => {
      const detectedPrefix = detectCountryPrefix(currentValue);

      if (!detectedPrefix || detectedPrefix === nextCountryCode) {
        return currentValue;
      }

      const compactValue = compactLookupInput(currentValue);
      return `${nextCountryCode}${compactValue.slice(2)}`;
    });
  }

  const locked = isHydrated && !canLookup;
  const buttonLabel = loading
    ? t.lookupButtonLoading
    : isPurchasePending
      ? billing.subscribeLoadingLabel
      : locked
        ? billing.lookupLockedLabel
        : t.lookupButton;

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
              <View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor: hasActiveSubscription ? theme.successSoft : theme.accentSoft,
                  },
                ]}>
                <View
                  style={[
                    styles.statusPillDot,
                    { backgroundColor: hasActiveSubscription ? theme.success : theme.accent },
                  ]}
                />
                <ThemedText
                  type="caption"
                  style={{ color: hasActiveSubscription ? theme.success : theme.accent }}>
                  {lookupStatusLabel}
                </ThemedText>
              </View>

              <ThemedText type="display">{t.appName}</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                {t.lookupSubtitle}
              </ThemedText>
            </View>

            <ThemedView
              type="backgroundElement"
              style={[styles.panel, { borderColor: theme.border }, cardShadow(theme.shadow)]}>
              <View style={styles.fieldGroup}>
                <ThemedText type="caption" themeColor="textTertiary">
                  {t.countryLabel}
                </ThemedText>
                <CountryPicker
                  closeLabel={t.closeLabel}
                  searchPlaceholder={t.historySearchPlaceholder}
                  selectedCountryCode={countryCode}
                  title={t.countryPickerTitle}
                  onSelect={handleCountrySelect}
                />
              </View>

              <View style={styles.fieldGroup}>
                <ThemedText type="caption" themeColor="textTertiary">
                  {t.vatLabel}
                </ThemedText>
                <TextInput
                  autoCapitalize="characters"
                  autoCorrect={false}
                  keyboardType="default"
                  onBlur={() => setFocused(false)}
                  onChangeText={handleVatChange}
                  onFocus={() => setFocused(true)}
                  onSubmitEditing={() => void (locked ? handlePurchase() : runLookup())}
                  placeholder={t.vatPlaceholder}
                  placeholderTextColor={theme.textTertiary}
                  returnKeyType="search"
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.background,
                      borderColor: focused ? theme.accent : theme.border,
                      color: theme.text,
                      fontFamily: Fonts.mono,
                    },
                  ]}
                  value={lookupInput}
                />
                <ThemedText type="small" themeColor="textTertiary" style={styles.hint}>
                  {t.vatHint}
                </ThemedText>
              </View>

              <PressableScale
                accessibilityRole="button"
                disabled={busy || !isHydrated}
                onPress={() => void (locked ? handlePurchase() : runLookup())}
                style={[styles.button, { backgroundColor: locked ? theme.accentPressed : theme.accent }]}>
                {busy ? (
                  <ActivityIndicator color={theme.onAccent} />
                ) : locked ? (
                  <SymbolView name="lock.fill" size={18} tintColor={theme.onAccent} fallback={null} />
                ) : null}
                <ThemedText style={[styles.buttonText, { color: theme.onAccent }]}>{buttonLabel}</ThemedText>
                {!busy && !locked ? (
                  <SymbolView name="arrow.right" size={18} weight="bold" tintColor={theme.onAccent} fallback={null} />
                ) : null}
              </PressableScale>
            </ThemedView>

            {errorMessage ? (
              <Animated.View entering={FadeIn.duration(220)}>
                <ThemedView
                  type="backgroundElement"
                  style={[styles.alert, { borderColor: theme.danger, backgroundColor: theme.dangerSoft }]}>
                  <SymbolView
                    name="exclamationmark.triangle.fill"
                    size={18}
                    tintColor={theme.danger}
                    fallback={<ThemedText style={{ color: theme.danger }}>!</ThemedText>}
                  />
                  <ThemedText style={[styles.alertText, { color: theme.danger }]}>{errorMessage}</ThemedText>
                </ThemedView>
              </Animated.View>
            ) : null}

            {result ? (
              <VatResultCard
                addressLabel={t.addressLabel}
                companyLabel={t.companyLabel}
                emptyValueLabel={t.emptyValueLabel}
                formatDate={formatDate}
                invalidLabel={t.invalidLabel}
                requestDateLabel={t.requestDateLabel}
                result={result}
                sourceLabel={t.sourceLabel}
                validLabel={t.validLabel}
              />
            ) : null}

            <View style={styles.noticeRow}>
              <SymbolView
                name="info.circle"
                size={15}
                tintColor={theme.textTertiary}
                fallback={<ThemedText themeColor="textTertiary" type="small">i</ThemedText>}
              />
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
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.four,
  },
  hero: {
    gap: Spacing.two,
  },
  statusPill: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    flexDirection: 'row',
    gap: Spacing.two,
    marginBottom: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  statusPillDot: {
    borderRadius: Radius.pill,
    height: 7,
    width: 7,
  },
  subtitle: {
    lineHeight: 24,
    maxWidth: 560,
  },
  panel: {
    gap: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.four,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
  input: {
    borderRadius: Radius.md,
    borderWidth: 1.5,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  hint: {
    lineHeight: 18,
  },
  button: {
    alignItems: 'center',
    borderRadius: Radius.md,
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '700',
  },
  alert: {
    alignItems: 'center',
    borderRadius: Radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.two,
    padding: Spacing.three,
  },
  alertText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 21,
  },
  noticeRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.two,
    paddingHorizontal: Spacing.one,
  },
  noticeText: {
    flex: 1,
    lineHeight: 19,
  },
});
