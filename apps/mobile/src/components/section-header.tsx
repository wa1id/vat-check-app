import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Registry-style section eyebrow: mono-caps label with a hairline rule. */
export function SectionHeader({ label, style }: { label: string; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();

  return (
    <View style={[styles.row, style]}>
      <ThemedText type="caption" themeColor="textTertiary">
        {label}
      </ThemedText>
      <View style={[styles.rule, { backgroundColor: theme.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  rule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
});
