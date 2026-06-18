import Constants from 'expo-constants';
import { SymbolView } from 'expo-symbols';
import { openBrowserAsync } from 'expo-web-browser';
import { type ReactNode } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, cardShadow, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { PRIVACY_POLICY_URL, SUPPORT_EMAIL, TERMS_URL } from '@/constants/links';
import { useBilling } from '@/context/billing-context';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

export default function SettingsScreen() {
  const theme = useTheme();
  const { formatDate, settings } = useI18n();
  const {
    activeEntitlement,
    billingError,
    freeLookupLimit,
    hasActiveSubscription,
    isRestorePending,
    openCustomerCenter,
    presentPaywall,
    remainingFreeLookups,
    restorePurchases,
  } = useBilling();

  const usedFreeLookups = Math.max(0, freeLookupLimit - remainingFreeLookups);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <ThemedText type="display">{settings.settingsTitle}</ThemedText>
            <ThemedText themeColor="textSecondary">{settings.settingsSubtitle}</ThemedText>
          </View>

          {/* Plan card */}
          <ThemedText type="caption" themeColor="textTertiary" style={styles.sectionLabel}>
            {settings.planSectionLabel}
          </ThemedText>
          <ThemedView
            type="backgroundElement"
            style={[styles.planCard, { borderColor: theme.border }, cardShadow(theme.shadow)]}>
            <View style={styles.planTop}>
              <View
                style={[
                  styles.planIcon,
                  { backgroundColor: hasActiveSubscription ? theme.successSoft : theme.accentSoft },
                ]}>
                <SymbolView
                  name={hasActiveSubscription ? 'crown.fill' : 'sparkles'}
                  size={24}
                  tintColor={hasActiveSubscription ? theme.success : theme.accent}
                  fallback={
                    <ThemedText type="subtitle" style={{ color: hasActiveSubscription ? theme.success : theme.accent }}>
                      ★
                    </ThemedText>
                  }
                />
              </View>
              <View style={styles.planCopy}>
                <ThemedText type="subtitle">
                  {hasActiveSubscription ? settings.statusActiveTitle : settings.statusFreeTitle}
                </ThemedText>
                <ThemedText themeColor="textSecondary" style={styles.planBody}>
                  {hasActiveSubscription ? settings.statusActiveBody : settings.statusFreeBody}
                </ThemedText>
              </View>
            </View>

            {hasActiveSubscription && activeEntitlement ? (
              <View style={[styles.detailBlock, { borderColor: theme.border }]}>
                <DetailLine
                  label={settings.planLabel}
                  value={getPlanName(activeEntitlement.productIdentifier, settings.lifetimeLabel, Boolean(activeEntitlement.expirationDate))}
                />
                {activeEntitlement.expirationDate ? (
                  <DetailLine
                    label={activeEntitlement.willRenew ? settings.renewsLabel : settings.expiresLabel}
                    value={formatDate(activeEntitlement.expirationDate)}
                  />
                ) : null}
              </View>
            ) : null}

            {!hasActiveSubscription ? (
              <ThemedText type="small" themeColor="textTertiary">
                {settings.freeChecksUsedLabel
                  .replace('{used}', String(usedFreeLookups))
                  .replace('{limit}', String(freeLookupLimit))}
              </ThemedText>
            ) : null}

            <PressableScale
              accessibilityRole="button"
              onPress={() => void (hasActiveSubscription ? openCustomerCenter() : presentPaywall())}
              style={[styles.primaryButton, { backgroundColor: theme.accent }]}>
              <ThemedText style={[styles.primaryButtonText, { color: theme.onAccent }]}>
                {hasActiveSubscription ? settings.manageButton : settings.unlockButton}
              </ThemedText>
            </PressableScale>

            <PressableScale
              accessibilityRole="button"
              disabled={isRestorePending}
              onPress={() => void restorePurchases()}
              scaleTo={0.97}
              style={styles.restoreButton}>
              <ThemedText type="smallBold" themeColor="accent">
                {isRestorePending ? settings.restoringLabel : settings.restoreButton}
              </ThemedText>
            </PressableScale>

            {!hasActiveSubscription ? (
              <ThemedText type="small" themeColor="textTertiary" style={styles.autoRenewNote}>
                {settings.autoRenewNote}
              </ThemedText>
            ) : null}
          </ThemedView>

          {billingError ? (
            <ThemedText type="small" themeColor="danger" style={styles.errorText}>
              {billingError}
            </ThemedText>
          ) : null}

          {/* Support & legal */}
          <ThemedText type="caption" themeColor="textTertiary" style={styles.sectionLabel}>
            {settings.supportSectionLabel}
          </ThemedText>
          <ThemedView type="backgroundElement" style={[styles.listCard, { borderColor: theme.border }]}>
            <LinkRow
              icon="hand.raised.fill"
              label={settings.privacyLabel}
              onPress={() => void openBrowserAsync(PRIVACY_POLICY_URL)}
              theme={theme}
            />
            <Separator color={theme.border} />
            <LinkRow
              icon="doc.text.fill"
              label={settings.termsLabel}
              onPress={() => void openBrowserAsync(TERMS_URL)}
              theme={theme}
            />
            <Separator color={theme.border} />
            <LinkRow
              icon="envelope.fill"
              label={settings.contactLabel}
              onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
              theme={theme}
            />
          </ThemedView>

          {/* About */}
          <ThemedText type="caption" themeColor="textTertiary" style={styles.sectionLabel}>
            {settings.aboutSectionLabel}
          </ThemedText>
          <ThemedView type="backgroundElement" style={[styles.listCard, { borderColor: theme.border }]}>
            <View style={styles.row}>
              <ThemedText type="default">{settings.versionLabel}</ThemedText>
              <ThemedText themeColor="textSecondary">{appVersion}</ThemedText>
            </View>
          </ThemedView>

          <ThemedText type="small" themeColor="textTertiary" style={styles.note}>
            {settings.dataPrivacyNote}
          </ThemedText>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function getPlanName(productId: string, lifetimeLabel: string, hasExpiration: boolean) {
  if (!hasExpiration) {
    return lifetimeLabel;
  }
  const base = productId.split('_')[0].replace(/[^a-zA-Z]/g, '');
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : productId;
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailLine}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}

