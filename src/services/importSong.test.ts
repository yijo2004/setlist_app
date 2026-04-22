import {
  createSongFromSource,
  importSongFromSource,
  importSongsFromSources,
  isPdfLike,
  normalizeDocumentUri,
  titleFromFileName,
} from './importSong';

const existingSong = {
  id: 'song-1',
  title: 'Amazing Grace',
  fileName: 'amazing-grace.pdf',
  localUri: 'file://charts/amazing-grace.pdf',
};

describe('importSong service', () => {
  it('normalizes plain filesystem paths', () => {
    expect(normalizeDocumentUri('/tmp/chart.pdf')).toBe('file:///tmp/chart.pdf');
    expect(normalizeDocumentUri('content://provider/chart.pdf')).toBe(
      'content://provider/chart.pdf'
    );
  });

  it('detects pdf files from mime, fileName, or uri', () => {
    expect(
      isPdfLike({ uri: 'content://foo/1', fileName: 'set.pdf', mimeType: null })
    ).toBe(true);
    expect(
      isPdfLike({
        uri: 'content://foo/1',
        fileName: 'setlist',
        mimeType: 'application/pdf',
      })
    ).toBe(true);
    expect(
      isPdfLike({ uri: '/tmp/file.pdf', fileName: undefined, mimeType: undefined })
    ).toBe(true);
    expect(
      isPdfLike({ uri: '/tmp/file.txt', fileName: 'file.txt', mimeType: 'text/plain' })
    ).toBe(false);
  });

  it('creates song metadata from source', () => {
    const created = createSongFromSource({
      uri: '/tmp/anthem.pdf',
      fileName: 'anthem.pdf',
      mimeType: 'application/pdf',
    });
    expect(created).toBeTruthy();
    expect(created?.title).toBe('anthem');
    expect(created?.localUri).toBe('file:///tmp/anthem.pdf');
  });

  it('imports valid files and rejects duplicates/invalid files', () => {
    const imported = importSongFromSource([existingSong], {
      uri: '/tmp/new-song.pdf',
      fileName: 'new-song.pdf',
      mimeType: 'application/pdf',
    });
    expect(imported.status).toBe('imported');

    const duplicate = importSongFromSource([existingSong], {
      uri: 'file://charts/amazing-grace.pdf',
      fileName: 'something-else.pdf',
      mimeType: 'application/pdf',
    });
    expect(duplicate.status).toBe('duplicate');

    const invalid = importSongFromSource([existingSong], {
      uri: '/tmp/note.txt',
      fileName: 'note.txt',
      mimeType: 'text/plain',
    });
    expect(invalid.status).toBe('invalid');
  });

  it('returns aggregate summary for multiple files', () => {
    const summary = importSongsFromSources([existingSong], [
      { uri: '/tmp/new-a.pdf', fileName: 'new-a.pdf', mimeType: 'application/pdf' },
      {
        uri: 'file://charts/amazing-grace.pdf',
        fileName: 'amazing-grace-copy.pdf',
        mimeType: 'application/pdf',
      },
      { uri: '/tmp/text.txt', fileName: 'text.txt', mimeType: 'text/plain' },
    ]);
    expect(summary.imported).toBe(1);
    expect(summary.duplicates).toBe(1);
    expect(summary.invalid).toBe(1);
    expect(summary.songs).toHaveLength(1);
  });

  it('builds readable title from file names', () => {
    expect(titleFromFileName('  tune.pdf ')).toBe('tune');
    expect(titleFromFileName('.pdf')).toBe('Untitled');
  });

  it('handles malformed and empty inputs defensively', () => {
    expect(createSongFromSource({ uri: '', fileName: 'x.pdf', mimeType: 'application/pdf' })).toBeNull();
    expect(
      createSongFromSource({
        uri: '/tmp/file',
        fileName: null,
        mimeType: 'application/octet-stream',
      })
    ).toBeNull();
  });

  it('prefers duplicate detection by filename when URI changes', () => {
    const duplicate = importSongFromSource([existingSong], {
      uri: 'file://other-location/another.pdf',
      fileName: 'amazing-grace.pdf',
      mimeType: 'application/pdf',
    });
    expect(duplicate.status).toBe('duplicate');
  });

  it('supports large mixed bulk imports with stable counts', () => {
    const files = [
      ...Array.from({ length: 5 }, (_, i) => ({
        uri: `/tmp/new-${i}.pdf`,
        fileName: `new-${i}.pdf`,
        mimeType: 'application/pdf',
      })),
      ...Array.from({ length: 3 }, () => ({
        uri: 'file://charts/amazing-grace.pdf',
        fileName: 'dup.pdf',
        mimeType: 'application/pdf',
      })),
      ...Array.from({ length: 4 }, (_, i) => ({
        uri: `/tmp/invalid-${i}.txt`,
        fileName: `invalid-${i}.txt`,
        mimeType: 'text/plain',
      })),
    ];

    const summary = importSongsFromSources([existingSong], files);
    expect(summary.imported).toBe(5);
    expect(summary.duplicates).toBe(3);
    expect(summary.invalid).toBe(4);
    expect(summary.songs).toHaveLength(5);
  });
});
