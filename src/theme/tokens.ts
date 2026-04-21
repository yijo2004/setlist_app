import { Platform } from 'react-native';

export type ThemeTokens = {
  background: string;
  backgroundElevated: string;
  card: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentPressed: string;
  onAccent: string;
  surface2: string;
  danger: string;
  onDanger: string;
  overlay: string;
  inputBg: string;
  inputBorder: string;
  separator: string;
  /** iOS shadow color */
  shadow: string;
};

export function buildTheme(dark: boolean): ThemeTokens {
  if (dark) {
    return {
      background: '#0D0D0D',
      backgroundElevated: '#121212',
      card: '#1E1E1E',
      cardBorder: '#2E2E2E',
      textPrimary: '#E0E0E0',
      textSecondary: '#BDBDBD',
      textMuted: '#9E9E9E',
      accent: '#22D3EE',
      accentPressed: '#06B6D4',
      onAccent: '#0A0A0A',
      surface2: '#262626',
      danger: '#F87171',
      onDanger: '#0A0A0A',
      overlay: 'rgba(0,0,0,0.78)',
      inputBg: '#1A1A1A',
      inputBorder: '#3F3F46',
      separator: '#2E2E2E',
      shadow: '#000000',
    };
  }

  return {
    background: '#F4F4F5',
    backgroundElevated: '#FAFAFA',
    card: '#FFFFFF',
    cardBorder: '#E4E4E7',
    textPrimary: '#18181B',
    textSecondary: '#52525B',
    textMuted: '#71717A',
    accent: '#0891B2',
    accentPressed: '#0E7490',
    onAccent: '#FFFFFF',
    surface2: '#F4F4F5',
    danger: '#DC2626',
    onDanger: '#FFFFFF',
    overlay: 'rgba(244,244,245,0.92)',
    inputBg: '#FFFFFF',
    inputBorder: '#D4D4D8',
    separator: '#E4E4E7',
    shadow: '#000000',
  };
}

export const touchMin = 48;

export function cardShadow(theme: ThemeTokens) {
  return Platform.select({
    ios: {
      shadowColor: theme.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.28,
      shadowRadius: 8,
    },
    android: { elevation: 4 },
    default: {},
  });
}
