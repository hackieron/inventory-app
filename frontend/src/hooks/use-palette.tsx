import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';

import { palettes, type Palette } from '@/constants/theme';

export type Appearance = 'system' | 'light' | 'dark';
type Scheme = 'light' | 'dark';

/** Also read by the script in +html.tsx, before the app starts. */
const KEY = 'appearance';

const Context = createContext<{ scheme: Scheme; appearance: Appearance; setAppearance: (next: Appearance) => void }>({
  scheme: 'dark',
  appearance: 'system',
  setAppearance: () => undefined,
});

/** Follows the phone's light or dark setting, unless the person chose one here. */
export function PaletteProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [appearance, setChoice] = useState<Appearance | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((saved) => setChoice(saved === 'light' || saved === 'dark' ? saved : 'system'))
      .catch(() => setChoice('system'));
  }, []);

  const scheme: Scheme = appearance === 'light' || appearance === 'dark' ? appearance : system === 'light' ? 'light' : 'dark';

  useEffect(() => {
    if (!appearance) return;
    if (Platform.OS === 'web') document.documentElement.dataset.theme = scheme;
    else void SystemUI.setBackgroundColorAsync(palettes[scheme].bg).catch(() => undefined);
  }, [appearance, scheme]);

  const value = useMemo(() => ({
    scheme,
    appearance: appearance ?? 'system',
    setAppearance: (next: Appearance) => {
      setChoice(next);
      void AsyncStorage.setItem(KEY, next).catch(() => undefined);
    },
  }), [scheme, appearance]);

  // Nothing is drawn until the choice is known, so the app never flashes in the other one.
  return <Context.Provider value={value}>{appearance ? children : null}</Context.Provider>;
}

export const useAppearance = () => useContext(Context);

export function useColors(): Palette {
  return palettes[useContext(Context).scheme];
}

/** Styles that need the palette: made once for each of the two, picked by the hook this returns. */
export function themed<T extends StyleSheet.NamedStyles<T>>(make: (colors: Palette) => T & StyleSheet.NamedStyles<any>): () => T {
  const sheets = { dark: StyleSheet.create(make(palettes.dark)), light: StyleSheet.create(make(palettes.light)) };
  return () => sheets[useContext(Context).scheme];
}
