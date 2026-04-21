import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as DocumentPicker from 'expo-document-picker';
import { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwipeableRow } from '../components/SwipeableRow';
import { useSetlistStore } from '../store/useStore';
import { useAppTheme } from '../theme/ThemeContext';
import { cardShadow, touchMin, type ThemeTokens } from '../theme/tokens';
import type { LibraryStackParamList } from '../types';

type Props = NativeStackScreenProps<LibraryStackParamList, 'Library'>;

/** Keeps content:// and file:// as-is; adds file:// only for plain filesystem paths. */
function normalizeDocumentUri(uri: string): string {
  if (
    uri.startsWith('file://') ||
    uri.startsWith('content://') ||
    uri.startsWith('ph://') ||
    uri.startsWith('assets-library://')
  ) {
    return uri;
  }
  return `file://${uri}`;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function LibraryScreen({ navigation }: Props) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const songs = useSetlistStore((state) => state.songs);
  const addSong = useSetlistStore((state) => state.addSong);
  const deleteSong = useSetlistStore((state) => state.deleteSong);

  const styles = useMemo(() => createStyles(theme), [theme]);
  const filteredSongs = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return songs;
    }
    return songs.filter(
      (song) =>
        song.title.toLowerCase().includes(trimmed) ||
        song.fileName.toLowerCase().includes(trimmed)
    );
  }, [songs, query]);

  const handleImportPdf = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: false,
        multiple: false,
      });

      if (result.canceled || result.assets.length === 0) {
        return;
      }

      const pickedFile = result.assets[0];
      const displayName = pickedFile.name ?? 'document.pdf';
      const titleWithoutExt = displayName.replace(/\.pdf$/i, '').trim();

      addSong({
        id: createId(),
        title: titleWithoutExt || 'Untitled',
        fileName: displayName,
        localUri: normalizeDocumentUri(pickedFile.uri),
      });
    } catch {
      Alert.alert('Import failed', 'Could not import the selected PDF file.');
    }
  };

  const confirmDelete = (songId: string, title: string) => {
    Alert.alert(
      'Remove song?',
      `"${title}" will be removed from your library and from every setlist that uses it. The original PDF stays on your device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => deleteSong(songId),
        },
      ]
    );
  };

  const previewSong = (localUri: string, title: string) => {
    navigation.navigate('PDFViewer', { localUri, title });
  };

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.headerBar,
          { paddingTop: insets.top + 8, borderBottomColor: theme.cardBorder },
        ]}
      >
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>Library</Text>
          <Text style={styles.headerSubtitle}>
            {songs.length} {songs.length === 1 ? 'chart' : 'charts'}
          </Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroSubtitle}>
          Tap a chart to preview. Swipe left to remove.
        </Text>
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search songs"
          placeholderTextColor={theme.textMuted}
          style={styles.searchInput}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
      </View>

      <FlatList
        data={filteredSongs}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>
              {query.trim() ? 'No matching songs' : 'No charts yet'}
            </Text>
            <Text style={styles.emptyText}>
              {query.trim()
                ? 'Try another keyword or clear your search.'
                : 'Tap the + button to import a PDF from your device.'}
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.listContent,
          filteredSongs.length === 0 ? styles.listContentEmpty : null,
        ]}
        renderItem={({ item }) => (
          <SwipeableRow
            onDelete={() => confirmDelete(item.id, item.title)}
            accessibilityLabel={`Delete ${item.title}`}
            borderRadius={12}
          >
            <Pressable
              onPress={() => previewSong(item.localUri, item.title)}
              style={({ pressed }) => [
                styles.card,
                cardShadow(theme),
                pressed ? styles.cardPressed : null,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Preview ${item.title}`}
            >
              <View style={styles.cardRow}>
                <View style={styles.songIcon}>
                  <Text style={styles.songIconText}>PDF</Text>
                </View>
                <View style={styles.songInfo}>
                  <Text style={styles.songTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.songFileName} numberOfLines={1}>
                    {item.fileName}
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </View>
            </Pressable>
          </SwipeableRow>
        )}
      />

      <TouchableOpacity
        style={[styles.fab, { bottom: 24 + insets.bottom }, cardShadow(theme)]}
        onPress={handleImportPdf}
        accessibilityRole="button"
        accessibilityLabel="Import PDF"
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>＋</Text>
      </TouchableOpacity>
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
      alignItems: 'flex-end',
      justifyContent: 'space-between',
    },
    headerTextWrap: {
      flex: 1,
      minWidth: 0,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: theme.textPrimary,
      letterSpacing: -0.2,
    },
    headerSubtitle: {
      marginTop: 2,
      color: theme.textMuted,
      fontSize: 13,
      fontWeight: '600',
    },
    hero: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 14,
    },
    heroSubtitle: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 110,
    },
    searchWrap: {
      paddingHorizontal: 20,
      paddingBottom: 14,
    },
    searchInput: {
      minHeight: touchMin,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.inputBorder,
      backgroundColor: theme.inputBg,
      color: theme.textPrimary,
      fontSize: 16,
      fontWeight: '600',
      paddingHorizontal: 14,
    },
    listContentEmpty: {
      flexGrow: 1,
      justifyContent: 'center',
    },
    separator: {
      height: 10,
    },
    card: {
      backgroundColor: theme.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
    },
    cardPressed: {
      backgroundColor: theme.surface2,
    },
    cardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: touchMin + 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      gap: 12,
    },
    songIcon: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: theme.surface2,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    songIconText: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.accent,
      letterSpacing: 0.5,
    },
    songInfo: {
      flex: 1,
      minWidth: 0,
      justifyContent: 'center',
    },
    songTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    songFileName: {
      marginTop: 3,
      fontSize: 12,
      fontWeight: '500',
      color: theme.textMuted,
    },
    chevron: {
      color: theme.textMuted,
      fontSize: 24,
      fontWeight: '300',
      marginLeft: 4,
    },
    emptyWrap: {
      alignItems: 'center',
      paddingHorizontal: 24,
      gap: 10,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    emptyText: {
      fontSize: 15,
      fontWeight: '500',
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 22,
    },
    fab: {
      position: 'absolute',
      right: 20,
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: theme.accent,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.accentPressed,
    },
    fabIcon: {
      color: theme.onAccent,
      fontSize: 32,
      fontWeight: '300',
      marginTop: -2,
    },
  });
}
