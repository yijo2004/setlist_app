import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { SwipeableRow } from '../components/SwipeableRow';
import { useSetlistStore } from '../store/useStore';
import type { SetlistsStackParamList } from '../types';
import { useAppTheme } from '../theme/ThemeContext';
import { cardShadow, touchMin, type ThemeTokens } from '../theme/tokens';

type Props = NativeStackScreenProps<SetlistsStackParamList, 'SetlistDetail'>;

export function SetlistDetailScreen({ navigation, route }: Props) {
  const { theme } = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [setlistQuery, setSetlistQuery] = useState('');
  const [libraryQuery, setLibraryQuery] = useState('');
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameDraft, setRenameDraft] = useState('');

  const { setlistId } = route.params;

  const songs = useSetlistStore((state) => state.songs);
  const setlist = useSetlistStore((state) =>
    state.setlists.find((item) => item.id === setlistId)
  );
  const addSongToSetlist = useSetlistStore((state) => state.addSongToSetlist);
  const removeSongFromSetlist = useSetlistStore(
    (state) => state.removeSongFromSetlist
  );
  const reorderSetlistSongs = useSetlistStore((state) => state.reorderSetlistSongs);
  const renameSetlist = useSetlistStore((state) => state.renameSetlist);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: setlist ? setlist.name : 'Edit setlist',
    });
  }, [navigation, setlist]);

  const setlistSongs = useMemo(() => {
    if (!setlist) {
      return [];
    }

    return setlist.songIds
      .map((songId) => songs.find((song) => song.id === songId))
      .filter((song): song is NonNullable<typeof song> => Boolean(song));
  }, [setlist, songs]);

  const availableSongs = useMemo(() => {
    if (!setlist) {
      return [];
    }

    const selectedIds = new Set(setlist.songIds);
    return songs.filter((song) => !selectedIds.has(song.id));
  }, [setlist, songs]);

  const filteredSetlistSongs = useMemo(() => {
    const trimmed = setlistQuery.trim().toLowerCase();
    if (!trimmed) {
      return setlistSongs;
    }
    return setlistSongs.filter((song) =>
      song.title.toLowerCase().includes(trimmed) ||
      song.fileName.toLowerCase().includes(trimmed)
    );
  }, [setlistSongs, setlistQuery]);

  const filteredAvailableSongs = useMemo(() => {
    const trimmed = libraryQuery.trim().toLowerCase();
    if (!trimmed) {
      return availableSongs;
    }
    return availableSongs.filter(
      (song) =>
        song.title.toLowerCase().includes(trimmed) ||
        song.fileName.toLowerCase().includes(trimmed)
    );
  }, [availableSongs, libraryQuery]);

  if (!setlist) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Setlist not found.</Text>
      </View>
    );
  }

  const openRename = () => {
    setRenameDraft(setlist.name);
    setRenameOpen(true);
  };

  const confirmRename = () => {
    const trimmed = renameDraft.trim();
    if (!trimmed) {
      setRenameOpen(false);
      return;
    }
    renameSetlist(setlist.id, trimmed);
    setRenameOpen(false);
  };

  const handleConfirmRemove = (songId: string, title: string) => {
    Alert.alert(
      'Remove from setlist?',
      `"${title}" will be removed from this setlist. The song stays in your Library.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeSongFromSetlist(setlist.id, songId),
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.headerCard, cardShadow(theme)]}>
        <Text style={styles.heading} numberOfLines={2}>
          {setlist.name}
        </Text>
        <Text style={styles.lede}>
          {setlistSongs.length}{' '}
          {setlistSongs.length === 1 ? 'song' : 'songs'} · Use the arrows to
          reorder. Swipe a song left to remove.
        </Text>
        <TouchableOpacity
          onPress={openRename}
          style={styles.renameButton}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Rename setlist"
        >
          <Text style={styles.renameButtonText}>Rename setlist</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={renameOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setRenameOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setRenameOpen(false)}
            accessibilityLabel="Close rename dialog"
          />
          <View style={[styles.modalCard, cardShadow(theme)]}>
            <Text style={styles.modalTitle}>Rename setlist</Text>
            <TextInput
              value={renameDraft}
              onChangeText={setRenameDraft}
              style={styles.searchInput}
              placeholder="Setlist name"
              placeholderTextColor={theme.textMuted}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={confirmRename}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalSecondary}
                onPress={() => setRenameOpen(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalPrimary,
                  renameDraft.trim().length === 0
                    ? styles.modalPrimaryDisabled
                    : null,
                ]}
                onPress={confirmRename}
                disabled={renameDraft.trim().length === 0}
                activeOpacity={0.85}
              >
                <Text style={styles.modalPrimaryText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Text style={styles.sectionTitle}>In this setlist</Text>
      <TextInput
        value={setlistQuery}
        onChangeText={setSetlistQuery}
        placeholder="Search songs in setlist"
        placeholderTextColor={theme.textMuted}
        style={styles.searchInput}
        autoCorrect={false}
        autoCapitalize="none"
      />
      {filteredSetlistSongs.length === 0 ? (
        <Text style={styles.emptyText}>
          {setlistQuery.trim()
            ? 'No matching songs in this setlist.'
            : 'No songs in this setlist yet.'}
        </Text>
      ) : (
        <View style={styles.group}>
          {filteredSetlistSongs.map((song) => {
            const index = setlistSongs.findIndex((item) => item.id === song.id);
            const isFirst = index === 0;
            const isLast = index === setlistSongs.length - 1;
            return (
              <SwipeableRow
                key={song.id}
                onDelete={() => handleConfirmRemove(song.id, song.title)}
                deleteLabel="Remove"
                accessibilityLabel={`Remove ${song.title} from setlist`}
                borderRadius={12}
              >
                <View style={[styles.card, cardShadow(theme)]}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.songMain,
                      pressed ? styles.songMainPressed : null,
                    ]}
                    onPress={() =>
                      navigation.navigate('PDFViewer', {
                        localUri: song.localUri,
                        title: song.title,
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Open PDF for ${song.title}`}
                  >
                    <View style={styles.songRow}>
                      <View style={styles.positionChip}>
                        <Text style={styles.positionChipText}>{index + 1}</Text>
                      </View>
                      <View style={styles.songText}>
                        <Text style={styles.songTitle} numberOfLines={2}>
                          {song.title}
                        </Text>
                        <Text style={styles.songSub} numberOfLines={1}>
                          {song.fileName}
                        </Text>
                      </View>
                      <Text style={styles.chevron}>›</Text>
                    </View>
                  </Pressable>

                  <View style={styles.rowActions}>
                    <TouchableOpacity
                      style={[
                        styles.smallButton,
                        isFirst ? styles.smallButtonDisabled : null,
                      ]}
                      onPress={() =>
                        reorderSetlistSongs(setlist.id, index, index - 1)
                      }
                      disabled={isFirst}
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${song.title} up`}
                    >
                      <Text
                        style={[
                          styles.smallButtonText,
                          isFirst ? styles.smallButtonTextDisabled : null,
                        ]}
                      >
                        ↑ Up
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.smallButton,
                        isLast ? styles.smallButtonDisabled : null,
                      ]}
                      onPress={() =>
                        reorderSetlistSongs(setlist.id, index, index + 1)
                      }
                      disabled={isLast}
                      accessibilityRole="button"
                      accessibilityLabel={`Move ${song.title} down`}
                    >
                      <Text
                        style={[
                          styles.smallButtonText,
                          isLast ? styles.smallButtonTextDisabled : null,
                        ]}
                      >
                        ↓ Down
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </SwipeableRow>
            );
          })}
        </View>
      )}

      <Text style={styles.sectionTitle}>Add from library</Text>
      <TextInput
        value={libraryQuery}
        onChangeText={setLibraryQuery}
        placeholder="Search library songs"
        placeholderTextColor={theme.textMuted}
        style={styles.searchInput}
        autoCorrect={false}
        autoCapitalize="none"
      />
      {filteredAvailableSongs.length === 0 ? (
        <Text style={styles.emptyText}>
          {libraryQuery.trim()
            ? 'No matching songs in your library.'
            : 'All library songs are already added.'}
        </Text>
      ) : (
        <View style={styles.group}>
          {filteredAvailableSongs.map((song) => (
            <View
              style={[styles.libraryCard, cardShadow(theme)]}
              key={song.id}
            >
              <View style={styles.libraryInfo}>
                <Text style={styles.songTitle} numberOfLines={1}>
                  {song.title}
                </Text>
                <Text style={styles.songSub} numberOfLines={1}>
                  {song.fileName}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => addSongToSetlist(setlist.id, song.id)}
                accessibilityRole="button"
                accessibilityLabel={`Add ${song.title} to setlist`}
                activeOpacity={0.85}
              >
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function createStyles(theme: ThemeTokens) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      padding: 20,
      paddingBottom: 40,
      gap: 14,
    },
    centered: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: theme.background,
      padding: 24,
    },
    headerCard: {
      backgroundColor: theme.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      padding: 18,
      gap: 10,
    },
    heading: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.textPrimary,
      letterSpacing: -0.3,
    },
    lede: {
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '500',
      color: theme.textSecondary,
    },
    renameButton: {
      alignSelf: 'flex-start',
      minHeight: 40,
      paddingHorizontal: 14,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    renameButtonText: {
      color: theme.accent,
      fontWeight: '800',
      fontSize: 14,
    },
    sectionTitle: {
      marginTop: 4,
      fontSize: 12,
      fontWeight: '800',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.7,
    },
    searchInput: {
      borderWidth: 1,
      borderColor: theme.inputBorder,
      borderRadius: 12,
      minHeight: touchMin,
      paddingHorizontal: 14,
      color: theme.textPrimary,
      fontSize: 15,
      fontWeight: '600',
      backgroundColor: theme.inputBg,
    },
    emptyText: {
      color: theme.textSecondary,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    group: {
      gap: 10,
    },
    card: {
      borderRadius: 12,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      overflow: 'hidden',
    },
    songMain: {
      paddingHorizontal: 14,
      paddingVertical: 12,
      minHeight: touchMin,
      justifyContent: 'center',
    },
    songMainPressed: {
      backgroundColor: theme.surface2,
    },
    songRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    positionChip: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: theme.surface2,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    positionChipText: {
      color: theme.accent,
      fontSize: 13,
      fontWeight: '800',
    },
    songText: {
      flex: 1,
      minWidth: 0,
    },
    songTitle: {
      color: theme.textPrimary,
      fontWeight: '800',
      fontSize: 16,
    },
    songSub: {
      marginTop: 4,
      color: theme.textMuted,
      fontSize: 13,
      fontWeight: '600',
    },
    chevron: {
      color: theme.textMuted,
      fontSize: 22,
      fontWeight: '300',
    },
    rowActions: {
      flexDirection: 'row',
      alignItems: 'stretch',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.separator,
    },
    smallButton: {
      flex: 1,
      minHeight: touchMin - 4,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surface2,
      borderRightWidth: StyleSheet.hairlineWidth,
      borderRightColor: theme.separator,
    },
    smallButtonDisabled: {
      opacity: 0.4,
    },
    smallButtonText: {
      color: theme.textPrimary,
      fontWeight: '800',
      fontSize: 13,
      letterSpacing: 0.3,
    },
    smallButtonTextDisabled: {
      color: theme.textMuted,
    },
    libraryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      paddingLeft: 14,
      paddingRight: 10,
      minHeight: touchMin + 8,
      gap: 12,
    },
    libraryInfo: {
      flex: 1,
      minWidth: 0,
      paddingVertical: 10,
    },
    addButton: {
      minHeight: 40,
      minWidth: 64,
      paddingHorizontal: 14,
      borderRadius: 10,
      backgroundColor: theme.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addButtonText: {
      color: theme.onAccent,
      fontWeight: '800',
      fontSize: 14,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    modalCard: {
      width: '100%',
      maxWidth: 420,
      backgroundColor: theme.card,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      padding: 18,
      gap: 14,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    modalActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
    },
    modalSecondary: {
      minHeight: 44,
      paddingHorizontal: 16,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.cardBorder,
      backgroundColor: theme.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalSecondaryText: {
      color: theme.textPrimary,
      fontWeight: '800',
      fontSize: 14,
    },
    modalPrimary: {
      minHeight: 44,
      paddingHorizontal: 18,
      borderRadius: 10,
      backgroundColor: theme.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalPrimaryDisabled: {
      opacity: 0.4,
    },
    modalPrimaryText: {
      color: theme.onAccent,
      fontWeight: '800',
      fontSize: 14,
    },
  });
}
