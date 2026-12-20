import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import PondForm from '@/components/PondForm';
import { COLORS } from '@/constants/theme';
import { usePonds } from '@/context/PondsContext';

export default function EditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ponds, editPond } = usePonds();
  const pond = ponds.find((p) => p.id === id);

  if (!pond) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Data tambak tidak ditemukan atau sudah dihapus.</Text>
      </View>
    );
  }

  return (
    <PondForm
      initial={pond}
      submitLabel="Simpan Perubahan"
      onSubmit={(data) => editPond(pond.id, data)}
      onSaved={() => {
        Alert.alert('Perubahan tersimpan', 'Data tambak berhasil diperbarui.');
        router.back();
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  text: { fontSize: 15, color: COLORS.muted, textAlign: 'center' },
});
