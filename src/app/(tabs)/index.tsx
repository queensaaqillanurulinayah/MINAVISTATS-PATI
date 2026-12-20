import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import PondCard from '@/components/PondCard';
import { COLORS } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { usePonds } from '@/context/PondsContext';
import { formatArea } from '@/utils/format';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { ponds, stats, loading, error } = usePonds();

  const firstName = (user?.displayName || user?.email || '').split(/[ @]/)[0];
  const latest = ponds.slice(0, 5); // ponds sudah diurutkan terbaru lebih dulu
  const maxCount = Math.max(1, ...stats.byCommodity.map((c) => c.count));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.hello}>Halo{firstName ? `, ${firstName}` : ''} 👋</Text>
      <Text style={styles.sub}>Ringkasan data tambak perikanan Kabupaten Pati</Text>

      {!!error && (
        <View style={styles.error}>
          <Text style={styles.errorText}>
            Gagal memuat data: {error.message}. Periksa konfigurasi dan aturan database.
          </Text>
        </View>
      )}

      {/* Total tambak terdaftar */}
      <View style={styles.hero}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroLabel}>Total tambak terdaftar</Text>
          {loading ? (
            <ActivityIndicator color="#fff" style={{ alignSelf: 'flex-start', marginTop: 8 }} />
          ) : (
            <Text style={styles.heroValue}>{stats.total}</Text>
          )}
          <Text style={styles.heroArea}>Total luas {formatArea(stats.totalArea)}</Text>
        </View>
        <View style={styles.heroIcon}>
          <Ionicons name="water" size={40} color="#ffffff99" />
        </View>
      </View>

      {/* Jumlah tambak per komoditas */}
      <Text style={styles.section}>Tambak per jenis komoditas</Text>
      <View style={styles.panel}>
        {stats.byCommodity.map((c) => (
          <View key={c.key} style={styles.barRow}>
            <View style={[styles.barDot, { backgroundColor: c.color }]} />
            <Text style={styles.barLabel}>{c.label}</Text>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  { backgroundColor: c.color, width: `${(c.count / maxCount) * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.barCount}>{c.count}</Text>
          </View>
        ))}
      </View>

      {/* Data terbaru */}
      <View style={styles.sectionRow}>
        <Text style={styles.section}>Data tambak terbaru</Text>
        <Pressable onPress={() => router.navigate('/data')} hitSlop={8}>
          <Text style={styles.link}>Lihat semua</Text>
        </Pressable>
      </View>

      {latest.length === 0 && !loading ? (
        <View style={styles.empty}>
          <Ionicons name="file-tray-outline" size={42} color={COLORS.border} />
          <Text style={styles.emptyText}>Belum ada data tambak. Tambahkan lewat tab "Tambah Data".</Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {latest.map((p) => (
            <PondCard
              key={p.id}
              pond={p}
              showTime
              onPress={() => router.push({ pathname: '/detail/[id]', params: { id: p.id } })}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 32 },
  hello: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.muted, marginTop: 2, marginBottom: 16 },
  error: { backgroundColor: COLORS.dangerSoft, padding: 12, borderRadius: 12, marginBottom: 12 },
  errorText: { color: COLORS.danger, fontSize: 13 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 20,
  },
  heroLabel: { color: '#ffffffcc', fontSize: 14, fontWeight: '600' },
  heroValue: { color: '#fff', fontSize: 48, fontWeight: '800', lineHeight: 56 },
  heroArea: { color: '#ffffffcc', fontSize: 13 },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#ffffff22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginTop: 22, marginBottom: 10 },
  sectionRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  link: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginBottom: 10 },
  panel: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barDot: { width: 10, height: 10, borderRadius: 5 },
  barLabel: { width: 96, fontSize: 13, color: COLORS.text, fontWeight: '600' },
  barTrack: { flex: 1, height: 10, borderRadius: 5, backgroundColor: COLORS.background, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5 },
  barCount: { width: 28, textAlign: 'right', fontSize: 14, fontWeight: '800', color: COLORS.text },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 28 },
  emptyText: { fontSize: 13, color: COLORS.muted, textAlign: 'center' },
});
