import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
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

function createDefaultSetlistName(existingNames: string[]): string {
  const base = 'New Setlist';
  const normalized = new Set(existingNames.map((name) => name.trim().toLowerCase()));
  if (!normalized.has(base.toLowerCase())) {
    return base;
  }
  let index = 2;
  while (normalized.has(`${base} ${index}`.toLowerCase())) {
    index += 1;
  }
  return `${base} ${index}`;
}

export function SetlistsScreen({ navigation }: Props) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [query, setQuery] = useState('');
  const [mergingSetlistId, setMergingSetlistId] = useState<string | null>(null);
  const [swipeRemountTick, setSwipeRemountTick] = useState(0);

  const setlists = useSetlistStore((state) => state.setlists);
  const songs = useSetlistStore((state) => state.songs);
  const addSetlist = useSetlistStore((state) => state.addSetlist);
  const deleteSetlist = useSetlistStore((state) => state.deleteSetlist);
  const duplicateSetlist = useSetlistStore((state) => state.duplicateSetlist);

  const handleCreateSetlist = () => {
    const defaultName = createDefaultSetlistName(setlists.map((setlist) => setlist.name));
    const newId = createId();
    addSetlist({
      id: newId,
      name: defaultName,
      songIds: [],
    });
    Keyboard.dismiss();
    navigation.navigate('SetlistDetail', { setlistId: newId });
  };

  useFocusEffect(
    useCallback(() => {
      Keyboard.dismiss();
      setSwipeRemountTick((v) => v + 1);
    }, [])
  );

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
          <Text style={styles.countPillLabel}>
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
          Tap to open combined PDF. Long-press for actions. Swipe left to delete. Use + to create a new setlist.
        </Text>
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
          accessibilityLabel="Search setlists and songs"
        />
      </View>

      <FlatList
        data={filteredSetlists}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>
              {query.trim() ? 'No matching setlists' : 'No setlists yet'}
            </Text>
            <Text style={styles.emptyText}>
              {query.trim()
                ? 'Try another keyword or clear your search.'
                : 'Tap the + button to create a setlist.'}
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={
          filteredSetlists.length === 0 ? styles.listEmpty : styles.listContent
        }
        renderItem={({ item }) => (
          <SwipeableRow
            key={`${item.id}-${swipeRemountTick}`}
            onDelete={() => confirmDelete(item.id, item.name)}
            accessibilityLabel={`Delete ${item.name}`}
            borderRadius={0}
          >
            <View style={styles.rowCard}>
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
      <TouchableOpacity
        style={[styles.fab, { bottom: 24 + insets.bottom }, cardShadow(theme)]}
        onPress={handleCreateSetlist}
        accessibilityRole="button"
        accessibilityLabel="Create setlist"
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
      paddingBottom: 14,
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
      marginTop: 4,
      color: theme.textMuted,
      fontSize: 13,
      fontWeight: '500',
    },
    countPillLabel: {
      color: theme.textMuted,
      marginTop: 2,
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
      borderRadius: 2,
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
      borderRadius: 2,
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
      backgroundColor: theme.backgroundElevated,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.separator,
    },
    editStripText: {
      color: theme.accent,
      fontWeight: '800',
      fontSize: 14,
      letterSpacing: 0.3,
    },
    fab: {
      position: 'absolute',
      right: 20,
      width: 58,
      height: 58,
      borderRadius: 2,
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
  });
}
