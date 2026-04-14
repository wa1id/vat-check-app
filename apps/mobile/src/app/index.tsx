import { useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isEuCountryCode } from '@vat-check/shared';

import { CountryPicker } from '@/components/country-picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VatResultCard } from '@/components/vat-result-card';
import { BottomTabInset, Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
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
  const { billing, formatFreeLookupsLeft, regionCode, t, translateError } = useI18n();

  const [countryCode, setCountryCode] = useState(() => getCountryCodeForRegion(regionCode));
  const [lookupInput, setLookupInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof lookupVat>> | null>(null);
  const lookupStatusLabel = hasActiveSubscription
    ? billing.unlimitedAccessLabel
    : formatFreeLookupsLeft(remainingFreeLookups);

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
          <ThemedView
            type="backgroundElement"
            style={[styles.heroCard, { borderColor: theme.border, backgroundColor: `${theme.accent}10` }]}>
            <View style={styles.heroTopRow}>
              <View
                style={[
                  styles.lookupStatusPill,
                  {
                    backgroundColor: `${hasActiveSubscription ? theme.success : theme.accent}18`,
                    borderColor: hasActiveSubscription ? theme.success : theme.accent,
                  },
                ]}>
                <ThemedText
                  type="smallBold"
                  style={{ color: hasActiveSubscription ? theme.success : theme.accent }}>
                  {lookupStatusLabel}
                </ThemedText>
              </View>
            </View>
            <View style={styles.header}>
              <ThemedText style={styles.titleText}>
                VAT Check EU
              </ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                {t.lookupSubtitle}
              </ThemedText>
            </View>
          </ThemedView>

          <ThemedView type="backgroundElement" style={[styles.panel, { borderColor: theme.border }]}> 
            <View style={styles.fieldGroup}>
              <ThemedText type="smallBold">{t.countryLabel}</ThemedText>
              <CountryPicker
                closeLabel={t.closeLabel}
                selectedCountryCode={countryCode}
                title={t.countryPickerTitle}
                onSelect={handleCountrySelect}
              />
            </View>

            <View style={styles.fieldGroup}>
              <ThemedText type="smallBold">{t.vatLabel}</ThemedText>
              <TextInput
                autoCapitalize="characters"
                autoCorrect={false}
                keyboardType="default"
                onChangeText={handleVatChange}
                placeholder={t.vatPlaceholder}
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                    color: theme.text,
                    fontFamily: Fonts.mono,
                  },
                ]}
                value={lookupInput}
              />
            </View>

            <Pressable
              disabled={loading || !isHydrated || isPurchasePending || isRestorePending}
              onPress={() => void (!canLookup ? handlePurchase() : runLookup())}>
              {({ pressed }) => (
                <ThemedView
                  style={[
                    styles.button,
                    {
                      backgroundColor: theme.accent,
                      opacity: pressed || loading || isPurchasePending || isRestorePending ? 0.85 : 1,
                    },
                  ]}>
                  {loading || isPurchasePending ? <ActivityIndicator color="#ffffff" /> : null}
                  <ThemedText style={styles.buttonText}>
                    {loading
                      ? t.lookupButtonLoading
                      : isPurchasePending
                        ? billing.subscribeLoadingLabel
                        : !canLookup
                          ? billing.lookupLockedLabel
                          : t.lookupButton}
                  </ThemedText>
                </ThemedView>
              )}
            </Pressable>
          </ThemedView>

          {errorMessage ? (
            <ThemedView
              type="backgroundElement"
              style={[styles.alert, { borderColor: theme.danger, backgroundColor: `${theme.danger}20` }]}>
              <ThemedText style={[styles.alertText, { color: theme.danger }]}>{errorMessage}</ThemedText>
            </ThemedView>
          ) : null}

          {result ? (
            <VatResultCard
              addressLabel={t.addressLabel}
              companyLabel={t.companyLabel}
              emptyValueLabel={t.emptyValueLabel}
              invalidLabel={t.invalidLabel}
              result={result}
              sourceLabel={t.sourceLabel}
              title={t.resultTitle}
              validLabel={t.validLabel}
            />
          ) : null}

            <ThemedText themeColor="textSecondary" type="small" style={styles.noticeText}>
              {t.noticeTitle}: {t.noticeBody}
            </ThemedText>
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
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.two,
  },
  heroCard: {
    borderRadius: Spacing.four,
    borderWidth: 1,
    gap: Spacing.three,
    padding: Spacing.four,
  },
  heroTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  lookupStatusPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  titleText: {
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 40,
    maxWidth: 520,
  },
  subtitle: {
    maxWidth: 560,
    lineHeight: 24,
  },
  panel: {
    gap: Spacing.three,
    borderRadius: Spacing.four,
    borderWidth: 1,
    padding: Spacing.four,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 1,
  },
  fieldGroup: {
    gap: Spacing.two,
  },
  input: {
    borderRadius: Spacing.three,
    borderWidth: 1,
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  button: {
    alignItems: 'center',
    borderRadius: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  alert: {
    borderRadius: Spacing.four,
    borderWidth: 1,
    padding: Spacing.three,
  },
  alertText: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 22,
  },
  noticeText: {
    lineHeight: 20,
    paddingHorizontal: Spacing.one,
  },
});
