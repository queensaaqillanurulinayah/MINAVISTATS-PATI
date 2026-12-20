import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { CommodityBadge, ConditionBadge } from '@/components/Badges';
import KecamatanPicker from '@/components/KecamatanPicker';
import { COLORS } from '@/constants/theme';
import { COMMODITIES, CONDITIONS, PATI_REGION, commodityOf, conditionOf } from '@/constants/pati';
import { usePonds } from '@/context/PondsContext';
import type { Pond } from '@/types/pond';
import { formatArea, hasValidCoords } from '@/utils/format';

const COLOR_MODES: { key: 'commodity' | 'condition'; label: string }[] = [
  { key: 'commodity', label: 'Warna: Komoditas' },
  { key: 'condition', label: 'Warna: Kondisi' },
];

export default function MapScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const { ponds, loading, error } = usePonds();
  const [mapReady, setMapReady] = useState(false);
  const [kecamatan, setKecamatan] = useState('');
  const [colorBy, setColorBy] = useState<'commodity' | 'condition'>('commodity');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locGranted, setLocGranted] = useState(false);

  const visible = useMemo(
    () =>
      ponds.filter((p) => hasValidCoords(p) && (!kecamatan || p.kecamatan === kecamatan)),
    [ponds, kecamatan]
  );
  const selected = visible.find((p) => p.id === selectedId) || null;
  const legend: { key: string; label: string; color: string }[] =
    colorBy === 'commodity' ? COMMODITIES : CONDITIONS;

  const colorOf = (p: Pond) =>
    colorBy === 'commodity' ? commodityOf(p.commodity).color : conditionOf(p.condition).color;

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setLocGranted(status === 'granted');
      } catch (e) {
        setLocGranted(false);
      }
    })();
  }, []);

  // Saat filter kecamatan berubah, zoom ke marker yang tampil.
  useEffect(() => {
    if (!mapReady) return;
    setSelectedId(null);
    if (!kecamatan) {
      mapRef.current?.animateToRegion(PATI_REGION, 500);
      return;
    }
    const coords = visible.map((p) => ({ latitude: p.latitude, longitude: p.longitude }));
    if (coords.length === 1) {
      mapRef.current?.animateToRegion(
        { ...coords[0], latitudeDelta: 0.02, longitudeDelta: 0.02 },
        500
      );
    } else if (coords.length > 1) {
      mapRef.current?.fitToCoordinates(coords, {
        edgePadding: { top: 140, right: 60, bottom: 160, left: 60 },
        animated: true,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kecamatan, mapReady]);

  // Dari layar Detail: tombol "Lihat di peta" mengirim focusId.
  const { focusId } = useLocalSearchParams<{ focusId?: string }>();
  useEffect(() => {
    if (!focusId || !mapReady) return;
    const target = ponds.find((p) => p.id === focusId);
    if (!target || !hasValidCoords(target)) return;
    setKecamatan('');
    setSelectedId(target.id);
    mapRef.current?.animateToRegion(
      { latitude: target.latitude, longitude: target.longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 },
      600
    );
    router.setParams({ focusId: '' });
  }, [focusId, mapReady, ponds, router]);

  const goToMe = async () => {
    try {
      let { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        ({ status } = await Location.requestForegroundPermissionsAsync());
        setLocGranted(status === 'granted');
      }
      if (status !== 'granted') {
        Alert.alert('Izin lokasi ditolak', 'Aktifkan izin lokasi di pengaturan untuk melihat posisi Anda.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      mapRef.current?.animateToRegion(
        { latitude: pos.coords.latitude, longitude: pos.coords.longitude, latitudeDelta: 0.03, longitudeDelta: 0.03 },
        600
      );
    } catch (e) {
      Alert.alert('Gagal mendapatkan lokasi', 'Pastikan GPS aktif lalu coba lagi.');
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={PATI_REGION}
        showsUserLocation={locGranted}
        showsMyLocationButton={false}
        onMapReady={() => setMapReady(true)}
        onPress={(e) => {
          if (e.nativeEvent.action !== 'marker-press') setSelectedId(null);
        }}
      >
        {visible.map((p) => (
          <Marker
            key={`${p.id}-${colorBy}`}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            pinColor={colorOf(p)}
            onPress={() => setSelectedId(p.id)}
          />
        ))}
      </MapView>

      {/* Filter & mode warna */}
      <View style={styles.top} pointerEvents="box-none">
        <KecamatanPicker allowAll value={kecamatan} onChange={setKecamatan} style={styles.shadow} />
        <View style={[styles.toggle, styles.shadow]}>
          {COLOR_MODES.map((o) => (
            <Pressable
              key={o.key}
              onPress={() => setColorBy(o.key)}
              style={[styles.toggleItem, colorBy === o.key && styles.toggleItemActive]}
            >
              <Text style={[styles.toggleText, colorBy === o.key && { color: '#fff' }]}>{o.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {loading && (
        <View style={[styles.pill, styles.shadow, { top: 128 }]}>
          <ActivityIndicator color={COLORS.primary} />
          <Text style={styles.pillText}>Memuat data…</Text>
        </View>
      )}
      {!!error && (
        <View style={[styles.errorBox, { top: 128 }]}>
          <Text style={styles.errorText}>Gagal memuat data: {error.message}</Text>
        </View>
      )}

      {/* Legenda + jumlah */}
      {!selected && (
        <View style={[styles.legend, styles.shadow]}>
          <Text style={styles.legendTitle}>
            {visible.length} tambak{kecamatan ? ` di Kec. ${kecamatan}` : ''}
          </Text>
          <View style={styles.legendRow}>
            {legend.map((l) => (
              <View key={l.key} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: l.color }]} />
                <Text style={styles.legendText}>{l.label}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <Pressable style={[styles.fab, styles.shadow, { bottom: selected ? 190 : 108 }]} onPress={goToMe}>
        <Ionicons name="locate" size={22} color={COLORS.primary} />
      </Pressable>

      {/* Detail singkat saat marker diketuk */}
      {selected && (
        <View style={[styles.preview, styles.shadow]}>
          <View style={styles.previewHead}>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.previewTitle}>
                {selected.name}
              </Text>
              <Text style={styles.previewMeta}>
                Kec. {selected.kecamatan}
                {selected.village ? ` · ${selected.village}` : ''} · {formatArea(selected.area)}
              </Text>
            </View>
            <Pressable onPress={() => setSelectedId(null)} hitSlop={10}>
              <Ionicons name="close" size={22} color={COLORS.muted} />
            </Pressable>
          </View>
          <View style={styles.previewBadges}>
            <CommodityBadge commodity={selected.commodity} />
            <ConditionBadge condition={selected.condition} />
          </View>
          <Pressable
            style={styles.previewBtn}
            onPress={() => router.push({ pathname: '/detail/[id]', params: { id: selected.id } })}
          >
            <Text style={styles.previewBtnText}>Lihat detail</Text>
            <Ionicons name="arrow-forward" size={16} color="#fff" />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  shadow: {
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  top: { position: 'absolute', top: 10, left: 12, right: 12, gap: 8 },
  toggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 4,
  },
  toggleItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 9 },
  toggleItemActive: { backgroundColor: COLORS.primary },
  toggleText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  pill: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  pillText: { fontSize: 13, color: COLORS.muted },
  errorBox: {
    position: 'absolute',
    left: 12,
    right: 12,
    backgroundColor: COLORS.dangerSoft,
    padding: 12,
    borderRadius: 12,
  },
  errorText: { color: COLORS.danger, fontSize: 13 },
  legend: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  legendTitle: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: COLORS.muted },
  fab: {
    position: 'absolute',
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  previewHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  previewTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  previewMeta: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  previewBadges: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: 12,
  },
  previewBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
