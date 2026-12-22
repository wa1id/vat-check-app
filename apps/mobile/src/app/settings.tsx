import Constants from 'expo-constants';
import { openBrowserAsync } from 'expo-web-browser';
import { type ReactNode, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { OwnVatForm } from '@/components/own-vat-form';
import { PressableScale } from '@/components/pressable-scale';
import { SectionHeader } from '@/components/section-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { PRIVACY_POLICY_URL, SUPPORT_EMAIL, TERMS_URL } from '@/constants/links';
import { useBilling, type RestoreOutcome } from '@/context/billing-context';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';

export default function SettingsScreen() {
  const theme = useTheme();
  const { billing, formatDate, proof, settings } = useI18n();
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

  const [restoreOutcome, setRestoreOutcome] = useState<RestoreOutcome | null>(null);

  // A failure is shown through billingError; these are the outcomes that used
  // to leave the button looking dead.
  const restoreMessage =
    restoreOutcome === 'restored'
      ? settings.restoreSuccessLabel
      : restoreOutcome === 'nothing_found'
        ? settings.restoreNothingLabel
        : null;

  async function handleRestore() {
    setRestoreOutcome(null);
    setRestoreOutcome(await restorePurchases());
  }

  const usedFreeLookups = Math.max(0, freeLookupLimit - remainingFreeLookups);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          automaticallyAdjustKeyboardInsets
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <ThemedText type="display">{settings.settingsTitle}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {settings.settingsSubtitle}
            </ThemedText>
          </View>

          {/* Plan */}
          <SectionHeader label={settings.planSectionLabel} />
          <View style={styles.planSection}>
            <View style={styles.planTitleRow}>
              <Icon
                name="star"
                size={16}
                color={hasActiveSubscription ? theme.gold : theme.accent}
              />
              <ThemedText type="subtitle">
                {hasActiveSubscription ? settings.statusActiveTitle : settings.statusFreeTitle}
              </ThemedText>
            </View>
            <ThemedText type="small" themeColor="textSecondary">
              {hasActiveSubscription ? settings.statusActiveBody : settings.statusFreeBody}
            </ThemedText>

            {hasActiveSubscription && activeEntitlement ? (
              <View style={styles.detailBlock}>
                <DetailLine
                  border={theme.border}
                  label={settings.planLabel}
                  value={getPlanName(activeEntitlement.productIdentifier, settings.lifetimeLabel, Boolean(activeEntitlement.expirationDate))}
                />
                {activeEntitlement.expirationDate ? (
                  <DetailLine
                    border={theme.border}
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
              onPress={() => void handleRestore()}
              scaleTo={0.97}
              style={styles.restoreButton}>
              {isRestorePending ? <ActivityIndicator color={theme.accent} size="small" /> : null}
              <ThemedText type="smallBold" themeColor="accent">
                {isRestorePending ? settings.restoringLabel : settings.restoreButton}
              </ThemedText>
            </PressableScale>

            {restoreMessage ? (
              <View accessibilityLiveRegion="polite" style={styles.restoreMessage}>
                <Icon
                  name={restoreOutcome === 'restored' ? 'check' : 'info'}
                  size={14}
                  themeColor={restoreOutcome === 'restored' ? 'success' : 'textSecondary'}
                />
                <ThemedText
                  type="small"
                  themeColor={restoreOutcome === 'restored' ? 'success' : 'textSecondary'}
                  style={styles.restoreMessageText}>
                  {restoreMessage}
                </ThemedText>
              </View>
            ) : null}

            {!hasActiveSubscription ? (
              <ThemedText type="small" themeColor="textTertiary" style={styles.autoRenewNote}>
                {settings.autoRenewNote}
              </ThemedText>
            ) : null}
          </View>

          {billingError ? (
            <ThemedText type="small" themeColor="danger" style={styles.errorText}>
              {billing.billingErrors[billingError]}
            </ThemedText>
          ) : null}

          {/* Own VAT number */}
          <SectionHeader label={proof.ownVatTitle} style={styles.sectionGap} />
          <OwnVatForm />

          {/* Support & legal */}
          <SectionHeader label={settings.supportSectionLabel} style={styles.sectionGap} />
          <View>
            <LinkRow
              icon="shield"
              label={settings.privacyLabel}
              onPress={() => void openBrowserAsync(PRIVACY_POLICY_URL)}
            />
            <Separator color={theme.border} />
            <LinkRow
              icon="file-text"
              label={settings.termsLabel}
              onPress={() => void openBrowserAsync(TERMS_URL)}
            />
            <Separator color={theme.border} />
            <LinkRow
              icon="mail"
              label={settings.contactLabel}
              onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
            />
          </View>

          {/* About */}
          <SectionHeader label={settings.aboutSectionLabel} style={styles.sectionGap} />
          <View style={styles.row}>
            <ThemedText type="default">{settings.versionLabel}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {appVersion}
            </ThemedText>
          </View>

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

function DetailLine({ border, label, value }: { border: string; label: string; value: string }) {
  return (
    <View style={[styles.detailLine, { borderBottomColor: border }]}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="smallBold">{value}</ThemedText>
    </View>
  );
}

function LinkRow({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <PressableScale accessibilityRole="button" onPress={onPress} scaleTo={0.98} style={styles.row}>
      <View style={styles.rowLeft}>
        <Icon name={icon} size={16} themeColor="accent" />
        <ThemedText type="default">{label}</ThemedText>
      </View>
      <Icon name="chevron-right" size={14} themeColor="textTertiary" />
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
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.five,
    gap: Spacing.two,
  },
  header: {
    gap: Spacing.one,
    marginBottom: Spacing.three,
  },
  sectionGap: {
    marginTop: Spacing.three,
  },
  planSection: {
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  planTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  detailBlock: {
    gap: 0,
  },
  detailLine: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
  },
  primaryButton: {
    alignItems: 'center',
    borderRadius: Radius.sm,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  primaryButtonText: {
    fontFamily: Fonts.display,
    fontSize: 15,
  },
  restoreButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'center',
    paddingVertical: Spacing.one,
  },
  restoreMessage: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  restoreMessageText: {
    flex: 1,
    lineHeight: 20,
  },
  autoRenewNote: {
    lineHeight: 17,
  },
  errorText: {
    lineHeight: 20,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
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
  },
});
