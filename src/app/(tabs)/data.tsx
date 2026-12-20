import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import KecamatanPicker from '@/components/KecamatanPicker';
import PondCard from '@/components/PondCard';
import { COLORS } from '@/constants/theme';
import { COMMODITIES, commodityOf } from '@/constants/pati';
import { usePonds } from '@/context/PondsContext';
import type { Pond } from '@/types/pond';

export default function DataScreen() {
  const router = useRouter();
  const { ponds, loading, error, removePond } = usePonds();
  const [query, setQuery] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [commodity, setCommodity] = useState(''); // '' = semua

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ponds.filter((p) => {
      if (kecamatan && p.kecamatan !== kecamatan) return false;
      if (commodity && p.commodity !== commodity) return false;
      if (!q) return true;
      return [p.name, p.kecamatan, p.village, p.owner, commodityOf(p.commodity).label]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [ponds, query, kecamatan, commodity]);

  const confirmDelete = (pond: Pond) =>
    Alert.alert('Hapus data tambak', `Hapus "${pond.name}"? Data tidak dapat dikembalikan.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await removePond(pond.id);
          } catch (e) {
            Alert.alert('Gagal menghapus data', (e as Error).message || 'Coba lagi nanti.');
          }
        },
      },
    ]);

  const filtering = !!(query || kecamatan || commodity);

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={COLORS.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari nama tambak, desa, pemilik…"
            placeholderTextColor={COLORS.muted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {!!query && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={COLORS.muted} />
            </Pressable>
          )}
        </View>

        <KecamatanPicker allowAll value={kecamatan} onChange={setKecamatan} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {[{ key: '', label: 'Semua', color: COLORS.primary }, ...COMMODITIES].map((c) => {
            const active = commodity === c.key;
            return (
              <Pressable
                key={c.key || 'all'}
                onPress={() => setCommodity(c.key)}
                style={[styles.chip, active && { backgroundColor: c.color, borderColor: c.color }]}
              >
                <Text style={[styles.chipText, active && { color: '#fff' }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.count}>
          {data.length} tambak{filtering ? ` (dari ${ponds.length})` : ''}
        </Text>
      </View>

      {!!error && (
        <View style={styles.error}>
          <Text style={styles.errorText}>Gagal memuat data: {error.message}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <PondCard
              pond={item}
              onPress={() => router.push({ pathname: '/detail/[id]', params: { id: item.id } })}
              onEdit={() => router.push({ pathname: '/edit/[id]', params: { id: item.id } })}
              onDelete={() => confirmDelete(item)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="file-tray-outline" size={48} color={COLORS.border} />
              <Text style={styles.emptyTitle}>Tidak ada data</Text>
              <Text style={styles.emptyBody}>
                {filtering
                  ? 'Tidak ada tambak yang cocok dengan pencarian atau filter.'
                  : 'Belum ada tambak terdaftar. Tambahkan lewat tab "Tambah Data".'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  top: { padding: 12, gap: 10 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 11, fontSize: 14, color: COLORS.text },
  chips: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  count: { fontSize: 12, color: COLORS.muted },
  list: { paddingHorizontal: 12, paddingBottom: 32, flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  error: { marginHorizontal: 12, backgroundColor: COLORS.dangerSoft, padding: 12, borderRadius: 12 },
  errorText: { color: COLORS.danger, fontSize: 13 },
  empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32, gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  emptyBody: { fontSize: 13, color: COLORS.muted, textAlign: 'center' },
});
