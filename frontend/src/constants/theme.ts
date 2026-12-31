/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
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

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/**
 * Patago's look: electric lime and deep charcoal, dark or light.
 * `primary` is only ever a fill, with `onPrimary` on it (never white). Lime cannot be read on white, so words
 * and lines use `accent`, and a loan's bar uses `loan` with `onLoan`: lime on dark, charcoal on light.
 */
const dark = {
  /** Behind the phone-width column on a wide window. */
  outside: '#0A0A0A',
  bg: '#121212',
  bar: '#171717',
  surface: '#1E1E1E',
  pressed: '#2A2A2A',
  tile: '#2E2E2E',
  track: '#3C3C3C',
  border: '#2E2E2E',
  borderStrong: '#5A5A5A',
  text: '#F5F5F5',
  textMuted: '#A8A8A8',
  placeholder: '#949494',
  primary: '#C6FF00',
  onPrimary: '#121212',
  accent: '#C6FF00',
  loan: '#C6FF00',
  onLoan: '#121212',
  /** A label standing on a picture, when it is not the chosen one. */
  light: '#F5F5F5',
  onLight: '#121212',
  danger: '#FF8A75',
  onDanger: '#121212',
  dangerBg: '#3A211C',
  scrim: 'rgba(0,0,0,0.75)',
  /** The light an item stands in, from its middle outwards to `bg`. */
  glow: '#4A4A4A',
  glowEdge: '#272727',
};

export type Palette = typeof dark;

const light: Palette = {
  outside: '#E4E4E4',
  bg: '#F5F5F5',
  bar: '#FFFFFF',
  surface: '#FFFFFF',
  pressed: '#EBEBEB',
  tile: '#EAEAEA',
  track: '#D2D2D2',
  border: '#DEDEDE',
  borderStrong: '#8C8C8C',
  text: '#121212',
  textMuted: '#5C5C5C',
  placeholder: '#6E6E6E',
  primary: '#C6FF00',
  onPrimary: '#121212',
  accent: '#4B6300',
  loan: '#121212',
  onLoan: '#C6FF00',
  light: '#FFFFFF',
  onLight: '#121212',
  danger: '#B3261E',
  onDanger: '#FFFFFF',
  dangerBg: '#FBE7E4',
  scrim: 'rgba(18,18,18,0.5)',
  glow: '#FFFFFF',
  glowEdge: '#F0F0F0',
};

export const palettes = { dark, light };

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  /** Space between a screen's edge and its content. */
  screen: 20,
};

export const radius = {
  sm: 9,
  md: 14,
  lg: 18,
};

/** On a wide window the app keeps this width, centred. */
export const COLUMN_WIDTH = 430;
