jest.mock('expo-share-intent', () => ({
  __esModule: true,
  useShareIntent: () => ({
    isReady: false,
    hasShareIntent: false,
    shareIntent: { files: null },
    resetShareIntent: jest.fn(),
    error: null,
  }),
}));

import {
  isExpoGoRuntime,
  mapSharedFilesToImportSources,
  shouldDisableShareInbox,
} from './shareInbox';

describe('shareInbox helpers', () => {
  it('detects Expo Go runtime', () => {
    expect(
      isExpoGoRuntime({ appOwnership: 'expo', executionEnvironment: null })
    ).toBe(true);
    expect(
      isExpoGoRuntime({
        appOwnership: null,
        executionEnvironment: 'storeClient',
      })
    ).toBe(true);
    expect(
      isExpoGoRuntime({
        appOwnership: 'standalone',
        executionEnvironment: 'standalone',
      })
    ).toBe(false);
  });

  it('disables share inbox outside ios or in Expo Go', () => {
    expect(
      shouldDisableShareInbox('android', {
        appOwnership: 'standalone',
        executionEnvironment: 'standalone',
      })
    ).toBe(true);

    expect(
      shouldDisableShareInbox('ios', {
        appOwnership: 'expo',
        executionEnvironment: null,
      })
    ).toBe(true);

    expect(
      shouldDisableShareInbox('ios', {
        appOwnership: 'standalone',
        executionEnvironment: 'standalone',
      })
    ).toBe(false);
  });

  it('maps native shared files into import sources', () => {
    const mapped = mapSharedFilesToImportSources([
      {
        fileName: 'chart.pdf',
        mimeType: 'application/pdf',
        path: 'file://tmp/chart.pdf',
        size: 10,
        width: null,
        height: null,
        duration: null,
      },
    ]);
    expect(mapped).toEqual([
      {
        uri: 'file://tmp/chart.pdf',
        fileName: 'chart.pdf',
        mimeType: 'application/pdf',
      },
    ]);
  });

  it('returns empty mapping for null/empty payloads', () => {
    expect(mapSharedFilesToImportSources(null)).toEqual([]);
    expect(mapSharedFilesToImportSources([])).toEqual([]);
  });

  it('filters out shared file items with missing path', () => {
    const mapped = mapSharedFilesToImportSources([
      {
        fileName: 'broken.pdf',
        mimeType: 'application/pdf',
        path: '',
        size: 1,
        width: null,
        height: null,
        duration: null,
      },
      {
        fileName: 'valid.pdf',
        mimeType: 'application/pdf',
        path: 'file://tmp/valid.pdf',
        size: 10,
        width: null,
        height: null,
        duration: null,
      },
    ]);

    expect(mapped).toEqual([
      {
        uri: 'file://tmp/valid.pdf',
        fileName: 'valid.pdf',
        mimeType: 'application/pdf',
      },
    ]);
  });
});
