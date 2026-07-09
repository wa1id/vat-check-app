/**
 * Design system for VAT Check EU — "Registry Document" direction.
 * The app borrows from the EU's own material world: registration plates,
 * stamped certificates, ruled registry rows. Paper surfaces, ink-navy text,
 * institutional EU blue, star gold reserved for premium moments.
 * Token keys are identical across light/dark so `theme[token]` is always safe.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    // surfaces
    background: '#F4F4EF',
    backgroundElement: '#FFFFFF',
    backgroundElevated: '#FFFFFF',
    backgroundSelected: '#EAEDF7',
    // text
    text: '#0F1A2E',
    textSecondary: '#4C5870',
    textTertiary: '#7C8699',
    // lines
    border: '#E4E4DD',
    borderStrong: '#C9CBC2',
    // brand
    accent: '#1E3FBA',
    accentPressed: '#152E8F',
    accentSoft: '#E7EBFA',
    onAccent: '#FFFFFF',
    // star gold — premium and celebratory moments only
    gold: '#B8860B',
    goldSoft: '#F7EFD4',
    // semantic
    success: '#1B7F4D',
    successSoft: '#E2F1E7',
    danger: '#BF3B3F',
    dangerSoft: '#F9E7E5',
    warning: '#B27400',
    warningSoft: '#F7ECD2',
    // misc
    shadow: '#0F1A2E',
  },
  dark: {
    background: '#0C111C',
    backgroundElement: '#151B29',
    backgroundElevated: '#1A2233',
    backgroundSelected: '#222C42',
    text: '#F2F4F8',
    textSecondary: '#A9B2C4',
    textTertiary: '#707A8E',
    border: '#252D3F',
    borderStrong: '#39435A',
    accent: '#7E97EE',
    accentPressed: '#6379CF',
    accentSoft: '#1D2742',
    onAccent: '#0D1430',
    gold: '#E3B23C',
    goldSoft: '#2E2612',
    success: '#4CC38A',
    successSoft: '#15271E',
    danger: '#E86A6E',
    dangerSoft: '#2C171A',
    warning: '#E0A94E',
    warningSoft: '#2A2210',
    shadow: '#000000',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type Theme = Record<ThemeColor, string>;

/**
 * Loaded in app/_layout via useFonts. Display = Space Grotesk (geometric,
 * technical); mono = IBM Plex Mono (registry data, field labels).
 * Body text stays on the platform sans for legibility.
 * NB: don't combine these families with fontWeight — Android would
 * synthesize a fake bold over the real cut.
 */
export const Fonts = {
  display: 'SpaceGrotesk_700Bold',
  displayMedium: 'SpaceGrotesk_500Medium',
  mono: 'IBMPlexMono_600SemiBold',
  monoMedium: 'IBMPlexMono_500Medium',
  monoBold: 'IBMPlexMono_700Bold',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

// Squarer than the usual app bubble — documents, not balloons.
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

/** Soft elevation shared by cards. Pass a theme to tint the shadow correctly. */
export function cardShadow(shadowColor: string) {
  return {
    shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 1,
  } as const;
}

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
