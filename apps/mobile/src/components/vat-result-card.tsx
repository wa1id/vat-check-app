import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { splitAddressLines, type VatLookupResult } from '@vat-check/shared';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { cardShadow, Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const COPIED_FEEDBACK_MS = 1600;

type CopyableField = 'address' | 'company' | 'vatNumber';

type VatResultCardProps = {
  addressLabel: string;
  companyLabel: string;
  copiedLabel: string;
  copyAccessibilityLabel: string;
  emptyValueLabel: string;
  invalidLabel: string;
  requestDateLabel: string;
  result: VatLookupResult;
  shareLabel: string;
  sourceLabel: string;
  validLabel: string;
  formatDate: (value: string) => string;
};

export function VatResultCard({
  addressLabel,
  companyLabel,
  copiedLabel,
  copyAccessibilityLabel,
  emptyValueLabel,
  invalidLabel,
  requestDateLabel,
  result,
  shareLabel,
  sourceLabel,
  validLabel,
  formatDate,
}: VatResultCardProps) {
  const theme = useTheme();
  const [copiedField, setCopiedField] = useState<CopyableField | null>(null);
  const accentColor = result.valid ? theme.success : theme.danger;
  const statusLabel = result.valid ? validLabel : invalidLabel;
  const addressLines = splitAddressLines(result.address);

  useEffect(() => {
    if (!copiedField) {
      return;
    }

    const timeout = setTimeout(() => setCopiedField(null), COPIED_FEEDBACK_MS);

    return () => clearTimeout(timeout);
  }, [copiedField]);

  async function copyField(field: CopyableField, value: string) {
    await Clipboard.setStringAsync(value);
    setCopiedField(field);
  }

  async function handleShare() {
    const lines = [
      `${result.formattedVatNumber} — ${statusLabel}`,
      result.companyName ? `${companyLabel}: ${result.companyName}` : null,
      addressLines.length ? `${addressLabel}: ${addressLines.join(', ')}` : null,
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
          <PressableScale
            accessibilityLabel={copyAccessibilityLabel.replace('{label}', result.formattedVatNumber)}
            accessibilityRole="button"
            onPress={() => void copyField('vatNumber', result.formattedVatNumber)}
            scaleTo={0.98}
            style={styles.headerCopy}>
            <ThemedText type="caption" themeColor="textTertiary">
              {sourceLabel} · EU VIES
            </ThemedText>
            <View style={styles.vatNumberRow}>
              <ThemedText
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                numberOfLines={1}
                style={[styles.vatNumberText, { color: theme.text }]}>
                {result.formattedVatNumber}
              </ThemedText>
              <Icon
                name={copiedField === 'vatNumber' ? 'check' : 'copy'}
                size={14}
                themeColor={copiedField === 'vatNumber' ? 'success' : 'textTertiary'}
              />
            </View>
          </PressableScale>
          <View style={[styles.stamp, { borderColor: accentColor }]}>
            <ThemedText style={[styles.stampText, { color: accentColor }]}>{statusLabel}</ThemedText>
          </View>
        </View>

        <Divider color={theme.border} />

        <View style={styles.body}>
          <DetailRow
            copiedLabel={copiedLabel}
            copyAccessibilityLabel={copyAccessibilityLabel}
            isCopied={copiedField === 'company'}
            label={companyLabel}
            muted={!result.companyName}
            onCopy={result.companyName ? () => void copyField('company', result.companyName ?? '') : undefined}
            value={result.companyName ?? emptyValueLabel}
          />
          <Divider color={theme.border} />
          <DetailRow
            copiedLabel={copiedLabel}
            copyAccessibilityLabel={copyAccessibilityLabel}
            isCopied={copiedField === 'address'}
            label={addressLabel}
            muted={!addressLines.length}
            onCopy={
              addressLines.length ? () => void copyField('address', addressLines.join('\n')) : undefined
            }
            value={addressLines.length ? addressLines.join('\n') : emptyValueLabel}
          />
          <Divider color={theme.border} />
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <ThemedText type="caption" themeColor="textTertiary">
                {requestDateLabel}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {formatDate(result.requestDate)}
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

type DetailRowProps = {
  copiedLabel: string;
  copyAccessibilityLabel: string;
  isCopied: boolean;
  label: string;
  muted?: boolean;
  /** Omitted when the member state returned nothing worth copying. */
  onCopy?: () => void;
  value: string;
};

function DetailRow({
  copiedLabel,
  copyAccessibilityLabel,
  isCopied,
  label,
  muted,
  onCopy,
  value,
}: DetailRowProps) {
  const body = (
    <>
      <View style={styles.detailLabelRow}>
        <ThemedText type="caption" themeColor="textTertiary">
          {label}
        </ThemedText>
        {onCopy ? (
          isCopied ? (
            <View style={styles.copiedRow}>
              <Icon name="check" size={12} themeColor="success" />
              <ThemedText type="caption" themeColor="success">
                {copiedLabel}
              </ThemedText>
            </View>
          ) : (
            <Icon name="copy" size={13} themeColor="textTertiary" />
          )
        ) : null}
      </View>
      <ThemedText type="default" themeColor={muted ? 'textTertiary' : 'text'} style={styles.detailValue}>
        {value}
      </ThemedText>
    </>
  );

  if (!onCopy) {
    return <View style={styles.detailRow}>{body}</View>;
  }

  return (
    <PressableScale
      accessibilityLabel={copyAccessibilityLabel.replace('{label}', label)}
      accessibilityRole="button"
      onPress={onCopy}
      scaleTo={0.99}
      style={styles.detailRow}>
      {body}
    </PressableScale>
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
  vatNumberRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  vatNumberText: {
    flexShrink: 1,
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
  detailLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
    justifyContent: 'space-between',
  },
  copiedRow: {
    alignItems: 'center',
    flexDirection: 'row',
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
