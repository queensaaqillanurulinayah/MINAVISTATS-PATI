import React, { useEffect, useRef, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '@/constants/theme';
import type { Coord } from '@/types/pond';
import { PATI_REGION } from '@/constants/pati';

/**
 * Layar penuh untuk memilih titik tambak: geser peta sampai pin di tengah
 * tepat di lokasi tambak, lalu tekan "Gunakan lokasi ini".
 */
interface Props {
  visible: boolean;
  initialCoord: Coord | null;
  onConfirm: (coord: Coord) => void;
  onClose: () => void;
}

export default function LocationPicker({ visible, initialCoord, onConfirm, onClose }: Props) {
  const mapRef = useRef<MapView>(null);
  const start: Coord = initialCoord || { latitude: PATI_REGION.latitude, longitude: PATI_REGION.longitude };
  const [center, setCenter] = useState<Coord>(start);

  useEffect(() => {
    if (visible) setCenter(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const goToMe = async () => {
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('Izin lokasi ditolak', 'Aktifkan izin lokasi di pengaturan, atau geser peta secara manual.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      mapRef.current?.animateToRegion(
        {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        },
        600
      );
    } catch (e) {
      Alert.alert('Gagal mendapatkan lokasi', 'Pastikan GPS aktif lalu coba lagi.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={26} color={COLORS.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Pilih Lokasi Tambak</Text>
          <View style={{ width: 26 }} />
        </View>

        <View style={styles.mapWrap}>
          <MapView
            ref={mapRef}
            style={StyleSheet.absoluteFill}
            initialRegion={{
              ...start,
              latitudeDelta: initialCoord ? 0.005 : 0.25,
              longitudeDelta: initialCoord ? 0.005 : 0.25,
            }}
            mapType="hybrid"
            onRegionChangeComplete={(r) => setCenter({ latitude: r.latitude, longitude: r.longitude })}
            showsUserLocation
            showsMyLocationButton={false}
          />

          {/* Pin tetap di tengah; ujung bawah pin = titik terpilih */}
          <View pointerEvents="none" style={styles.pinWrap}>
            <Ionicons name="location" size={46} color={COLORS.danger} />
          </View>

          <Pressable style={styles.locate} onPress={goToMe}>
            <Ionicons name="locate" size={22} color={COLORS.primary} />
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.coords}>
            {center.latitude.toFixed(6)}, {center.longitude.toFixed(6)}
          </Text>
          <Pressable style={styles.confirm} onPress={() => onConfirm(center)}>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.confirmText}>Gunakan lokasi ini</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.card },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  mapWrap: { flex: 1 },
  pinWrap: { position: 'absolute', top: '50%', left: '50%', marginLeft: -23, marginTop: -42 },
  locate: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  footer: { padding: 16, gap: 10 },
  coords: { textAlign: 'center', color: COLORS.muted, fontSize: 13 },
  confirm: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
  },
  confirmText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
