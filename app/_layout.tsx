import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthProvider } from './contexts/AuthContext';
import AuthGate from './contexts/AuthGate';
import { SocketProvider } from './contexts/SocketContext';
import { ThemeProvider, useThemeContext } from './contexts/ThemeContext';

function AppScaffold() {
  const { theme, isDark } = useThemeContext();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <AuthProvider>
        <SocketProvider>
          <AuthGate>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="auth" />
              <Stack.Screen name="main" />
              <Stack.Screen name="onboarding" />
            </Stack>
          </AuthGate>
        </SocketProvider>
      </AuthProvider>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppScaffold />
    </ThemeProvider>
  );
}
