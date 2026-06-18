/**
 * Design system for VAT Check EU — "Trust Fintech" direction.
 * Deep-blue accent, crisp surfaces, generous whitespace, full light/dark support.
 * Token keys are identical across light/dark so `theme[token]` is always safe.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    // surfaces
    background: '#EDF2FB',
    backgroundElement: '#FFFFFF',
    backgroundElevated: '#FFFFFF',
    backgroundSelected: '#E6EDFF',
    // text
    text: '#0B1B3B',
    textSecondary: '#56678A',
    textTertiary: '#8593B0',
    // lines
    border: '#E2E9F6',
    borderStrong: '#CBD6EC',
    // brand
    accent: '#1B5CF6',
    accentPressed: '#1247D0',
    accentSoft: '#E6EDFF',
    onAccent: '#FFFFFF',
    // semantic
    success: '#0E9F6E',
    successSoft: '#E1F5EE',
    danger: '#E5484D',
    dangerSoft: '#FBE7E8',
    warning: '#C77700',
    warningSoft: '#FBEFD6',
    // misc
    shadow: '#0B1B3B',
  },
  dark: {
    background: '#070C18',
    backgroundElement: '#111A2E',
    backgroundElevated: '#172139',
    backgroundSelected: '#1E2C4D',
    text: '#F4F8FF',
    textSecondary: '#A7B6D6',
    textTertiary: '#6E7FA3',
    border: '#222E47',
    borderStrong: '#33415F',
    accent: '#5A8BFF',
    accentPressed: '#3D6FE0',
    accentSoft: '#172642',
    onAccent: '#FFFFFF',
    success: '#34D399',
    successSoft: '#10241E',
    danger: '#FF6B6F',
    dangerSoft: '#2A1417',
    warning: '#F5B14C',
    warningSoft: '#2A2008',
    shadow: '#000000',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type Theme = Record<ThemeColor, string>;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

/** Soft elevation shared by cards. Pass a theme to tint the shadow correctly. */
export function cardShadow(shadowColor: string) {
  return {
    shadowColor,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 3,
  } as const;
}

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
