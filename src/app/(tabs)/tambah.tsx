import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import PondForm from '@/components/PondForm';
import { useAuth } from '@/context/AuthContext';
import { usePonds } from '@/context/PondsContext';

// Tab "Tambah Data": formulir kosong; setelah tersimpan, formulir direset
// dan pengguna diarahkan ke tab "Data Tambak".
export default function AddScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { addPond } = usePonds();
  const [formKey, setFormKey] = useState(0);

  return (
    <PondForm
      key={formKey}
      submitLabel="Simpan"
      onSubmit={(data) => addPond({ ...data, createdBy: user?.email || '' })}
      onSaved={() => {
        setFormKey((k) => k + 1); // kosongkan formulir
        Alert.alert('Data tersimpan', 'Data tambak berhasil ditambahkan.');
        router.navigate('/data');
      }}
    />
  );
}
