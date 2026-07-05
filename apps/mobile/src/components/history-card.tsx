import { StyleSheet, View } from 'react-native';

import type { VatHistoryEntry } from '@vat-check/shared';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Spacing } from '@/constants/theme';
import { getFlagEmoji } from '@/lib/flags';
import { useTheme } from '@/hooks/use-theme';

type HistoryRowProps = {
  entry: VatHistoryEntry;
  formatDateTime: (value: string) => string;
  invalidLabel: string;
  lastCheckedLabel: string;
  onPress: () => void;
  /** Hide the timestamp line for the compact home-screen variant. */
  showDate?: boolean;
  validLabel: string;
};

export function HistoryRow({
  entry,
  formatDateTime,
  invalidLabel,
  lastCheckedLabel,
  onPress,
  showDate = true,
  validLabel,
}: HistoryRowProps) {
  const theme = useTheme();
  const verdictColor = entry.valid ? theme.success : theme.danger;

  return (
    <PressableScale accessibilityRole="button" onPress={onPress} scaleTo={0.985} style={styles.row}>
      <ThemedText style={styles.flag}>{getFlagEmoji(entry.countryCode)}</ThemedText>
      <View style={styles.copyColumn}>
        <ThemedText style={[styles.vatText, { color: theme.text }]} numberOfLines={1}>
          {entry.formattedVatNumber}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
          {entry.companyName ?? entry.countryName}
        </ThemedText>
      </View>
      <View style={styles.metaColumn}>
        <ThemedText style={[styles.verdictText, { color: verdictColor }]}>
          {entry.valid ? validLabel : invalidLabel}
        </ThemedText>
        {showDate ? (
          <ThemedText style={[styles.dateText, { color: theme.textTertiary }]} numberOfLines={1}>
            {lastCheckedLabel} · {formatDateTime(entry.lookedUpAt)}
          </ThemedText>
        ) : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  flag: {
    fontSize: 20,
    lineHeight: 26,
  },
  copyColumn: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  vatText: {
    fontFamily: Fonts.mono,
    fontSize: 15,
    lineHeight: 20,
  },
  metaColumn: {
    alignItems: 'flex-end',
    flexShrink: 1,
    gap: 2,
  },
  verdictText: {
    fontFamily: Fonts.monoBold,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
    textTransform: 'uppercase',
  },
  dateText: {
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 14,
  },
});
