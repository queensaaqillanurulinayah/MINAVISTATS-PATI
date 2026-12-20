import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '@/constants/theme';

// Ditampilkan bila file .env belum diisi.
export default function SetupNotice() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.icon}>
          <Ionicons name="construct" size={36} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Firebase belum dikonfigurasi</Text>
        <Text style={styles.body}>
          Salin <Text style={styles.code}>.env.example</Text> menjadi{' '}
          <Text style={styles.code}>.env</Text>, isi dengan konfigurasi Firebase Anda, lalu jalankan
          ulang Metro dengan <Text style={styles.code}>npx expo start -c</Text>.
        </Text>
        <Text style={styles.body}>Variabel yang wajib diisi:</Text>
        <Text style={styles.code}>EXPO_PUBLIC_FIREBASE_API_KEY</Text>
        <Text style={styles.code}>EXPO_PUBLIC_FIREBASE_DATABASE_URL</Text>
        <Text style={styles.code}>EXPO_PUBLIC_FIREBASE_PROJECT_ID</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 24, gap: 12, alignItems: 'flex-start' },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  body: { fontSize: 15, lineHeight: 22, color: COLORS.muted },
  code: { fontFamily: 'monospace', fontSize: 13, color: COLORS.text },
});
