import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Setlist, Song } from '../types';

type SetlistState = {
  songs: Song[];
  setlists: Setlist[];
  addSong: (song: Song) => void;
  deleteSong: (songId: string) => void;
  addSetlist: (setlist: Setlist) => void;
  deleteSetlist: (setlistId: string) => void;
  renameSetlist: (setlistId: string, name: string) => void;
  duplicateSetlist: (setlistId: string) => void;
  addSongToSetlist: (setlistId: string, songId: string) => void;
  removeSongFromSetlist: (setlistId: string, songId: string) => void;
  reorderSetlistSongs: (
    setlistId: string,
    fromIndex: number,
    toIndex: number
  ) => void;
  clearAll: () => void;
};

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const useSetlistStore = create<SetlistState>()(
  persist(
    (set, get) => ({
      songs: [],
      setlists: [],
      addSong: (song) =>
        set((state) => ({
          songs: [song, ...state.songs],
        })),
      deleteSong: (songId) =>
        set((state) => ({
          songs: state.songs.filter((song) => song.id !== songId),
          setlists: state.setlists.map((setlist) => ({
            ...setlist,
            songIds: setlist.songIds.filter((id) => id !== songId),
          })),
        })),
      addSetlist: (setlist) =>
        set((state) => ({
          setlists: [setlist, ...state.setlists],
        })),
      deleteSetlist: (setlistId) =>
        set((state) => ({
          setlists: state.setlists.filter((setlist) => setlist.id !== setlistId),
        })),
      renameSetlist: (setlistId, name) => {
        const trimmed = name.trim();
        if (!trimmed) {
          return;
        }
        set((state) => ({
          setlists: state.setlists.map((setlist) =>
            setlist.id === setlistId ? { ...setlist, name: trimmed } : setlist
          ),
        }));
      },
      duplicateSetlist: (setlistId) => {
        const original = get().setlists.find((s) => s.id === setlistId);
        if (!original) {
          return;
        }
        const copy: Setlist = {
          id: newId(),
          name: `${original.name} (copy)`,
          songIds: [...original.songIds],
        };
        set((state) => {
          const idx = state.setlists.findIndex((s) => s.id === setlistId);
          const next = [...state.setlists];
          next.splice(idx + 1, 0, copy);
          return { setlists: next };
        });
      },
      addSongToSetlist: (setlistId, songId) =>
        set((state) => ({
          setlists: state.setlists.map((setlist) => {
            if (setlist.id !== setlistId) {
              return setlist;
            }

            if (setlist.songIds.includes(songId)) {
              return setlist;
            }

            return {
              ...setlist,
              songIds: [...setlist.songIds, songId],
            };
          }),
        })),
      removeSongFromSetlist: (setlistId, songId) =>
        set((state) => ({
          setlists: state.setlists.map((setlist) =>
            setlist.id === setlistId
              ? {
                  ...setlist,
                  songIds: setlist.songIds.filter((id) => id !== songId),
                }
              : setlist
          ),
        })),
      reorderSetlistSongs: (setlistId, fromIndex, toIndex) => {
        const setlist = get().setlists.find((item) => item.id === setlistId);
        if (!setlist) {
          return;
        }

        const listLength = setlist.songIds.length;
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= listLength ||
          toIndex >= listLength ||
          fromIndex === toIndex
        ) {
          return;
        }

        set((state) => ({
          setlists: state.setlists.map((item) => {
            if (item.id !== setlistId) {
              return item;
            }

            const reordered = [...item.songIds];
            const [moved] = reordered.splice(fromIndex, 1);
            reordered.splice(toIndex, 0, moved);

            return {
              ...item,
              songIds: reordered,
            };
          }),
        }));
      },
      clearAll: () =>
        set(() => ({
          songs: [],
          setlists: [],
        })),
    }),
    {
      name: 'setlist-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        songs: state.songs,
        setlists: state.setlists,
      }),
    }
  )
);
