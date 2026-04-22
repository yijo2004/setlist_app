import type { Song } from '../types';
import * as FileSystem from 'expo-file-system/legacy';

export type ImportSourceFile = {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
};

export type ImportResult =
  | { status: 'imported'; song: Song }
  | { status: 'duplicate'; song: Song }
  | { status: 'invalid' };

export type ImportSummary = {
  imported: number;
  duplicates: number;
  invalid: number;
  songs: Song[];
};

const LIBRARY_IMPORTS_DIR = 'library-imports';

export function normalizeDocumentUri(uri: string): string {
  if (
    uri.startsWith('file://') ||
    uri.startsWith('content://') ||
    uri.startsWith('ph://') ||
    uri.startsWith('assets-library://') ||
    uri.startsWith('http://') ||
    uri.startsWith('https://')
  ) {
    return uri;
  }
  return `file://${uri}`;
}

export function isPdfLike(input: ImportSourceFile): boolean {
  const fromMime = (input.mimeType ?? '').toLowerCase() === 'application/pdf';
  const fromFile = (input.fileName ?? '').toLowerCase().endsWith('.pdf');
  const uriPath = input.uri.split('?')[0]?.toLowerCase() ?? '';
  const fromUri = uriPath.endsWith('.pdf');
  return fromMime || fromFile || fromUri;
}

export function titleFromFileName(fileName: string): string {
  const withoutExt = fileName.trim().replace(/\.pdf$/i, '').trim();
  return withoutExt || 'Untitled';
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[^\w.\- ]+/g, '_');
}

async function ensureLibraryImportsDir(): Promise<string> {
  const documentDir = FileSystem.documentDirectory;
  if (!documentDir) {
    throw new Error('Document directory unavailable');
  }
  const dirUri = `${documentDir}${LIBRARY_IMPORTS_DIR}/`;
  const info = await FileSystem.getInfoAsync(dirUri);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dirUri, { intermediates: true });
  }
  return dirUri;
}

export async function copyImportSourceToLibrary(
  input: ImportSourceFile
): Promise<ImportSourceFile> {
  if (!input.uri || !isPdfLike(input)) {
    return input;
  }

  const sourceUri = normalizeDocumentUri(input.uri);
  if (sourceUri.startsWith('http://') || sourceUri.startsWith('https://')) {
    return input;
  }

  const originalName = (input.fileName ?? '').trim() || `chart-${Date.now()}.pdf`;
  const targetDir = await ensureLibraryImportsDir();
  const targetName = `${Date.now()}-${sanitizeFileName(originalName)}`;
  const targetUri = `${targetDir}${targetName}`;

  if (normalizeDocumentUri(targetUri) === sourceUri) {
    return { ...input, uri: sourceUri, fileName: originalName };
  }

  await FileSystem.copyAsync({
    from: sourceUri,
    to: targetUri,
  });

  return {
    ...input,
    uri: normalizeDocumentUri(targetUri),
    fileName: originalName,
  };
}

export function findSongDuplicate(
  songs: Song[],
  normalizedUri: string,
  fileName: string
): Song | undefined {
  const uriKey = normalizeKey(normalizedUri);
  const fileKey = normalizeKey(fileName);
  return songs.find(
    (song) =>
      normalizeKey(song.localUri) === uriKey ||
      normalizeKey(song.fileName) === fileKey
  );
}

export function createSongFromSource(input: ImportSourceFile): Song | null {
  if (!input.uri || !isPdfLike(input)) {
    return null;
  }
  const resolvedFileName = (input.fileName ?? '').trim() || 'document.pdf';
  const normalizedUri = normalizeDocumentUri(input.uri);
  return {
    id: createId(),
    title: titleFromFileName(resolvedFileName),
    fileName: resolvedFileName,
    localUri: normalizedUri,
  };
}

export function importSongFromSource(
  songs: Song[],
  input: ImportSourceFile
): ImportResult {
  const created = createSongFromSource(input);
  if (!created) {
    return { status: 'invalid' };
  }
  const duplicate = findSongDuplicate(songs, created.localUri, created.fileName);
  if (duplicate) {
    return { status: 'duplicate', song: duplicate };
  }
  return { status: 'imported', song: created };
}

export function importSongsFromSources(
  existingSongs: Song[],
  files: ImportSourceFile[]
): ImportSummary {
  const nextSongs = [...existingSongs];
  const importedSongs: Song[] = [];
  let duplicates = 0;
  let invalid = 0;

  for (const file of files) {
    const result = importSongFromSource(nextSongs, file);
    if (result.status === 'imported') {
      nextSongs.unshift(result.song);
      importedSongs.push(result.song);
      continue;
    }
    if (result.status === 'duplicate') {
      duplicates += 1;
      continue;
    }
    invalid += 1;
  }

  return {
    imported: importedSongs.length,
    duplicates,
    invalid,
    songs: importedSongs,
  };
}
