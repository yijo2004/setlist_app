import * as FileSystem from 'expo-file-system/legacy';
import { PDFDocument } from 'pdf-lib';

import type { Song } from '../types';

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = globalThis.atob(base64);
  const len = binary.length;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return globalThis.btoa(binary);
}

function ensureFileUri(path: string): string {
  return path.startsWith('file://') ? path : `file://${path}`;
}

async function readUriAsBytes(uri: string): Promise<Uint8Array> {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return base64ToUint8Array(base64);
}

/**
 * Merges each song PDF in order into one PDF and writes it under the app cache directory.
 * Returns a `file://` URI suitable for WebView on iOS.
 */
export async function mergeSongsToPdfFile(songs: Song[]): Promise<string> {
  if (songs.length === 0) {
    throw new Error('No PDFs to merge.');
  }

  const merged = await PDFDocument.create();

  for (const song of songs) {
    const bytes = await readUriAsBytes(song.localUri);
    const part = await PDFDocument.load(bytes, {
      ignoreEncryption: true,
      updateMetadata: false,
    });
    const indices = part.getPageIndices();
    const copiedPages = await merged.copyPages(part, indices);
    copiedPages.forEach((page) => merged.addPage(page));
  }

  const mergedBytes = await merged.save();
  const cacheDir = FileSystem.cacheDirectory;
  if (!cacheDir) {
    throw new Error('Cache directory is not available.');
  }

  const outPath = `${cacheDir}setlist-merged-${Date.now()}.pdf`;
  await FileSystem.writeAsStringAsync(outPath, uint8ArrayToBase64(mergedBytes), {
    encoding: FileSystem.EncodingType.Base64,
  });

  return ensureFileUri(outPath);
}
