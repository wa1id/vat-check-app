import { SymbolView } from 'expo-symbols';
import { Share, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { splitAddressLines, type VatLookupResult } from '@vat-check/shared';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { cardShadow, Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type VatResultCardProps = {
  addressLabel: string;
  companyLabel: string;
  emptyValueLabel: string;
  invalidLabel: string;
  requestDateLabel: string;
  result: VatLookupResult;
  sourceLabel: string;
  validLabel: string;
  formatDate: (value: string) => string;
};

export function VatResultCard({
  addressLabel,
  companyLabel,
  emptyValueLabel,
  invalidLabel,
  requestDateLabel,
  result,
  sourceLabel,
  validLabel,
  formatDate,
}: VatResultCardProps) {
  const theme = useTheme();
  const accentColor = result.valid ? theme.success : theme.danger;
  const softColor = result.valid ? theme.successSoft : theme.dangerSoft;
  const statusLabel = result.valid ? validLabel : invalidLabel;
  const addressLines = splitAddressLines(result.address);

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
        <View style={[styles.statusBar, { backgroundColor: softColor }]}>
          <View style={[styles.statusDot, { backgroundColor: accentColor }]}>
            <ThemedText style={styles.statusGlyph}>{result.valid ? '✓' : '✕'}</ThemedText>
          </View>
          <View style={styles.statusCopy}>
            <ThemedText type="caption" style={{ color: accentColor }}>
              {statusLabel}
            </ThemedText>
            <ThemedText
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              numberOfLines={1}
              style={[styles.vatNumberText, { color: theme.text }]}>
              {result.formattedVatNumber}
            </ThemedText>
          </View>
          <PressableScale
            accessibilityLabel="Share"
            accessibilityRole="button"
            onPress={handleShare}
            scaleTo={0.9}
            style={[styles.shareButton, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
            <SymbolView
              name="square.and.arrow.up"
              size={20}
              weight="semibold"
              tintColor={theme.accent}
              fallback={<ThemedText style={[styles.shareGlyph, { color: theme.accent }]}>↗</ThemedText>}
            />
          </PressableScale>
        </View>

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
                {requestDateLabel}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {formatDate(result.requestDate)}
              </ThemedText>
            </View>
            <View style={[styles.metaItem, styles.metaItemRight]}>
              <ThemedText type="caption" themeColor="textTertiary">
                {sourceLabel}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                EU VIES
              </ThemedText>
            </View>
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
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  statusBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  statusDot: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  statusGlyph: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 24,
  },
  statusCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  vatNumberText: {
    fontFamily: Fonts.mono,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30,
  },
  shareButton: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  shareGlyph: {
    fontSize: 18,
    fontWeight: '600',
  },
  body: {
    gap: Spacing.three,
    padding: Spacing.four,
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
    flexDirection: 'row',
    gap: Spacing.three,
  },
  metaItem: {
    flex: 1,
    gap: Spacing.one,
  },
  metaItemRight: {
    alignItems: 'flex-end',
  },
});
