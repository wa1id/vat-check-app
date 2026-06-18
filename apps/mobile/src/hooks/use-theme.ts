import { Colors, type Theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/** Returns the active palette, following the system light/dark setting. */
export function useTheme(): Theme {
  const scheme = useColorScheme();
  return Colors[scheme === 'dark' ? 'dark' : 'light'];
}

/** True when the system is in dark mode — handy for status bars and overlays. */
export function useIsDark() {
  return useColorScheme() === 'dark';
}
