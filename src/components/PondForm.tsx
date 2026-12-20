import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '@/constants/theme';
import { COMMODITIES, CONDITIONS, commodityOf } from '@/constants/pati';
import { hasValidCoords, parseDecimal } from '@/utils/format';
import type { CommodityKey, ConditionKey, Coord, Pond, PondInput } from '@/types/pond';
import KecamatanPicker from '@/components/KecamatanPicker';
import LocationPicker from '@/components/LocationPicker';

/**
 * Formulir tambak, dipakai untuk "Tambah Data" (initial kosong) dan "Edit" (initial = data tambak).
 * onSubmit(data) harus mengembalikan Promise; bila berhasil, formulir memanggil onSaved().
 */
interface Props {
  initial?: Pond;
  submitLabel?: string;
  onSubmit: (data: PondInput) => Promise<unknown>;
  onSaved?: () => void;
}

export default function PondForm({ initial, submitLabel, onSubmit, onSaved }: Props) {
  const [name, setName] = useState(initial?.name || '');
  const [kecamatan, setKecamatan] = useState(initial?.kecamatan || '');
  const [village, setVillage] = useState(initial?.village || '');
  const [owner, setOwner] = useState(initial?.owner || '');
  const [commodity, setCommodity] = useState<CommodityKey>(initial?.commodity || 'bandeng');
  const [area, setArea] = useState(initial?.area != null ? String(initial.area) : '');
  const [condition, setCondition] = useState<ConditionKey>(initial?.condition || 'baik');
  const [notes, setNotes] = useState(initial?.notes || '');
  const [coord, setCoord] = useState<Coord | null>(
    hasValidCoords(initial) ? { latitude: initial.latitude, longitude: initial.longitude } : null
  );
  // Koordinat bisa diisi otomatis (GPS / peta) atau diketik manual; keduanya saling sinkron.
  const [latText, setLatText] = useState(hasValidCoords(initial) ? String(initial.latitude) : '');
  const [lngText, setLngText] = useState(hasValidCoords(initial) ? String(initial.longitude) : '');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);

  // Terapkan koordinat dari GPS / pilih di peta ke state dan kedua kolom input.
  const applyCoord = (c: Coord) => {
    setCoord(c);
    setLatText(c.latitude.toFixed(6));
    setLngText(c.longitude.toFixed(6));
  };

  // Dipanggil saat pengguna mengetik koordinat manual.
  const onCoordText = (kind: 'lat' | 'lng', text: string) => {
    const nextLat = kind === 'lat' ? text : latText;
    const nextLng = kind === 'lng' ? text : lngText;
    if (kind === 'lat') setLatText(text);
    else setLngText(text);

    const lat = parseDecimal(nextLat);
    const lng = parseDecimal(nextLng);
    const valid =
      Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    setCoord(valid ? { latitude: lat, longitude: lng } : null);
  };

  const hasCoordText = latText.trim() !== '' || lngText.trim() !== '';
  const coordInvalid = hasCoordText && !coord;
  // Peringatan lunak bila titik di luar kisaran Kabupaten Pati (tidak memblokir penyimpanan).
  const outsidePati =
    !!coord &&
    (coord.latitude < -7.2 || coord.latitude > -6.3 || coord.longitude < 110.7 || coord.longitude > 111.5);

  const useMyLocation = async () => {
    setLocating(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('Izin lokasi ditolak', 'Aktifkan izin lokasi, atau pilih titik secara manual di peta.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      applyCoord({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
    } catch (e) {
      Alert.alert('Gagal mendapatkan lokasi', 'Pastikan GPS aktif, atau pilih titik secara manual di peta.');
    } finally {
      setLocating(false);
    }
  };

  const submit = async () => {
    const areaNum = parseDecimal(area);
    if (!name.trim()) return Alert.alert('Nama tambak wajib diisi');
    if (!kecamatan) return Alert.alert('Kecamatan belum dipilih');
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      return Alert.alert('Luas tambak tidak valid', 'Isi luas dalam hektar, mis. 1,5');
    }
    if (coordInvalid) {
      return Alert.alert(
        'Koordinat tidak valid',
        'Isi latitude (-90 s.d. 90) dan longitude (-180 s.d. 180) dengan angka, mis. -6,7035 dan 111,1495.'
      );
    }
    if (!coord) {
      return Alert.alert(
        'Lokasi GPS belum diisi',
        'Gunakan lokasi Anda saat ini, pilih titik di peta, atau ketik koordinat manual.'
      );
    }

    setSaving(true);
    try {
      await onSubmit({
        name: name.trim(),
        kecamatan,
        village: village.trim(),
        owner: owner.trim(),
        commodity,
        condition,
        area: areaNum,
        notes: notes.trim(),
        latitude: coord.latitude,
        longitude: coord.longitude,
      });
      setSaving(false);
      onSaved && onSaved();
    } catch (e) {
      setSaving(false);
      Alert.alert('Gagal menyimpan data', (e as Error).message || 'Periksa koneksi internet lalu coba lagi.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Nama tambak *</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="mis. Tambak Bandeng Bajomulyo"
          placeholderTextColor={COLORS.muted}
          maxLength={100}
          style={styles.input}
        />

        <Text style={styles.label}>Kecamatan *</Text>
        <KecamatanPicker value={kecamatan} onChange={setKecamatan} placeholder="Pilih kecamatan" />

        <Text style={styles.label}>Desa / Kelurahan</Text>
        <TextInput
          value={village}
          onChangeText={setVillage}
          placeholder="Opsional"
          placeholderTextColor={COLORS.muted}
          maxLength={60}
          style={styles.input}
        />

        <Text style={styles.label}>Pemilik / Pengelola</Text>
        <TextInput
          value={owner}
          onChangeText={setOwner}
          placeholder="Opsional"
          placeholderTextColor={COLORS.muted}
          maxLength={80}
          style={styles.input}
        />

        <Text style={styles.label}>Jenis komoditas budidaya *</Text>
        <View style={styles.chips}>
          {COMMODITIES.map((c) => {
            const active = commodity === c.key;
            return (
              <Pressable
                key={c.key}
                onPress={() => setCommodity(c.key)}
                style={[styles.chip, active && { backgroundColor: c.color, borderColor: c.color }]}
              >
                <View style={[styles.chipDot, { backgroundColor: active ? '#fff' : c.color }]} />
                <Text style={[styles.chipText, active && { color: '#fff' }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Luas tambak (hektar) *</Text>
        <View style={styles.areaRow}>
          <TextInput
            value={area}
            onChangeText={setArea}
            placeholder="mis. 1,5"
            placeholderTextColor={COLORS.muted}
            keyboardType="decimal-pad"
            maxLength={10}
            style={[styles.input, { flex: 1 }]}
          />
          <Text style={styles.unit}>ha</Text>
        </View>

        <Text style={styles.label}>Kondisi tambak *</Text>
        <View style={styles.chips}>
          {CONDITIONS.map((c) => {
            const active = condition === c.key;
            return (
              <Pressable
                key={c.key}
                onPress={() => setCondition(c.key)}
                style={[styles.chip, active && { backgroundColor: c.color, borderColor: c.color }]}
              >
                <Ionicons name={c.icon} size={14} color={active ? '#fff' : c.color} />
                <Text style={[styles.chipText, active && { color: '#fff' }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Catatan kondisi</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="mis. kualitas air, hasil panen, kerusakan pematang"
          placeholderTextColor={COLORS.muted}
          multiline
          maxLength={1000}
          style={[styles.input, styles.textarea]}
        />

        <Text style={styles.label}>Lokasi GPS *</Text>
        <View style={styles.row}>
          <Pressable style={styles.locBtn} onPress={useMyLocation} disabled={locating}>
            {locating ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Ionicons name="locate" size={18} color={COLORS.primary} />
            )}
            <Text style={styles.locBtnText}>Lokasi saya</Text>
          </Pressable>
          <Pressable style={styles.locBtn} onPress={() => setPickerOpen(true)}>
            <Ionicons name="map" size={18} color={COLORS.primary} />
            <Text style={styles.locBtnText}>Pilih di peta</Text>
          </Pressable>
        </View>

        <View style={styles.coordRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.coordLabel}>Latitude</Text>
            <TextInput
              value={latText}
              onChangeText={(v) => onCoordText('lat', v)}
              placeholder="-6,7035"
              placeholderTextColor={COLORS.muted}
              keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
              style={[styles.input, coordInvalid && styles.inputError]}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.coordLabel}>Longitude</Text>
            <TextInput
              value={lngText}
              onChangeText={(v) => onCoordText('lng', v)}
              placeholder="111,1495"
              placeholderTextColor={COLORS.muted}
              keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
              style={[styles.input, coordInvalid && styles.inputError]}
            />
          </View>
        </View>
        {coordInvalid && (
          <Text style={styles.coordError}>Koordinat belum valid. Gunakan angka, mis. -6,7035 dan 111,1495.</Text>
        )}
        {outsidePati && (
          <Text style={styles.coordWarn}>Titik ini tampaknya berada di luar Kabupaten Pati. Pastikan sudah benar.</Text>
        )}

        {coord && (
          <>
            <View style={styles.mapPreview} pointerEvents="none">
              <MapView
                key={`${coord.latitude}-${coord.longitude}`}
                style={StyleSheet.absoluteFill}
                initialRegion={{
                  latitude: coord.latitude,
                  longitude: coord.longitude,
                  latitudeDelta: 0.006,
                  longitudeDelta: 0.006,
                }}
                mapType="hybrid"
                liteMode
                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
              >
                <Marker coordinate={coord} pinColor={commodityOf(commodity).color} />
              </MapView>
            </View>
            <Text style={styles.coords}>
              {coord.latitude.toFixed(6)}, {coord.longitude.toFixed(6)}
            </Text>
          </>
        )}

        <Pressable style={[styles.submit, saving && { opacity: 0.6 }]} onPress={submit} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="save" size={18} color="#fff" />
              <Text style={styles.submitText}>{submitLabel || 'Simpan'}</Text>
            </>
          )}
        </Pressable>
      </ScrollView>

      <LocationPicker
        visible={pickerOpen}
        initialCoord={coord}
        onClose={() => setPickerOpen(false)}
        onConfirm={(c) => {
          setPickerOpen(false);
          applyCoord(c);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 48 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginTop: 16, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.text,
  },
  textarea: { minHeight: 90, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  chipDot: { width: 9, height: 9, borderRadius: 5 },
  chipText: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  areaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  unit: { fontSize: 15, fontWeight: '700', color: COLORS.muted },
  row: { flexDirection: 'row', gap: 10 },
  locBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  locBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  mapPreview: { height: 150, borderRadius: 14, overflow: 'hidden', marginTop: 10 },
  coords: { fontSize: 12, color: COLORS.muted, marginTop: 6 },
  coordRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  coordLabel: { fontSize: 12, color: COLORS.muted, marginBottom: 4 },
  inputError: { borderColor: COLORS.danger },
  coordError: { fontSize: 12, color: COLORS.danger, marginTop: 6 },
  coordWarn: { fontSize: 12, color: '#B7791F', marginTop: 6 },
  submit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});