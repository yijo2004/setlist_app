import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { Alert } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/navigation/AppNavigator';
import { importSongsFromSources } from './src/services/importSong';
import { useShareInbox } from './src/services/shareInbox';
import { useSetlistStore } from './src/store/useStore';
import { buildNavigationTheme } from './src/theme/navigationTheme';
import { ThemeProvider, useAppTheme } from './src/theme/ThemeContext';

function ShareInboxBootstrap() {
  const songs = useSetlistStore((state) => state.songs);
  const addSong = useSetlistStore((state) => state.addSong);
  const { hasShareIntent, consumeSharedFiles, error } = useShareInbox();

  useEffect(() => {
    if (!hasShareIntent) {
      return;
    }
    const files = consumeSharedFiles();
    if (files.length === 0) {
      return;
    }
    const summary = importSongsFromSources(songs, files);
    summary.songs.forEach((song) => addSong(song));

    const parts: string[] = [];
    if (summary.imported > 0) {
      parts.push(`${summary.imported} imported`);
    }
    if (summary.duplicates > 0) {
      parts.push(`${summary.duplicates} duplicate`);
    }
    if (summary.invalid > 0) {
      parts.push(`${summary.invalid} invalid`);
    }

    Alert.alert(
      'Shared files received',
      parts.length > 0
        ? parts.join(' · ')
        : 'No new PDF files were imported.'
    );
  }, [addSong, consumeSharedFiles, hasShareIntent, songs]);

  useEffect(() => {
    if (!error) {
      return;
    }
    Alert.alert('Share import error', error);
  }, [error]);

  return null;
}

function ThemedNavigation() {
  const { theme, resolvedMode } = useAppTheme();
  const navTheme = useMemo(
    () => buildNavigationTheme(theme, resolvedMode === 'dark'),
    [theme, resolvedMode]
  );

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={resolvedMode === 'dark' ? 'light' : 'dark'} />
      <ShareInboxBootstrap />
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ThemedNavigation />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
