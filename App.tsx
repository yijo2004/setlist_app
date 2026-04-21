import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from './src/navigation/AppNavigator';
import { buildNavigationTheme } from './src/theme/navigationTheme';
import { ThemeProvider, useAppTheme } from './src/theme/ThemeContext';

function ThemedNavigation() {
  const { theme, resolvedMode } = useAppTheme();
  const navTheme = useMemo(
    () => buildNavigationTheme(theme, resolvedMode === 'dark'),
    [theme, resolvedMode]
  );

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={resolvedMode === 'dark' ? 'light' : 'dark'} />
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ThemedNavigation />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
