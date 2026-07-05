import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ThemedTextType =
  | 'default'
  | 'display'
  | 'title'
  | 'subtitle'
  | 'small'
  | 'smallBold'
  | 'caption'
  | 'link'
  | 'linkPrimary'
  | 'mono'
  | 'code';

export type ThemedTextProps = TextProps & {
  type?: ThemedTextType;
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]}
      {...rest}
    />
  );
}

// Display roles use Space Grotesk, data roles use IBM Plex Mono; the loaded
// cuts carry their own weight, so no fontWeight on those styles.
const styles = StyleSheet.create({
  default: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  display: {
    fontFamily: Fonts.display,
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.5,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: Fonts.display,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.2,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  // Registry field label: mono caps, like a printed form.
  caption: {
    fontFamily: Fonts.mono,
    fontSize: 11,
    lineHeight: 15,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  link: {
    fontSize: 15,
    lineHeight: 28,
    fontWeight: '600',
  },
  linkPrimary: {
    fontSize: 15,
    lineHeight: 28,
    fontWeight: '700',
  },
  mono: {
    fontFamily: Fonts.mono,
    fontSize: 16,
  },
  code: {
    fontFamily: Fonts.mono,
    fontSize: 12,
  },
});
