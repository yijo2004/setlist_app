import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { useSetlistStore } from '../store/useStore';
import { SetlistsScreen } from './SetlistsScreen';

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: () => {},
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

jest.mock('../utils/mergeSetlistPdfs', () => ({
  mergeSongsToPdfFile: jest.fn(async () => 'file://merged.pdf'),
}));

function renderScreen(navigate = jest.fn()) {
  return render(<SetlistsScreen navigation={{ navigate } as any} route={{} as any} />);
}

describe('SetlistsScreen', () => {
  beforeEach(() => {
    useSetlistStore.setState({ songs: [], setlists: [] });
  });

  it('creates a setlist and navigates immediately to detail', async () => {
    const navigate = jest.fn();
    const screen = renderScreen(navigate);

    fireEvent.press(screen.getByLabelText('Create setlist'));

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('SetlistDetail', expect.any(Object));
    });
    expect(useSetlistStore.getState().setlists[0]?.name).toBe('New Setlist');
  });

  it('filters setlists by setlist name search', () => {
    useSetlistStore.setState({
      songs: [],
      setlists: [
        { id: 'set-1', name: 'Morning Service', songIds: [] },
        { id: 'set-2', name: 'Youth Night', songIds: [] },
      ],
    });
    const screen = renderScreen();

    fireEvent.changeText(screen.getByPlaceholderText('Search setlists or songs'), 'youth');
    expect(screen.getByText('Youth Night')).toBeTruthy();
    expect(screen.queryByText('Morning Service')).toBeNull();
  });

  it('opens merged PDF for populated setlist', async () => {
    const navigate = jest.fn();
    useSetlistStore.setState({
      songs: [
        {
          id: 'song-1',
          title: 'Song 1',
          fileName: 'song1.pdf',
          localUri: 'file://song1.pdf',
        },
      ],
      setlists: [{ id: 'set-1', name: 'Main Set', songIds: ['song-1'] }],
    });
    const screen = renderScreen(navigate);

    fireEvent.press(screen.getByText('Main Set'));

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith('PDFViewer', {
        localUri: 'file://merged.pdf',
        title: 'Main Set · Combined',
      });
    });
  });

  it('shows alert when trying to open empty setlist', () => {
    const alertSpy = jest.spyOn(Alert, 'alert');
    useSetlistStore.setState({
      songs: [],
      setlists: [{ id: 'set-1', name: 'Empty Set', songIds: [] }],
    });
    const screen = renderScreen();

    fireEvent.press(screen.getByText('Empty Set'));
    expect(alertSpy).toHaveBeenCalled();
  });
});
