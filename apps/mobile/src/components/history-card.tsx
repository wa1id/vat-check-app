import { Pressable, StyleSheet, View } from 'react-native';

import type { VatHistoryEntry } from '@vat-check/shared';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type HistoryCardProps = {
  entry: VatHistoryEntry;
  formatDateTime: (value: string) => string;
  invalidLabel: string;
  lastCheckedLabel: string;
  onPress: () => void;
  rerunLabel: string;
  validLabel: string;
};

export function HistoryCard({
  entry,
  formatDateTime,
  invalidLabel,
  lastCheckedLabel,
  onPress,
  rerunLabel,
  validLabel,
}: HistoryCardProps) {
  const theme = useTheme();
  const badgeColor = entry.valid ? theme.success : theme.danger;

  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <ThemedView
          type="backgroundElement"
          style={[
            styles.card,
            {
              borderColor: theme.border,
              opacity: pressed ? 0.86 : 1,
            },
          ]}>
          <View style={styles.rowBetween}>
            <View style={styles.copyColumn}>
              <ThemedText type="smallBold">{entry.formattedVatNumber}</ThemedText>
              <ThemedText>{entry.companyName ?? entry.countryName}</ThemedText>
            </View>
            <View style={[styles.badge, { backgroundColor: `${badgeColor}20`, borderColor: badgeColor }]}>
              <ThemedText style={{ color: badgeColor }} type="smallBold">
                {entry.valid ? validLabel : invalidLabel}
              </ThemedText>
            </View>
          </View>

          <View style={styles.rowBetween}>
            <View style={styles.copyColumn}>
              <ThemedText themeColor="textSecondary" type="smallBold">
                {lastCheckedLabel}
              </ThemedText>
              <ThemedText themeColor="textSecondary">{formatDateTime(entry.lookedUpAt)}</ThemedText>
            </View>
            <ThemedText type="smallBold" style={{ color: theme.accent }}>
              {rerunLabel}
            </ThemedText>
          </View>
        </ThemedView>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.four,
    borderWidth: 1,
    gap: Spacing.three,
    padding: Spacing.four,
  },
  rowBetween: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
    justifyContent: 'space-between',
  },
  copyColumn: {
    flex: 1,
    gap: Spacing.one,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
});
