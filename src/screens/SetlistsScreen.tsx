import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import type { SetlistsStackParamList, Song } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { cardShadow, touchMin, type ThemeTokens } from '../theme/tokens';
import { mergeSongsToPdfFile } from '../utils/mergeSetlistPdfs';

type Props = NativeStackScreenProps<SetlistsStackParamList, 'Setlists'>;

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function SetlistsScreen({ navigation }: Props) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [setlistName, setSetlistName] = useState('');
  const [query, setQuery] = useState('');
  const [mergingSetlistId, setMergingSetlistId] = useState<string | null>(null);

  const setlists = useSetlistStore((state) => state.setlists);
  const songs = useSetlistStore((state) => state.songs);
  const addSetlist = useSetlistStore((state) => state.addSetlist);
  const deleteSetlist = useSetlistStore((state) => state.deleteSetlist);
  const duplicateSetlist = useSetlistStore((state) => state.duplicateSetlist);

  const handleCreateSetlist = () => {
    const trimmed = setlistName.trim();
    if (!trimmed) {
      return;
    }

    addSetlist({
      id: createId(),
      name: trimmed,
      songIds: [],
    });
    setSetlistName('');
  };

  const orderedSongsForSetlist = (songIds: string[]): Song[] =>
    songIds
      .map((id) => songs.find((s) => s.id === id))
      .filter((s): s is Song => Boolean(s));

  const filteredSetlists = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return setlists;
    }

    return setlists.filter((setlist) => {
      if (setlist.name.toLowerCase().includes(trimmed)) {
        return true;
      }

      return setlist.songIds.some((songId) => {
        const song = songs.find((item) => item.id === songId);
        return song
          ? song.title.toLowerCase().includes(trimmed) ||
              song.fileName.toLowerCase().includes(trimmed)
          : false;
      });
    });
  }, [setlists, songs, query]);

  const openCombinedPdf = async (setlistId: string, name: string) => {
    const setlist = setlists.find((s) => s.id === setlistId);
    if (!setlist || setlist.songIds.length === 0) {
      Alert.alert(
        'Nothing to open',
        'Add songs to this setlist using Edit before opening the combined PDF.'
      );
      return;
    }

    const ordered = orderedSongsForSetlist(setlist.songIds);
    if (ordered.length === 0) {
      Alert.alert(
        'Missing songs',
        'None of the songs in this setlist are in your library anymore.'
      );
      return;
    }

    setMergingSetlistId(setlistId);
    try {
      const mergedUri = await mergeSongsToPdfFile(ordered);
      navigation.navigate('PDFViewer', {
        localUri: mergedUri,
        title: `${name} · Combined`,
      });
    } catch {
      Alert.alert(
        'Merge failed',
        'Could not read or merge one or more PDFs. Try re-importing songs from the Library.'
      );
    } finally {
      setMergingSetlistId(null);
    }
  };

  const confirmDelete = (setlistId: string, name: string) => {
    Alert.alert(
      'Delete setlist?',
      `"${name}" will be permanently removed. Your songs stay in the Library.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteSetlist(setlistId),
        },
      ]
    );
  };

  const openLongPressMenu = (setlistId: string, name: string) => {
    Alert.alert(name, 'Choose an action', [
      {
        text: 'Edit songs',
        onPress: () =>
          navigation.navigate('SetlistDetail', { setlistId }),
      },
      {
        text: 'Duplicate',
        onPress: () => duplicateSetlist(setlistId),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => confirmDelete(setlistId, name),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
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
          <Text style={styles.headerTitle}>Setlists</Text>
          <Text style={styles.headerSubtitle}>
            {setlists.length} {setlists.length === 1 ? 'setlist' : 'setlists'}
          </Text>
        </View>
      </View>

      {mergingSetlistId !== null ? (
        <View style={styles.mergingOverlay}>
          <ActivityIndicator size="large" color={theme.accent} />
          <Text style={styles.mergingText}>Building combined PDF…</Text>
        </View>
      ) : null}

      <View style={styles.intro}>
        <Text style={styles.introSubtitle}>
          Tap to open combined PDF · Long-press for more · Swipe left to delete
        </Text>
      </View>

      <View style={[styles.createCard, cardShadow(theme)]}>
        <Text style={styles.fieldLabel}>New setlist</Text>
        <View style={styles.createRow}>
          <TextInput
            value={setlistName}
            onChangeText={setSetlistName}
            style={styles.input}
            placeholder="Name your setlist"
            placeholderTextColor={theme.textMuted}
            returnKeyType="done"
            onSubmitEditing={handleCreateSetlist}
          />
          <TouchableOpacity
            style={[
              styles.primaryButton,
              setlistName.trim().length === 0 ? styles.primaryButtonDisabled : null,
            ]}
            onPress={handleCreateSetlist}
            disabled={setlistName.trim().length === 0}
            activeOpacity={0.88}
          >
            <Text style={styles.primaryButtonText}>Create</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search setlists or songs"
          placeholderTextColor={theme.textMuted}
          style={styles.searchInput}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
      </View>

      <FlatList
        data={filteredSetlists}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {query.trim()
              ? 'No matching setlists found.'
              : 'No setlists yet. Create one above.'}
          </Text>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={
          filteredSetlists.length === 0 ? styles.listEmpty : styles.listContent
        }
        renderItem={({ item }) => (
          <SwipeableRow
            onDelete={() => confirmDelete(item.id, item.name)}
            accessibilityLabel={`Delete ${item.name}`}
            borderRadius={12}
          >
            <View style={[styles.rowCard, cardShadow(theme)]}>
              <Pressable
                onPress={() => openCombinedPdf(item.id, item.name)}
                onLongPress={() => openLongPressMenu(item.id, item.name)}
                disabled={mergingSetlistId !== null}
                style={({ pressed }) => [
                  styles.rowMain,
                  pressed ? styles.rowMainPressed : null,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Open combined PDF for ${item.name}`}
              >
                <View style={styles.rowMainInner}>
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={styles.rowSubtitle}>
                      {item.songIds.length}{' '}
                      {item.songIds.length === 1 ? 'song' : 'songs'} · Tap to play
                    </Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </View>
              </Pressable>
              <TouchableOpacity
                style={styles.editStrip}
                onPress={() =>
                  navigation.navigate('SetlistDetail', { setlistId: item.id })
                }
                disabled={mergingSetlistId !== null}
                activeOpacity={0.75}
              >
                <Text style={styles.editStripText}>Edit songs</Text>
              </TouchableOpacity>
            </View>
          </SwipeableRow>
        )}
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
    mergingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: theme.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 10,
      gap: 16,
    },
    mergingText: {
      color: theme.textPrimary,
      fontSize: 16,
      fontWeight: '600',
    },
    intro: {
      paddingHorizontal: 20,
      paddingTop: 10,
      paddingBottom: 14,
    },
    introSubtitle: {
      fontSize: 13,
      lineHeight: 20,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    createCard: {
      marginHorizontal: 20,
      marginBottom: 16,
      padding: 14,
      borderRadius: 12,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      gap: 10,
    },
    fieldLabel: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.7,
    },
    createRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    input: {
      flex: 1,
      borderWidth: 1,
      borderColor: theme.inputBorder,
      borderRadius: 10,
      paddingHorizontal: 14,
      minHeight: touchMin,
      fontSize: 16,
      fontWeight: '600',
      color: theme.textPrimary,
      backgroundColor: theme.inputBg,
    },
    primaryButton: {
      backgroundColor: theme.accent,
      borderRadius: 10,
      minHeight: touchMin,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 18,
    },
    primaryButtonDisabled: {
      opacity: 0.4,
    },
    primaryButtonText: {
      color: theme.onAccent,
      fontWeight: '800',
      fontSize: 15,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 28,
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
    listEmpty: {
      flexGrow: 1,
      paddingHorizontal: 20,
      justifyContent: 'center',
      alignItems: 'center',
      paddingBottom: 40,
    },
    separator: {
      height: 10,
    },
    emptyText: {
      color: theme.textSecondary,
      fontSize: 15,
      fontWeight: '500',
      textAlign: 'center',
      lineHeight: 22,
    },
    rowCard: {
      borderRadius: 12,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      overflow: 'hidden',
    },
    rowMain: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      minHeight: touchMin + 8,
      justifyContent: 'center',
    },
    rowMainPressed: {
      backgroundColor: theme.surface2,
    },
    rowMainInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    rowText: {
      flex: 1,
      minWidth: 0,
    },
    rowTitle: {
      color: theme.textPrimary,
      fontSize: 17,
      fontWeight: '800',
    },
    rowSubtitle: {
      marginTop: 4,
      color: theme.textMuted,
      fontSize: 13,
      fontWeight: '600',
    },
    chevron: {
      color: theme.textMuted,
      fontSize: 24,
      fontWeight: '300',
    },
    editStrip: {
      minHeight: touchMin - 4,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surface2,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.separator,
    },
    editStripText: {
      color: theme.accent,
      fontWeight: '800',
      fontSize: 14,
      letterSpacing: 0.3,
    },
  });
}
