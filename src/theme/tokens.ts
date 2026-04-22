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
      card: '#171717',
      cardBorder: '#3A3A3A',
      textPrimary: '#E0E0E0',
      textSecondary: '#BDBDBD',
      textMuted: '#9E9E9E',
      accent: '#22D3EE',
      accentPressed: '#06B6D4',
      onAccent: '#0A0A0A',
      surface2: '#222222',
      danger: '#F87171',
      onDanger: '#0A0A0A',
      overlay: 'rgba(0,0,0,0.78)',
      inputBg: '#141414',
      inputBorder: '#4A4A4A',
      separator: '#3A3A3A',
      shadow: '#000000',
    };
  }

  return {
    background: '#F2F2F2',
    backgroundElevated: '#FAFAFA',
    card: '#FFFFFF',
    cardBorder: '#CFCFD4',
    textPrimary: '#18181B',
    textSecondary: '#52525B',
    textMuted: '#71717A',
    accent: '#0891B2',
    accentPressed: '#0E7490',
    onAccent: '#FFFFFF',
    surface2: '#EDEDEF',
    danger: '#DC2626',
    onDanger: '#FFFFFF',
    overlay: 'rgba(244,244,245,0.92)',
    inputBg: '#FFFFFF',
    inputBorder: '#CFCFD4',
    separator: '#CFCFD4',
    shadow: '#000000',
  };
}

export const touchMin = 48;

export function cardShadow(theme: ThemeTokens) {
  void theme;
  return Platform.select({
    ios: {},
    android: { elevation: 0 },
    default: {},
  });
}
