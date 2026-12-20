import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';

import SetupNotice from '@/components/SetupNotice';
import { COLORS } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { PondsProvider } from '@/context/PondsContext';
import { isFirebaseConfigured } from '@/firebaseConfig';

function Gate() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <View
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <PondsProvider uid={user?.uid ?? null}>
      <Stack
        screenOptions={{
          headerTintColor: COLORS.primaryDark,
          headerTitleStyle: { fontWeight: '800' },
          contentStyle: { backgroundColor: COLORS.background },
        }}
      >
        {/* Halaman yang hanya bisa dibuka setelah login */}
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="detail/[id]" options={{ title: 'Detail Tambak' }} />
          <Stack.Screen name="edit/[id]" options={{ title: 'Edit Data Tambak' }} />
        </Stack.Protected>

        {/* Halaman login hanya untuk pengguna yang belum masuk */}
        <Stack.Protected guard={!user}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </PondsProvider>
  );
}

export default function RootLayout() {
  if (!isFirebaseConfigured) {
    return (
      <>
        <StatusBar style="dark" />
        <SetupNotice />
      </>
    );
  }

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Gate />
    </AuthProvider>
  );
}
