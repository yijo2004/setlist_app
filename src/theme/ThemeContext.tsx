import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

import { buildTheme, type ThemeTokens } from './tokens';
import type { ThemePreference } from './types';

const STORAGE_KEY = '@setlistapp/theme-preference';

type ThemeContextValue = {
  preference: ThemePreference;
  resolvedMode: 'light' | 'dark';
  theme: ThemeTokens;
  setPreference: (p: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPrefState] = useState<ThemePreference>('dark');

  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw === 'light' || raw === 'dark' || raw === 'auto') {
        setPrefState(raw);
      }
    });
  }, []);

  const setPreference = useCallback((p: ThemePreference) => {
    setPrefState(p);
    void AsyncStorage.setItem(STORAGE_KEY, p);
  }, []);

  const resolvedMode: 'light' | 'dark' =
    preference === 'auto'
      ? systemScheme === 'dark'
        ? 'dark'
        : 'light'
      : preference;

  const theme = useMemo(
    () => buildTheme(resolvedMode === 'dark'),
    [resolvedMode]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedMode,
      theme,
      setPreference,
    }),
    [preference, resolvedMode, theme, setPreference]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used within ThemeProvider');
  }
  return ctx;
}
