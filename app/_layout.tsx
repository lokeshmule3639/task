import { useEffect, useState } from 'react';

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AuthProvider } from '../providers/AuthProvider';
import { registerForPushNotificationsAsync, setupNotificationHandler } from '../services/notifications';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [hasAskedPermission, setHasAskedPermission] = useState(false);

  useEffect(() => {
    setupNotificationHandler();
    const askPermission = async () => {
      try {
        await registerForPushNotificationsAsync();
      } catch (error) {
        console.warn('Push notification setup failed', error);
      } finally {
        setHasAskedPermission(true);
      }
    };

    askPermission();
  }, []);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider hasAskedPermission={hasAskedPermission}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="dashboard" />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'System Info' }} />
        </Stack>
        <StatusBar style="auto" />
      </AuthProvider>
    </ThemeProvider>
  );
}
