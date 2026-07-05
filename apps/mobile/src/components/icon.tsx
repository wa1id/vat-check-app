import Feather from '@expo/vector-icons/Feather';
import type { StyleProp, TextStyle } from 'react-native';

import { type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type IconName = keyof typeof Feather.glyphMap;

type IconProps = {
  name: IconName;
  size?: number;
  /** Theme token — preferred over a raw color. */
  themeColor?: ThemeColor;
  /** Raw color escape hatch for already-resolved values (e.g. theme.onAccent). */
  color?: string;
  style?: StyleProp<TextStyle>;
};

/** Feather icons render identically on iOS, Android and web. */
export function Icon({ name, size = 16, themeColor = 'text', color, style }: IconProps) {
  const theme = useTheme();

  return <Feather name={name} size={size} color={color ?? theme[themeColor]} style={style} />;
}
