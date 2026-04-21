import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
  type Theme as NavigationTheme,
} from '@react-navigation/native';

import type { ThemeTokens } from './tokens';

export function buildNavigationTheme(
  tokens: ThemeTokens,
  dark: boolean
): NavigationTheme {
  const base = dark ? NavigationDarkTheme : NavigationDefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: tokens.accent,
      background: tokens.background,
      card: tokens.card,
      text: tokens.textPrimary,
      border: tokens.cardBorder,
      notification: tokens.accent,
    },
  };
}
