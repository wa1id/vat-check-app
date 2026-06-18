import { StyleSheet, View } from 'react-native';

import type { VatHistoryEntry } from '@vat-check/shared';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type HistoryCardProps = {
  entry: VatHistoryEntry;
  formatDateTime: (value: string) => string;
  invalidLabel: string;
  lastCheckedLabel: string;
  onPress: () => void;
  validLabel: string;
};

function getFlagEmoji(countryCode: string) {
  const normalizedCode = countryCode === 'EL' ? 'GR' : countryCode === 'XI' ? 'GB' : countryCode;
  if (!/^[A-Z]{2}$/.test(normalizedCode)) {
    return '🏳️';
  }
  return String.fromCodePoint(...normalizedCode.split('').map((char) => 127397 + char.charCodeAt(0)));
}

export function HistoryCard({
  entry,
  formatDateTime,
  invalidLabel,
  lastCheckedLabel,
  onPress,
  validLabel,
}: HistoryCardProps) {
  const theme = useTheme();
  const badgeColor = entry.valid ? theme.success : theme.danger;
  const badgeSoft = entry.valid ? theme.successSoft : theme.dangerSoft;

  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      scaleTo={0.98}
      style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <View style={styles.topRow}>
        <View style={[styles.flagTile, { backgroundColor: theme.backgroundSelected }]}>
          <ThemedText style={styles.flagText}>{getFlagEmoji(entry.countryCode)}</ThemedText>
        </View>
        <View style={styles.copyColumn}>
          <ThemedText style={[styles.vatText, { color: theme.text }]} numberOfLines={1}>
            {entry.formattedVatNumber}
          </ThemedText>
          <ThemedText themeColor="textSecondary" numberOfLines={1}>
            {entry.companyName ?? entry.countryName}
          </ThemedText>
        </View>
        <View style={[styles.badge, { backgroundColor: badgeSoft, borderColor: badgeColor }]}>
          <View style={[styles.badgeDot, { backgroundColor: badgeColor }]} />
          <ThemedText style={{ color: badgeColor }} type="smallBold">
            {entry.valid ? validLabel : invalidLabel}
          </ThemedText>
        </View>
      </View>

      <ThemedText type="caption" themeColor="textTertiary">
        {lastCheckedLabel} · {formatDateTime(entry.lookedUpAt)}
      </ThemedText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    gap: Spacing.three,
    padding: Spacing.three,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  flagTile: {
    alignItems: 'center',
    borderRadius: Radius.sm,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  flagText: {
    fontSize: 24,
  },
  copyColumn: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  vatText: {
    fontFamily: Fonts.mono,
    fontSize: 16,
    fontWeight: '700',
  },
  badge: {
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  badgeDot: {
    borderRadius: Radius.pill,
    height: 6,
    width: 6,
  },
});
