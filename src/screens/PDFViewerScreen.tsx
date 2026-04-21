import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Sharing from 'expo-sharing';
import { useLayoutEffect, useMemo } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

import type { SetlistsStackParamList } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { cardShadow, type ThemeTokens } from '../theme/tokens';

type Props = NativeStackScreenProps<SetlistsStackParamList, 'PDFViewer'>;

function normalizeViewerUri(uri: string): string {
  if (
    uri.startsWith('file://') ||
    uri.startsWith('content://') ||
    uri.startsWith('http://') ||
    uri.startsWith('https://') ||
    uri.startsWith('ph://') ||
    uri.startsWith('assets-library://')
  ) {
    return uri;
  }
  return `file://${uri}`;
}

export function PDFViewerScreen({ navigation, route }: Props) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const safeLocalUri = normalizeViewerUri(route.params.localUri);

  const handleShare = async () => {
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert(
          'Sharing unavailable',
          'System sharing is not available on this device.'
        );
        return;
      }
      await Sharing.shareAsync(safeLocalUri, {
        mimeType: 'application/pdf',
        dialogTitle: route.params.title,
        UTI: 'com.adobe.pdf',
      });
    } catch {
      Alert.alert('Share failed', 'Could not open the system share sheet.');
    }
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={handleShare}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Share PDF"
          style={({ pressed }) => [
            styles.headerButton,
            pressed ? styles.headerButtonPressed : null,
          ]}
        >
          <Text style={styles.headerButtonText}>Share</Text>
        </Pressable>
      ),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, safeLocalUri, route.params.title, theme]);

  if (Platform.OS === 'android') {
    return (
      <View style={styles.screen}>
        <View style={[styles.fallbackCard, cardShadow(theme)]}>
          <Text style={styles.infoTitle}>Android PDF preview</Text>
          <Text style={styles.infoText}>
            Local PDFs in WebView are limited in Expo Go on Android. Tap Share
            to open this file in your preferred PDF app.
          </Text>
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed ? styles.primaryButtonPressed : null,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open share sheet"
          >
            <Text style={styles.primaryButtonText}>Open with…</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <WebView
        source={{ uri: safeLocalUri }}
        originWhitelist={['file://*', 'content://*', 'http://*', 'https://*']}
        allowFileAccess
        allowingReadAccessToURL="file://"
        style={styles.webview}
      />
    </View>
  );
}

function createStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    webview: {
      flex: 1,
      backgroundColor: theme.card,
    },
    headerButton: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
    },
    headerButtonPressed: {
      backgroundColor: theme.surface2,
    },
    headerButtonText: {
      color: theme.accent,
      fontWeight: '800',
      fontSize: 15,
    },
    fallbackCard: {
      margin: 20,
      padding: 22,
      borderRadius: 12,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      gap: 14,
    },
    infoTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    infoText: {
      fontSize: 15,
      lineHeight: 22,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    primaryButton: {
      alignSelf: 'flex-start',
      minHeight: 44,
      paddingHorizontal: 18,
      borderRadius: 10,
      backgroundColor: theme.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButtonPressed: {
      backgroundColor: theme.accentPressed,
    },
    primaryButtonText: {
      color: theme.onAccent,
      fontWeight: '800',
      fontSize: 15,
    },
  });
}