function LinkRow({
  icon,
  label,
  onPress,
  theme,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <PressableScale accessibilityRole="button" onPress={onPress} scaleTo={0.98} style={styles.row}>
      <View style={styles.rowLeft}>
        <SymbolView name={icon as never} size={18} tintColor={theme.accent} fallback={null} />
        <ThemedText type="default">{label}</ThemedText>
      </View>
      <SymbolView
        name="chevron.right"
        size={14}
        weight="semibold"
        tintColor={theme.textTertiary}
        fallback={<ThemedText themeColor="textTertiary">›</ThemedText>}
      />
    </PressableScale>
  );
}

function Separator({ color }: { color: string }): ReactNode {
  return <View style={[styles.separator, { backgroundColor: color }]} />;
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
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.two,
  },
  header: {
    gap: Spacing.one,
    marginBottom: Spacing.two,
  },
  sectionLabel: {
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.one,
  },
  planCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    gap: Spacing.three,
    padding: Spacing.four,
  },
  planTop: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  planIcon: {
    alignItems: 'center',
    borderRadius: Radius.md,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  planCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  planBody: {
    lineHeight: 21,
  },
  detailBlock: {
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
  },
  detailLine: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  primaryButton: {
    alignItems: 'center',
    borderRadius: Radius.md,
    justifyContent: 'center',
    paddingVertical: Spacing.three,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  restoreButton: {
    alignItems: 'center',
    paddingVertical: Spacing.one,
  },
  autoRenewNote: {
    lineHeight: 17,
    textAlign: 'center',
  },
  errorText: {
    paddingHorizontal: Spacing.one,
    lineHeight: 20,
  },
  listCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    paddingHorizontal: Spacing.three,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
  },
  rowLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
  },
  note: {
    lineHeight: 19,
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.one,
  },
});
