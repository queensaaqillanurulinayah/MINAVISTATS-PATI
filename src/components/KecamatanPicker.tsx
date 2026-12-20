import React, { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { StyleProp, ViewStyle } from 'react-native';

import { COLORS } from '@/constants/theme';
import { KECAMATAN } from '@/constants/pati';

/**
 * Tombol pemilih kecamatan yang membuka daftar 21 kecamatan Kabupaten Pati.
 * allowAll=true menambahkan opsi "Semua Kecamatan" (value kosong) untuk filter.
 */
interface Props {
  value: string;
  onChange: (value: string) => void;
  allowAll?: boolean;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}

export default function KecamatanPicker({ value, onChange, allowAll, placeholder, style }: Props) {
  const [open, setOpen] = useState(false);

  const options = allowAll ? ['', ...KECAMATAN] : KECAMATAN;
  const label = value ? `Kec. ${value}` : allowAll ? 'Semua Kecamatan' : placeholder || 'Pilih kecamatan';

  return (
    <>
      <Pressable style={[styles.button, style]} onPress={() => setOpen(true)}>
        <Ionicons name="business-outline" size={16} color={COLORS.primary} />
        <Text
          numberOfLines={1}
          style={[styles.buttonText, !value && !allowAll && { color: COLORS.muted }]}
        >
          {label}
        </Text>
        <Ionicons name="chevron-down" size={16} color={COLORS.muted} />
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={styles.modal} edges={['top', 'bottom']}>
          <View style={styles.header}>
            <Pressable onPress={() => setOpen(false)} hitSlop={10}>
              <Ionicons name="close" size={26} color={COLORS.text} />
            </Pressable>
            <Text style={styles.headerTitle}>Pilih Kecamatan</Text>
            <View style={{ width: 26 }} />
          </View>
          <FlatList
            data={options}
            keyExtractor={(item) => item || 'semua'}
            renderItem={({ item }) => {
              const selected = item === (value || '');
              return (
                <Pressable
                  style={styles.item}
                  onPress={() => {
                    onChange(item);
                    setOpen(false);
                  }}
                >
                  <Text style={[styles.itemText, selected && styles.itemTextActive]}>
                    {item || 'Semua Kecamatan'}
                  </Text>
                  {selected && <Ionicons name="checkmark" size={20} color={COLORS.primary} />}
                </Pressable>
              );
            }}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  buttonText: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '600' },
  modal: { flex: 1, backgroundColor: COLORS.card },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  itemText: { fontSize: 16, color: COLORS.text },
  itemTextActive: { color: COLORS.primary, fontWeight: '700' },
  sep: { height: 1, backgroundColor: COLORS.border, marginLeft: 20 },
});
