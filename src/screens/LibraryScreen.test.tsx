import * as DocumentPicker from 'expo-document-picker';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { useSetlistStore } from '../store/useStore';
import { LibraryScreen } from './LibraryScreen';

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: () => {},
}));
jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file://documents/',
  getInfoAsync: jest.fn(async () => ({ exists: true, isDirectory: false })),
  makeDirectoryAsync: jest.fn(async () => undefined),
  copyAsync: jest.fn(async () => undefined),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('../theme/ThemeContext', () => ({
  useAppTheme: () => ({
    resolvedMode: 'dark',
    theme: {
      background: '#0D0D0D',
      backgroundElevated: '#121212',
      card: '#1E1E1E',
      cardBorder: '#2E2E2E',
      textPrimary: '#E0E0E0',
      textSecondary: '#BDBDBD',
      textMuted: '#9E9E9E',
      accent: '#22D3EE',
      accentPressed: '#06B6D4',
      onAccent: '#0A0A0A',
      surface2: '#262626',
      danger: '#F87171',
      onDanger: '#0A0A0A',
      overlay: 'rgba(0,0,0,0.78)',
      inputBg: '#1A1A1A',
      inputBorder: '#3F3F46',
      separator: '#2E2E2E',
      shadow: '#000000',
    },
  }),
}));

function renderScreen(navigate = jest.fn()) {
  return render(<LibraryScreen navigation={{ navigate } as any} route={{} as any} />);
}

describe('LibraryScreen', () => {
  beforeEach(() => {
    useSetlistStore.setState({ songs: [], setlists: [] });
    jest.clearAllMocks();
  });

  it('imports PDF via picker and adds to store', async () => {
    jest
      .spyOn(DocumentPicker, 'getDocumentAsync')
      .mockResolvedValueOnce({
        canceled: false,
        assets: [
          {
            uri: '/tmp/new.pdf',
            name: 'new.pdf',
            mimeType: 'application/pdf',
          } as any,
        ],
      } as any);

    const screen = renderScreen();
    fireEvent.press(screen.getByLabelText('Import PDF'));

    await waitFor(() => {
      expect(useSetlistStore.getState().songs).toHaveLength(1);
      expect(useSetlistStore.getState().songs[0]?.title).toBe('new');
    });
  });

  it('alerts when importing duplicate PDF', async () => {
    useSetlistStore.setState({
      songs: [
        {
          id: 'song-1',
          title: 'Existing',
          fileName: 'existing.pdf',
          localUri: 'file://charts/existing.pdf',
        },
      ],
      setlists: [],
    });
    jest
      .spyOn(DocumentPicker, 'getDocumentAsync')
      .mockResolvedValueOnce({
        canceled: false,
        assets: [
          {
            uri: 'file://charts/existing.pdf',
            name: 'existing.pdf',
            mimeType: 'application/pdf',
          } as any,
        ],
      } as any);
    const alertSpy = jest.spyOn(Alert, 'alert');

    const screen = renderScreen();
    fireEvent.press(screen.getByLabelText('Import PDF'));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        'Already in library',
        'That PDF is already in your library.'
      );
    });
  });

  it('filters songs by filename in search', () => {
    useSetlistStore.setState({
      songs: [
        {
          id: 'song-1',
          title: 'Amazing Grace',
          fileName: 'grace.pdf',
          localUri: 'file://charts/grace.pdf',
        },
        {
          id: 'song-2',
          title: 'Blessings',
          fileName: 'blessings.pdf',
          localUri: 'file://charts/blessings.pdf',
        },
      ],
      setlists: [],
    });

    const screen = renderScreen();
    fireEvent.changeText(
      screen.getByLabelText('Search songs in library'),
      'grace.pdf'
    );

    expect(screen.getByText('Amazing Grace')).toBeTruthy();
    expect(screen.queryByText('Blessings')).toBeNull();
  });

  it('navigates to PDF viewer when tapping song row', async () => {
    const navigate = jest.fn();
    useSetlistStore.setState({
      songs: [
        {
          id: 'song-1',
          title: 'Amazing Grace',
          fileName: 'grace.pdf',
          localUri: 'file://charts/grace.pdf',
        },
      ],
      setlists: [],
    });
    const screen = renderScreen(navigate);

    fireEvent.press(screen.getByLabelText('Preview Amazing Grace'));
    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('PDFViewer', {
        localUri: 'file://charts/grace.pdf',
        title: 'Amazing Grace',
      });
    });
  });
});
