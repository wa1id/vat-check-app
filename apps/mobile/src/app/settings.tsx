import Constants from 'expo-constants';
import { openBrowserAsync } from 'expo-web-browser';
import { type ReactNode } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { SectionHeader } from '@/components/section-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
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
          </View>

          {billingError ? (
            <ThemedText type="small" themeColor="danger" style={styles.errorText}>
              {billingError}
            </ThemedText>
          ) : null}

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
    paddingVertical: Spacing.one,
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
