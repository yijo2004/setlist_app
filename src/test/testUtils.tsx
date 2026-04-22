import { render, type RenderOptions } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useSetlistStore } from '../store/useStore';
import { ThemeProvider } from '../theme/ThemeContext';

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <SafeAreaProvider>
        <ThemeProvider>{children}</ThemeProvider>
      </SafeAreaProvider>
    ),
    ...options,
  });
}

export function resetStore() {
  useSetlistStore.setState({ songs: [], setlists: [] });
}
