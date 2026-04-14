import { StyleSheet, View } from 'react-native';

import type { VatLookupResult } from '@vat-check/shared';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type VatResultCardProps = {
  addressLabel: string;
  companyLabel: string;
  emptyValueLabel: string;
  formatDate: (value: string) => string;
  invalidLabel: string;
  requestDateLabel: string;
  result: VatLookupResult;
  sourceLabel: string;
  title: string;
  validLabel: string;
};

export function VatResultCard({
  addressLabel,
  companyLabel,
  emptyValueLabel,
  formatDate,
  invalidLabel,
  requestDateLabel,
  result,
  sourceLabel,
  title,
  validLabel,
}: VatResultCardProps) {
  const theme = useTheme();
  const badgeColor = result.valid ? theme.success : theme.danger;

  return (
    <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}> 
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {title}
          </ThemedText>
          <ThemedText type="subtitle">{result.formattedVatNumber}</ThemedText>
        </View>

        <View style={[styles.badge, { backgroundColor: `${badgeColor}20`, borderColor: badgeColor }]}>
          <ThemedText style={{ color: badgeColor }} type="smallBold">
            {result.valid ? validLabel : invalidLabel}
          </ThemedText>
        </View>
      </View>

      <View style={styles.row}>
        <ThemedText type="smallBold">{companyLabel}</ThemedText>
        <ThemedText>{result.companyName ?? emptyValueLabel}</ThemedText>
      </View>

      <View style={styles.row}>
        <ThemedText type="smallBold">{addressLabel}</ThemedText>
        <ThemedText>{result.address ?? emptyValueLabel}</ThemedText>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaBlock}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {requestDateLabel}
          </ThemedText>
          <ThemedText>{formatDate(result.requestDate)}</ThemedText>
        </View>
        <View style={styles.metaBlock}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {sourceLabel}
          </ThemedText>
          <ThemedText>EU VIES</ThemedText>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.four,
    borderWidth: 1,
    gap: Spacing.three,
    padding: Spacing.four,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: Spacing.three,
    justifyContent: 'space-between',
  },
  headerCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  row: {
    gap: Spacing.one,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.four,
  },
  metaBlock: {
    gap: Spacing.one,
    minWidth: 140,
  },
});
