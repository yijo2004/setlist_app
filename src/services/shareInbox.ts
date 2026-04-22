import Constants from 'expo-constants';
import { useShareIntent, type ShareIntentFile } from 'expo-share-intent';
import { Platform } from 'react-native';

import type { ImportSourceFile } from './importSong';

type ExpoConstantsLike = {
  appOwnership?: string | null;
  executionEnvironment?: string | null;
};

export function isExpoGoRuntime(constants: ExpoConstantsLike): boolean {
  return (
    constants.appOwnership === 'expo' ||
    constants.executionEnvironment === 'storeClient'
  );
}

export function shouldDisableShareInbox(
  platform: string,
  constants: ExpoConstantsLike
): boolean {
  return platform !== 'ios' || isExpoGoRuntime(constants);
}

export function mapSharedFilesToImportSources(
  files: ShareIntentFile[] | null | undefined
): ImportSourceFile[] {
  if (!files || files.length === 0) {
    return [];
  }
  return files
    .filter((file) => Boolean(file.path))
    .map((file) => ({
      uri: file.path,
      fileName: file.fileName,
      mimeType: file.mimeType,
    }));
}

export function useShareInbox() {
  const disabled = shouldDisableShareInbox(Platform.OS, {
    appOwnership: Constants.appOwnership,
    executionEnvironment: Constants.executionEnvironment ?? null,
  });

  const { isReady, hasShareIntent, shareIntent, resetShareIntent, error } =
    useShareIntent({
      disabled,
      resetOnBackground: false,
    });

  const sharedFiles = mapSharedFilesToImportSources(shareIntent.files);

  const consumeSharedFiles = () => {
    if (disabled || !isReady || !hasShareIntent || sharedFiles.length === 0) {
      return [];
    }
    resetShareIntent();
    return sharedFiles;
  };

  return {
    available: !disabled,
    ready: isReady,
    hasShareIntent: hasShareIntent && sharedFiles.length > 0,
    sharedFiles,
    consumeSharedFiles,
    error,
  };
}
