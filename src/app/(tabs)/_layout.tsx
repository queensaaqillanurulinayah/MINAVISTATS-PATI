import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import type { ColorValue } from 'react-native';

import type { IconName } from '@/constants/pati';
import { COLORS } from '@/constants/theme';

function icon(on: IconName, off: IconName) {
  function TabIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return <Ionicons name={focused ? on : off} size={size} color={color as string} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerTitleStyle: { fontWeight: '800' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'MinaVista', tabBarLabel: 'Beranda', tabBarIcon: icon('home', 'home-outline') }}
      />
      <Tabs.Screen
        name="peta"
        options={{ title: 'Peta Tambak Pati', tabBarLabel: 'Peta', tabBarIcon: icon('map', 'map-outline') }}
      />
      <Tabs.Screen
        name="data"
        options={{ title: 'Data Tambak', tabBarLabel: 'Data Tambak', tabBarIcon: icon('list', 'list-outline') }}
      />
      <Tabs.Screen
        name="tambah"
        options={{
          title: 'Tambah Data',
          tabBarLabel: 'Tambah Data',
          tabBarIcon: icon('add-circle', 'add-circle-outline'),
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{ title: 'Profil', tabBarLabel: 'Profil', tabBarIcon: icon('person', 'person-outline') }}
      />
    </Tabs>
  );
}
