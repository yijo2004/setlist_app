import { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSetlistStore } from '../store/useStore';
import { useAppTheme } from '../theme/ThemeContext';
import { cardShadow, touchMin, type ThemeTokens } from '../theme/tokens';
import type { ThemePreference } from '../theme/types';

const APP_VERSION = '1.0.0';

const THEME_OPTIONS: { value: ThemePreference; label: string; hint: string }[] = [
  { value: 'light', label: 'Light', hint: 'Bright theme, best for daytime rehearsals.' },
  { value: 'dark', label: 'Dark', hint: 'Stage-ready low-glare theme.' },
];

export function SettingsScreen() {
  const { theme, preference, setPreference } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const songCount = useSetlistStore((state) => state.songs.length);
  const setlistCount = useSetlistStore((state) => state.setlists.length);
  const clearAll = useSetlistStore((state) => state.clearAll);

  const handleClearAll = () => {
    if (songCount === 0 && setlistCount === 0) {
      Alert.alert('Nothing to clear', 'Your library and setlists are already empty.');
      return;
    }
    Alert.alert(
      'Clear all data?',
      'This removes every song reference and setlist from the app. Your original PDF files stay on your device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear everything',
          style: 'destructive',
          onPress: () => {
            clearAll();
            Alert.alert('Cleared', 'All setlists and songs have been removed.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.headerBar,
          { paddingTop: insets.top + 8, borderBottomColor: theme.cardBorder },
        ]}
      >
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 24 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageIntro}>
          Tune appearance and manage your local app data.
        </Text>

        <Text style={styles.sectionLabel}>Appearance</Text>
        <View style={[styles.card, cardShadow(theme)]}>
          {THEME_OPTIONS.map((opt, index) => {
            const selected = preference === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setPreference(opt.value)}
                style={({ pressed }) => [
                  styles.optionRow,
                  index < THEME_OPTIONS.length - 1 ? styles.optionRowBorder : null,
                  pressed ? styles.optionRowPressed : null,
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={opt.label}
              >
                <View style={styles.optionText}>
                  <Text style={styles.optionLabel}>{opt.label}</Text>
                  <Text style={styles.optionHint}>{opt.hint}</Text>
                </View>
                <View
                  style={[
                    styles.radio,
                    selected ? styles.radioSelected : null,
                  ]}
                >
                  {selected ? <View style={styles.radioDot} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>Library Stats</Text>
        <View style={[styles.card, cardShadow(theme)]}>
          <View style={styles.statsRow}>
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>{songCount}</Text>
              <Text style={styles.statLabel}>
                {songCount === 1 ? 'Song' : 'Songs'}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBlock}>
              <Text style={styles.statValue}>{setlistCount}</Text>
              <Text style={styles.statLabel}>
                {setlistCount === 1 ? 'Setlist' : 'Setlists'}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>About</Text>
        <View style={[styles.card, cardShadow(theme)]}>
          <View style={styles.aboutRow}>
            <Text style={styles.aboutKey}>Version</Text>
            <Text style={styles.aboutValue}>{APP_VERSION}</Text>
          </View>
          <View style={[styles.aboutRow, styles.aboutRowBorder]}>
            <Text style={styles.aboutKey}>Built by</Text>
            <Text style={styles.aboutValue}>yijo</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Data</Text>
        <View style={[styles.card, cardShadow(theme)]}>
          <Pressable
            onPress={handleClearAll}
            style={({ pressed }) => [
              styles.dangerRow,
              pressed ? styles.optionRowPressed : null,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Clear all data"
          >
            <Text style={styles.dangerLabel}>Clear all data</Text>
            <Text style={styles.dangerHint}>
              Remove every song reference and setlist from the app.
            </Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Keep your charts close. Play clean.
        </Text>
      </ScrollView>
    </View>
  );
}

function createStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    headerBar: {
      backgroundColor: theme.card,
      borderBottomWidth: StyleSheet.hairlineWidth,
      paddingHorizontal: 20,
      paddingBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.textPrimary,
      letterSpacing: -0.2,
    },
    content: {
      padding: 20,
      gap: 10,
    },
    pageIntro: {
      color: theme.textSecondary,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '500',
      marginBottom: 2,
    },
    sectionLabel: {
      marginTop: 14,
      marginBottom: 6,
      fontSize: 13,
      fontWeight: '700',
      color: theme.textMuted,
      paddingHorizontal: 0,
      paddingTop: 6,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.separator,
    },
    card: {
      backgroundColor: theme.card,
      borderRadius: 2,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      overflow: 'hidden',
    },
    optionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 13,
      minHeight: touchMin,
      gap: 12,
    },
    optionRowBorder: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.separator,
    },
    optionRowPressed: {
      backgroundColor: theme.surface2,
    },
    optionText: {
      flex: 1,
      minWidth: 0,
    },
    optionLabel: {
      color: theme.textPrimary,
      fontSize: 16,
      fontWeight: '600',
    },
    optionHint: {
      marginTop: 3,
      color: theme.textMuted,
      fontSize: 13,
      fontWeight: '500',
    },
    radio: {
      width: 22,
      height: 22,
      borderRadius: 2,
      borderWidth: 2,
      borderColor: theme.inputBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioSelected: {
      borderColor: theme.accent,
    },
    radioDot: {
      width: 10,
      height: 10,
      borderRadius: 1,
      backgroundColor: theme.accent,
    },
    statsRow: {
      flexDirection: 'row',
      paddingVertical: 18,
      paddingHorizontal: 16,
      alignItems: 'center',
    },
    statBlock: {
      flex: 1,
      alignItems: 'center',
      gap: 4,
    },
    statDivider: {
      width: StyleSheet.hairlineWidth,
      alignSelf: 'stretch',
      backgroundColor: theme.separator,
    },
    statValue: {
      color: theme.textPrimary,
      fontSize: 30,
      fontWeight: '800',
      letterSpacing: -0.4,
    },
    statLabel: {
      color: theme.textMuted,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.6,
      textTransform: 'uppercase',
    },
    dangerRow: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      minHeight: touchMin,
      justifyContent: 'center',
    },
    dangerLabel: {
      color: theme.danger,
      fontSize: 16,
      fontWeight: '800',
    },
    dangerHint: {
      marginTop: 4,
      color: theme.textMuted,
      fontSize: 13,
      fontWeight: '500',
    },
    aboutRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      minHeight: touchMin,
    },
    aboutRowBorder: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.separator,
    },
    aboutKey: {
      color: theme.textSecondary,
      fontSize: 14,
      fontWeight: '600',
    },
    aboutValue: {
      color: theme.textPrimary,
      fontSize: 14,
      fontWeight: '700',
    },
    footer: {
      marginTop: 20,
      textAlign: 'center',
      color: theme.textMuted,
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: 0.2,
    },
  });
}
