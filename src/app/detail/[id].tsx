import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { CommodityBadge, ConditionBadge } from '@/components/Badges';
import { COLORS } from '@/constants/theme';
import { commodityOf, type IconName } from '@/constants/pati';
import { usePonds } from '@/context/PondsContext';
import { formatArea, formatDate, hasValidCoords } from '@/utils/format';

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value?: string }) {
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function DetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ponds, removePond } = usePonds();
  const [busy, setBusy] = useState(false);

  const pond = ponds.find((p) => p.id === id);

  if (!pond) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={COLORS.border} />
        <Text style={styles.notFound}>Data tambak tidak ditemukan atau sudah dihapus.</Text>
        <Pressable style={styles.secondaryBtn} onPress={() => router.back()}>
          <Text style={styles.secondaryText}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  const c = commodityOf(pond.commodity);

  const onDelete = () =>
    Alert.alert('Hapus data tambak', `Hapus "${pond.name}"? Data tidak dapat dikembalikan.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await removePond(pond.id);
            router.back();
          } catch (e) {
            setBusy(false);
            Alert.alert('Gagal menghapus data', (e as Error).message || 'Coba lagi nanti.');
          }
        },
      },
    ]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={[styles.headerIcon, { backgroundColor: c.color + '1F' }]}>
          <Ionicons name={c.icon} size={30} color={c.color} />
        </View>
        <Text style={styles.title}>{pond.name}</Text>
        <View style={styles.badges}>
          <CommodityBadge commodity={pond.commodity} />
          <ConditionBadge condition={pond.condition} />
        </View>
      </View>

      <View style={styles.panel}>
        <InfoRow
          icon="business-outline"
          label="Kecamatan"
          value={`Kec. ${pond.kecamatan}${pond.village ? `, ${pond.village}` : ''}`}
        />
        <InfoRow icon="resize-outline" label="Luas tambak" value={formatArea(pond.area)} />
        <InfoRow icon="person-outline" label="Pemilik / pengelola" value={pond.owner} />
        <InfoRow icon="document-text-outline" label="Catatan kondisi" value={pond.notes} />
        {hasValidCoords(pond) && (
          <InfoRow
            icon="navigate-outline"
            label="Koordinat GPS"
            value={`${pond.latitude.toFixed(6)}, ${pond.longitude.toFixed(6)}`}
          />
        )}
        <InfoRow icon="time-outline" label="Ditambahkan" value={formatDate(pond.createdAt)} />
        {pond.updatedAt && pond.updatedAt !== pond.createdAt && (
          <InfoRow icon="refresh-outline" label="Terakhir diperbarui" value={formatDate(pond.updatedAt)} />
        )}
        <InfoRow icon="mail-outline" label="Didata oleh" value={pond.createdBy} />
      </View>

      {hasValidCoords(pond) && (
        <View style={styles.mapBox} pointerEvents="none">
          <MapView
            style={StyleSheet.absoluteFill}
            initialRegion={{
              latitude: pond.latitude,
              longitude: pond.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            mapType="hybrid"
            liteMode
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
          >
            <Marker coordinate={{ latitude: pond.latitude, longitude: pond.longitude }} pinColor={c.color} />
          </MapView>
        </View>
      )}

      <View style={styles.actions}>
        {hasValidCoords(pond) && (
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => router.navigate({ pathname: '/peta', params: { focusId: pond.id } })}
          >
            <Ionicons name="map-outline" size={18} color={COLORS.primary} />
            <Text style={styles.secondaryText}>Lihat di peta</Text>
          </Pressable>
        )}
        <Pressable style={styles.primaryBtn} onPress={() => router.push({ pathname: '/edit/[id]', params: { id: pond.id } })}>
          <Ionicons name="create-outline" size={20} color="#fff" />
          <Text style={styles.primaryText}>Edit data</Text>
        </Pressable>
        <Pressable style={[styles.deleteBtn, busy && { opacity: 0.6 }]} onPress={onDelete} disabled={busy}>
          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
          <Text style={styles.deleteText}>Hapus data</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 48, gap: 14 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: COLORS.background,
  },
  notFound: { fontSize: 15, color: COLORS.muted, textAlign: 'center' },
  header: { alignItems: 'center', gap: 10, paddingVertical: 6 },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  badges: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  panel: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 14,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: { fontSize: 12, color: COLORS.muted },
  infoValue: { fontSize: 15, color: COLORS.text, fontWeight: '600', lineHeight: 21 },
  mapBox: { height: 170, borderRadius: 16, overflow: 'hidden' },
  actions: { gap: 10, marginTop: 4 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  secondaryText: { fontSize: 15, fontWeight: '700', color: COLORS.primary },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: COLORS.dangerSoft,
  },
  deleteText: { fontSize: 15, fontWeight: '700', color: COLORS.danger },
});
