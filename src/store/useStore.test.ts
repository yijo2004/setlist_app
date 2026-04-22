import { useSetlistStore } from './useStore';

const songA = {
  id: 'song-a',
  title: 'Song A',
  fileName: 'song-a.pdf',
  localUri: 'file://song-a.pdf',
};

const songB = {
  id: 'song-b',
  title: 'Song B',
  fileName: 'song-b.pdf',
  localUri: 'file://song-b.pdf',
};

describe('useSetlistStore', () => {
  beforeEach(() => {
    useSetlistStore.setState({ songs: [], setlists: [] });
  });

  it('adds and deletes songs, removing song references from setlists', () => {
    const store = useSetlistStore.getState();
    store.addSong(songA);
    store.addSong(songB);
    store.addSetlist({ id: 'set-1', name: 'Set 1', songIds: [songA.id, songB.id] });

    expect(useSetlistStore.getState().songs).toHaveLength(2);
    expect(useSetlistStore.getState().setlists[0]?.songIds).toEqual([songA.id, songB.id]);

    useSetlistStore.getState().deleteSong(songA.id);

    expect(useSetlistStore.getState().songs.map((s) => s.id)).toEqual([songB.id]);
    expect(useSetlistStore.getState().setlists[0]?.songIds).toEqual([songB.id]);
  });

  it('duplicates and renames setlists', () => {
    const store = useSetlistStore.getState();
    store.addSetlist({ id: 'set-1', name: 'Main Set', songIds: [songA.id] });
    store.duplicateSetlist('set-1');

    const duplicated = useSetlistStore
      .getState()
      .setlists.find((s) => s.id !== 'set-1');

    expect(duplicated).toBeTruthy();
    expect(duplicated?.name).toBe('Main Set (copy)');
    expect(duplicated?.songIds).toEqual([songA.id]);

    store.renameSetlist('set-1', ' Saturday Headliner ');
    expect(useSetlistStore.getState().setlists[0]?.name).toBe('Saturday Headliner');
  });

  it('reorders songs in a setlist', () => {
    const store = useSetlistStore.getState();
    store.addSetlist({
      id: 'set-1',
      name: 'Set 1',
      songIds: ['song-1', 'song-2', 'song-3'],
    });

    store.reorderSetlistSongs('set-1', 0, 2);

    expect(useSetlistStore.getState().setlists[0]?.songIds).toEqual([
      'song-2',
      'song-3',
      'song-1',
    ]);
  });

  it('clears all songs and setlists', () => {
    const store = useSetlistStore.getState();
    store.addSong(songA);
    store.addSetlist({ id: 'set-1', name: 'Set 1', songIds: [songA.id] });

    expect(useSetlistStore.getState().songs).toHaveLength(1);
    expect(useSetlistStore.getState().setlists).toHaveLength(1);

    store.clearAll();

    expect(useSetlistStore.getState().songs).toEqual([]);
    expect(useSetlistStore.getState().setlists).toEqual([]);
  });

  it('supports delete and remake with same setlist name', () => {
    const store = useSetlistStore.getState();
    store.addSetlist({ id: 'set-1', name: 'Weekend', songIds: [] });
    store.deleteSetlist('set-1');
    store.addSetlist({ id: 'set-2', name: 'Weekend', songIds: [] });

    expect(useSetlistStore.getState().setlists).toHaveLength(1);
    expect(useSetlistStore.getState().setlists[0]?.id).toBe('set-2');
    expect(useSetlistStore.getState().setlists[0]?.name).toBe('Weekend');
  });

  it('removes deleted song from multiple setlists', () => {
    const store = useSetlistStore.getState();
    store.addSong(songA);
    store.addSong(songB);
    store.addSetlist({ id: 'set-1', name: 'A', songIds: [songA.id, songB.id] });
    store.addSetlist({ id: 'set-2', name: 'B', songIds: [songA.id] });

    store.deleteSong(songA.id);

    const set1 = useSetlistStore.getState().setlists.find((s) => s.id === 'set-1');
    const set2 = useSetlistStore.getState().setlists.find((s) => s.id === 'set-2');
    expect(set1?.songIds).toEqual([songB.id]);
    expect(set2?.songIds).toEqual([]);
  });

  it('ignores invalid reorder boundaries and no-op moves', () => {
    const store = useSetlistStore.getState();
    store.addSetlist({
      id: 'set-1',
      name: 'Set 1',
      songIds: ['song-1', 'song-2', 'song-3'],
    });

    store.reorderSetlistSongs('set-1', -1, 1);
    store.reorderSetlistSongs('set-1', 1, 99);
    store.reorderSetlistSongs('set-1', 1, 1);

    expect(useSetlistStore.getState().setlists[0]?.songIds).toEqual([
      'song-1',
      'song-2',
      'song-3',
    ]);
  });

  it('supports duplicate chains and independent rename collisions', () => {
    const store = useSetlistStore.getState();
    store.addSetlist({ id: 'set-1', name: 'Main Set', songIds: [songA.id] });
    store.duplicateSetlist('set-1');
    const copyOne = useSetlistStore
      .getState()
      .setlists.find((s) => s.id !== 'set-1');

    expect(copyOne).toBeTruthy();
    if (!copyOne) {
      throw new Error('copyOne should exist');
    }

    store.duplicateSetlist(copyOne.id);
    const all = useSetlistStore.getState().setlists;
    expect(all).toHaveLength(3);

    store.renameSetlist('set-1', 'Shared Name');
    store.renameSetlist(copyOne.id, 'Shared Name');
    expect(useSetlistStore.getState().setlists[0]?.name).toBe('Shared Name');
    expect(useSetlistStore.getState().setlists[1]?.name).toBe('Shared Name');
  });

  it('does not rename setlist when name is whitespace', () => {
    const store = useSetlistStore.getState();
    store.addSetlist({ id: 'set-1', name: 'Original', songIds: [] });
    store.renameSetlist('set-1', '   ');
    expect(useSetlistStore.getState().setlists[0]?.name).toBe('Original');
  });

  it('clearAll is safe when store is already empty', () => {
    const store = useSetlistStore.getState();
    store.clearAll();
    expect(useSetlistStore.getState().songs).toEqual([]);
    expect(useSetlistStore.getState().setlists).toEqual([]);
  });
});
