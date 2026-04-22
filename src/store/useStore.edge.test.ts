import { useSetlistStore } from './useStore';

describe('useSetlistStore edge matrix', () => {
  beforeEach(() => {
    useSetlistStore.setState({ songs: [], setlists: [] });
  });

  it('handles long and special-character setlist names', () => {
    const longName = `Set ${'x'.repeat(180)} !@#$%^&*()_+`;
    useSetlistStore.getState().addSetlist({
      id: 'edge-1',
      name: longName,
      songIds: [],
    });

    expect(useSetlistStore.getState().setlists[0]?.name).toBe(longName);
  });

  it('supports rapid create/delete/remake cycles', () => {
    const store = useSetlistStore.getState();
    for (let i = 0; i < 40; i += 1) {
      store.addSetlist({ id: `set-${i}`, name: 'LoopSet', songIds: [] });
      if (i % 2 === 0) {
        store.deleteSetlist(`set-${i}`);
      }
    }

    const remaining = useSetlistStore.getState().setlists;
    expect(remaining.length).toBeGreaterThan(0);
    expect(remaining.every((s) => s.name === 'LoopSet')).toBe(true);
  });

  it('keeps setlist deterministic when references point to missing songs', () => {
    useSetlistStore.setState({
      songs: [],
      setlists: [{ id: 'set-1', name: 'Main', songIds: ['missing-song'] }],
    });
    useSetlistStore.getState().deleteSong('missing-song');
    expect(useSetlistStore.getState().setlists[0]?.songIds).toEqual([]);
  });
});
