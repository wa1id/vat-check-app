import { Share, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { splitAddressLines, type VatHistoryEntry } from '@vat-check/shared';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { cardShadow, Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type VatResultCardProps = {
  addressLabel: string;
  checkedAtLabel: string;
  companyLabel: string;
  emptyValueLabel: string;
  invalidLabel: string;
  result: VatHistoryEntry;
  /** Set when showing a stored record, so an old verdict never reads as a fresh one. */
  savedLabel?: string;
  shareLabel: string;
  sourceLabel: string;
  validLabel: string;
  formatDateTime: (value: string) => string;
};

export function VatResultCard({
  addressLabel,
  checkedAtLabel,
  companyLabel,
  emptyValueLabel,
  invalidLabel,
  result,
  savedLabel,
  shareLabel,
  sourceLabel,
  validLabel,
  formatDateTime,
}: VatResultCardProps) {
  const theme = useTheme();
  const accentColor = result.valid ? theme.success : theme.danger;
  const statusLabel = result.valid ? validLabel : invalidLabel;
  const addressLines = splitAddressLines(result.address);

  async function handleShare() {
    const lines = [
      `${result.formattedVatNumber} — ${statusLabel}`,
      result.companyName ? `${companyLabel}: ${result.companyName}` : null,
      addressLines.length ? `${addressLabel}: ${addressLines.join(', ')}` : null,
      `${checkedAtLabel}: ${formatDateTime(result.lookedUpAt)}`,
      `${sourceLabel}: EU VIES`,
    ].filter(Boolean);

    await Share.share({ message: lines.join('\n') });
  }

  return (
    <Animated.View entering={FadeInDown.duration(360).springify().damping(18)}>
      <ThemedView
        type="backgroundElement"
        style={[styles.card, { borderColor: theme.border }, cardShadow(theme.shadow)]}>
        <View style={[styles.topBand, { backgroundColor: theme.accent }]} />
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <ThemedText type="caption" themeColor="textTertiary">
              {savedLabel ?? sourceLabel} · EU VIES
            </ThemedText>
            <ThemedText
              adjustsFontSizeToFit
              minimumFontScale={0.6}
              numberOfLines={1}
              style={[styles.vatNumberText, { color: theme.text }]}>
              {result.formattedVatNumber}
            </ThemedText>
          </View>
          <View style={[styles.stamp, { borderColor: accentColor }]}>
            <ThemedText style={[styles.stampText, { color: accentColor }]}>{statusLabel}</ThemedText>
          </View>
        </View>

        <Divider color={theme.border} />

        <View style={styles.body}>
          <DetailRow
            label={companyLabel}
            value={result.companyName ?? emptyValueLabel}
            muted={!result.companyName}
          />
          <Divider color={theme.border} />
          <DetailRow
            label={addressLabel}
            value={addressLines.length ? addressLines.join('\n') : emptyValueLabel}
            muted={!addressLines.length}
          />
          <Divider color={theme.border} />
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <ThemedText type="caption" themeColor="textTertiary">
                {checkedAtLabel}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {formatDateTime(result.lookedUpAt)}
              </ThemedText>
            </View>
            <PressableScale
              accessibilityLabel={shareLabel}
              accessibilityRole="button"
              onPress={handleShare}
              scaleTo={0.9}
              style={[styles.shareButton, { borderColor: theme.borderStrong }]}>
              <Icon name="share" size={16} themeColor="accent" />
            </PressableScale>
          </View>
        </View>
      </ThemedView>
    </Animated.View>
  );
}

function DetailRow({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <ThemedText type="caption" themeColor="textTertiary">
        {label}
      </ThemedText>
      <ThemedText type="default" themeColor={muted ? 'textTertiary' : 'text'} style={styles.detailValue}>
        {value}
      </ThemedText>
    </View>
  );
}

function Divider({ color }: { color: string }) {
  return <View style={[styles.divider, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  // Certificate accent band along the document's top edge.
  topBand: {
    height: 3,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  headerCopy: {
    flex: 1,
    gap: Spacing.one,
    minWidth: 0,
  },
  vatNumberText: {
    fontFamily: Fonts.monoBold,
    fontSize: 19,
    lineHeight: 24,
  },
  // The verdict, applied like a rubber stamp — slightly off-square,
  // never perfectly aligned with the document underneath.
  stamp: {
    borderRadius: Radius.sm,
    borderWidth: 2,
    paddingHorizontal: Spacing.two + Spacing.half,
    paddingVertical: Spacing.one,
    transform: [{ rotate: '-6deg' }],
  },
  stampText: {
    fontFamily: Fonts.monoBold,
    fontSize: 14,
    letterSpacing: 2,
    lineHeight: 20,
    textTransform: 'uppercase',
  },
  shareButton: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  body: {
    gap: Spacing.three,
    padding: Spacing.three,
    paddingTop: Spacing.three,
  },
  detailRow: {
    gap: Spacing.one,
  },
  detailValue: {
    lineHeight: 22,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    gap: Spacing.one,
  },
});
