import { useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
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
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useHistory } from '@/context/history-context';
import { VatApiError, lookupVat } from '@/lib/api';
import { getCountryCodeForRegion, useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

type LookupParams = {
  countryCode?: string;
  vatNumber?: string;
  lookupToken?: string;
};

export default function LookupScreen() {
  const params = useLocalSearchParams<LookupParams>();
  const theme = useTheme();
  const { addEntry } = useHistory();
  const { formatDate, regionCode, t, translateError } = useI18n();

  const [countryCode, setCountryCode] = useState(() => getCountryCodeForRegion(regionCode));
  const [vatNumber, setVatNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof lookupVat>> | null>(null);

  const runLookup = useEffectEvent(async (nextCountryCode?: string, nextVatNumber?: string) => {
    Keyboard.dismiss();
    setLoading(true);
    setErrorMessage(null);

    try {
      const lookupResult = await lookupVat({
        countryCode: nextCountryCode ?? countryCode,
        vatNumber: nextVatNumber ?? vatNumber,
      });

      setResult(lookupResult);
      addEntry(lookupResult);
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
    if (typeof params.countryCode !== 'string' || typeof params.vatNumber !== 'string') {
      return;
    }

    setCountryCode(params.countryCode);
    setVatNumber(params.vatNumber);

    if (typeof params.lookupToken === 'string') {
      void runLookup(params.countryCode, params.vatNumber);
    }
  }, [params.countryCode, params.lookupToken, params.vatNumber, runLookup]);

  function handleVatChange(value: string) {
    const compactValue = value.toUpperCase().replace(/[\s-]/g, '');
    const prefix = compactValue.slice(0, 2);

    if (compactValue.length > 2 && isEuCountryCode(prefix)) {
      setCountryCode(prefix);
      setVatNumber(compactValue.slice(2));
      return;
    }

    setVatNumber(compactValue);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
              {t.appName}
            </ThemedText>
            <ThemedText type="subtitle">{t.lookupTitle}</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.subtitle}>
              {t.lookupSubtitle}
            </ThemedText>
          </View>

          <ThemedView type="backgroundElement" style={[styles.panel, { borderColor: theme.border }]}> 
            <View style={styles.fieldGroup}>
              <ThemedText type="smallBold">{t.countryLabel}</ThemedText>
              <CountryPicker
                closeLabel={t.closeLabel}
                selectedCountryCode={countryCode}
                title={t.countryPickerTitle}
                onSelect={setCountryCode}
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
                  },
                ]}
                value={vatNumber}
              />
              <ThemedText themeColor="textSecondary" style={styles.helperText}>
                {t.vatHint}
              </ThemedText>
            </View>

            <Pressable disabled={loading} onPress={() => void runLookup()}>
              {({ pressed }) => (
                <ThemedView
                  style={[
                    styles.button,
                    {
                      backgroundColor: theme.accent,
                      opacity: pressed || loading ? 0.85 : 1,
                    },
                  ]}>
                  {loading ? <ActivityIndicator color="#ffffff" /> : null}
                  <ThemedText style={styles.buttonText}>
                    {loading ? t.lookupButtonLoading : t.lookupButton}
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
              formatDate={formatDate}
              invalidLabel={t.invalidLabel}
              requestDateLabel={t.requestDateLabel}
              result={result}
              sourceLabel={t.sourceLabel}
              title={t.resultTitle}
              validLabel={t.validLabel}
            />
          ) : null}

          <ThemedView type="backgroundElement" style={[styles.footerCard, { borderColor: theme.border }]}> 
            <ThemedText type="smallBold">{t.noticeTitle}</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.noticeText}>
              {t.noticeBody}
            </ThemedText>
          </ThemedView>
        </ScrollView>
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
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.two,
  },
  eyebrow: {
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  subtitle: {
    maxWidth: 560,
  },
  panel: {
    gap: Spacing.three,
    borderRadius: Spacing.four,
    borderWidth: 1,
    padding: Spacing.four,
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
  helperText: {
    lineHeight: 20,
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
  footerCard: {
    borderRadius: Spacing.four,
    borderWidth: 1,
    gap: Spacing.two,
    padding: Spacing.four,
  },
  noticeText: {
    lineHeight: 22,
  },
});
