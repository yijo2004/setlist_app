import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { useSetlistStore } from '../store/useStore';
import { ThemeProvider } from '../theme/ThemeContext';
import { SetlistDetailScreen } from './SetlistDetailScreen';

function renderScreen(setlistId: string, navigate = jest.fn(), setOptions = jest.fn()) {
  return render(
    <ThemeProvider>
      <SetlistDetailScreen
        navigation={{ navigate, setOptions } as any}
        route={{ params: { setlistId } } as any}
      />
    </ThemeProvider>
  );
}

describe('SetlistDetailScreen', () => {
  beforeEach(() => {
    useSetlistStore.setState({ songs: [], setlists: [] });
  });

  it('renders not found for missing setlist', () => {
    const screen = renderScreen('missing');
    expect(screen.getByText('Setlist not found.')).toBeTruthy();
  });

  it('adds a library song to setlist from add section', async () => {
    useSetlistStore.setState({
      songs: [
        {
          id: 'song-1',
          title: 'Song One',
          fileName: 'song-one.pdf',
          localUri: 'file://song-one.pdf',
        },
      ],
      setlists: [{ id: 'set-1', name: 'Sunday', songIds: [] }],
    });
    const screen = renderScreen('set-1');

    fireEvent.press(screen.getByLabelText('Add Song One to setlist'));

    await waitFor(() => {
      expect(useSetlistStore.getState().setlists[0]?.songIds).toEqual(['song-1']);
    });
  });

  it('navigates to PDF viewer when tapping in-setlist song', () => {
    const navigate = jest.fn();
    useSetlistStore.setState({
      songs: [
        {
          id: 'song-1',
          title: 'Song One',
          fileName: 'song-one.pdf',
          localUri: 'file://song-one.pdf',
        },
      ],
      setlists: [{ id: 'set-1', name: 'Sunday', songIds: ['song-1'] }],
    });
    const screen = renderScreen('set-1', navigate);

    fireEvent.press(screen.getByLabelText('Open PDF for Song One'));

    expect(navigate).toHaveBeenCalledWith('PDFViewer', {
      localUri: 'file://song-one.pdf',
      title: 'Song One',
    });
  });

  it('renames a setlist through rename modal', async () => {
    useSetlistStore.setState({
      songs: [],
      setlists: [{ id: 'set-1', name: 'Sunday', songIds: [] }],
    });
    const screen = renderScreen('set-1');

    fireEvent.press(screen.getByLabelText('Rename setlist'));
    fireEvent.changeText(screen.getByPlaceholderText('Setlist name'), 'Sunday PM');
    fireEvent.press(screen.getByText('Save'));

    await waitFor(() => {
      expect(useSetlistStore.getState().setlists[0]?.name).toBe('Sunday PM');
    });
  });
});
