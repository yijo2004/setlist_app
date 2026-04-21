import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import { LibraryScreen } from '../screens/LibraryScreen';
import { PDFViewerScreen } from '../screens/PDFViewerScreen';
import { SetlistDetailScreen } from '../screens/SetlistDetailScreen';
import { SetlistsScreen } from '../screens/SetlistsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useAppTheme } from '../theme/ThemeContext';
import { touchMin } from '../theme/tokens';
import type {
  LibraryStackParamList,
  RootTabParamList,
  SettingsStackParamList,
  SetlistsStackParamList,
} from '../types';

const Tabs = createBottomTabNavigator<RootTabParamList>();
const LibraryStack = createNativeStackNavigator<LibraryStackParamList>();
const SetlistsStack = createNativeStackNavigator<SetlistsStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

function LibraryStackNavigator() {
  const { theme } = useAppTheme();

  return (
    <LibraryStack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: theme.card },
        headerShadowVisible: false,
        headerTitleStyle: {
          color: theme.textPrimary,
          fontWeight: '700',
          fontSize: 20,
        },
        headerTintColor: theme.accent,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <LibraryStack.Screen
        name="Library"
        component={LibraryScreen}
        options={{ headerShown: false, title: 'Library' }}
      />
      <LibraryStack.Screen
        name="PDFViewer"
        component={PDFViewerScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
    </LibraryStack.Navigator>
  );
}

function SetlistsStackNavigator() {
  const { theme } = useAppTheme();

  return (
    <SetlistsStack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: theme.card },
        headerShadowVisible: false,
        headerTitleStyle: {
          color: theme.textPrimary,
          fontWeight: '700',
          fontSize: 20,
        },
        headerTintColor: theme.accent,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <SetlistsStack.Screen
        name="Setlists"
        component={SetlistsScreen}
        options={{ headerShown: false }}
      />
      <SetlistsStack.Screen
        name="SetlistDetail"
        component={SetlistDetailScreen}
        options={{ title: 'Edit setlist' }}
      />
      <SetlistsStack.Screen
        name="PDFViewer"
        component={PDFViewerScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
    </SetlistsStack.Navigator>
  );
}

function SettingsStackNavigator() {
  return (
    <SettingsStack.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStack.Screen name="Settings" component={SettingsScreen} />
    </SettingsStack.Navigator>
  );
}

function TabIcon({ glyph, color, focused }: { glyph: string; color: string; focused: boolean }) {
  return (
    <View style={styles.tabIconWrap}>
      <Text
        style={[
          styles.tabIconText,
          { color, opacity: focused ? 1 : 0.85 },
        ]}
      >
        {glyph}
      </Text>
    </View>
  );
}

export function AppNavigator() {
  const { theme } = useAppTheme();

  return (
    <Tabs.Navigator
      detachInactiveScreens={false}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.cardBorder,
          minHeight: touchMin + 12,
          paddingTop: 6,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontWeight: '700',
          fontSize: 11,
          letterSpacing: 0.4,
          marginBottom: 2,
        },
        tabBarItemStyle: {
          paddingTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="LibraryTab"
        component={LibraryStackNavigator}
        options={{
          title: 'Library',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon glyph="♪" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="SetlistsTab"
        component={SetlistsStackNavigator}
        options={{
          title: 'Setlists',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon glyph="♫" color={color} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon glyph="⚙" color={color} focused={focused} />
          ),
        }}
      />
    </Tabs.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 22,
  },
  tabIconText: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 22,
  },
});
