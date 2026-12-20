import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { usePonds } from '@/context/PondsContext';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { ponds } = usePonds();

  const name = user?.displayName || 'Pengguna';
  const email = user?.email || '-';
  const mine = ponds.filter((p) => p.createdBy && p.createdBy === user?.email).length;

  const confirmLogout = () =>
    Alert.alert('Keluar', 'Anda yakin ingin keluar dari akun ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
          } catch (e) {
            Alert.alert('Gagal keluar', (e as Error).message || 'Coba lagi nanti.');
          }
        },
      },
    ]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{name.trim().charAt(0).toUpperCase()}</Text>
      </View>

      <View style={styles.panel}>
        <View style={styles.row}>
          <View style={styles.icon}>
            <Ionicons name="person-outline" size={18} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Nama pengguna</Text>
            <Text style={styles.value}>{name}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.icon}>
            <Ionicons name="mail-outline" size={18} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{email}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.icon}>
            <Ionicons name="water-outline" size={18} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Tambak yang Anda data</Text>
            <Text style={styles.value}>{mine} tambak</Text>
          </View>
        </View>
      </View>

      <Pressable style={styles.logout} onPress={confirmLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>

      <Text style={styles.footer}>MinaVista · Pemetaan dan Pendataan Tambak Perikanan Kabupaten Pati</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40, alignItems: 'center', gap: 16 },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  avatarText: { color: '#fff', fontSize: 40, fontWeight: '800' },
  panel: {
    alignSelf: 'stretch',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 12, color: COLORS.muted },
  value: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.border },
  logout: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.dangerSoft,
  },
  logoutText: { fontSize: 16, fontWeight: '700', color: COLORS.danger },
  footer: { fontSize: 12, color: COLORS.muted, textAlign: 'center', marginTop: 8 },
});
