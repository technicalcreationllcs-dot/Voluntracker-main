import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import HistoryScreen from '../screens/HistoryScreen';
import TranscriptScreen from '../screens/TranscriptScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabNavigator() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.tabBar, borderTopColor: colors.border, borderTopWidth: 1, paddingBottom: 4, height: 60 },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => {
          const icons: Record<string, [string, string]> = {
            Home:       ['home',          'home-outline'],
            History:    ['list',          'list-outline'],
            Transcript: ['document-text', 'document-text-outline'],
            Settings:   ['settings',      'settings-outline'],
          };
          const [active, inactive] = icons[route.name] ?? ['help', 'help-outline'];
          return <Ionicons name={(focused ? active : inactive) as any} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home"       component={DashboardScreen} />
      <Tab.Screen name="History"    component={HistoryScreen} />
      <Tab.Screen name="Transcript" component={TranscriptScreen} />
      <Tab.Screen name="Settings"   component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { dark, colors } = useTheme();
  const { user, loading } = useAuth();

  const navTheme = {
    ...(dark ? DarkTheme : DefaultTheme),
    colors: {
      ...(dark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card:       colors.card,
      border:     colors.border,
      text:       colors.text,
      primary:    colors.accent,
    },
  };

  // ── Security: block ALL protected screens until auth state is known ──────
  // Prevents a session-restore race where a logged-in user briefly sees the
  // Login screen, or — more dangerously — an unauthenticated request briefly
  // reaches a protected screen before Firebase resolves the token.
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // ── Authenticated — render protected tabs ──
          <Stack.Screen name="Main" component={TabNavigator} />
        ) : (
          // ── Unauthenticated — login wall only, no other routes reachable ──
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
