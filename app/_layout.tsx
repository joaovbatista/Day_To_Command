import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerTransparent: true,   // 👈 remove a barra preta
          headerTitle: '',           // 👈 remove o texto
          headerShadowVisible: false, // 👈 tira a linha inferior
          }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="register" />
        <Stack.Screen name="mainScreen" options={{ headerShown: false }} />
        <Stack.Screen name="joinEvent" />
        <Stack.Screen name="myEvents" />
        <Stack.Screen name="createEvent" />

      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
