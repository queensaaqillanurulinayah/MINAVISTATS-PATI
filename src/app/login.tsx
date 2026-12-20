import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { authErrorMessage } from '@/utils/authError';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  const submit = async () => {
    setError('');
    if (isRegister && !name.trim()) return setError('Nama lengkap wajib diisi.');
    if (!email.trim()) return setError('Email wajib diisi.');
    if (!password) return setError('Kata sandi wajib diisi.');

    setBusy(true);
    try {
      if (isRegister) await register(name, email, password);
      else await login(email, password);
      // Berhasil: AuthContext memperbarui user dan App otomatis pindah ke layar utama.
    } catch (e) {
      setError(authErrorMessage(e));
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}>
            <Ionicons name="fish" size={40} color="#fff" />
          </View>
          <Text style={styles.brand}>MinaVista</Text>
          <Text style={styles.tagline}>Pemetaan dan Pendataan Tambak Perikanan Kabupaten Pati</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{isRegister ? 'Buat akun' : 'Masuk'}</Text>

            {isRegister && (
              <View style={styles.field}>
                <Ionicons name="person-outline" size={18} color={COLORS.muted} />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Nama lengkap"
                  placeholderTextColor={COLORS.muted}
                  style={styles.input}
                />
              </View>
            )}

            <View style={styles.field}>
              <Ionicons name="mail-outline" size={18} color={COLORS.muted} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                placeholderTextColor={COLORS.muted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Ionicons name="lock-closed-outline" size={18} color={COLORS.muted} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Kata sandi (min. 6 karakter)"
                placeholderTextColor={COLORS.muted}
                secureTextEntry={!showPass}
                autoCapitalize="none"
                style={styles.input}
                onSubmitEditing={submit}
              />
              <Pressable onPress={() => setShowPass((s) => !s)} hitSlop={8}>
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.muted} />
              </Pressable>
            </View>

            {!!error && <Text style={styles.error}>{error}</Text>}

            <Pressable style={[styles.submit, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitText}>{isRegister ? 'Daftar' : 'Masuk'}</Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => {
                setMode(isRegister ? 'login' : 'register');
                setError('');
              }}
              style={styles.switch}
            >
              <Text style={styles.switchText}>
                {isRegister ? 'Sudah punya akun? ' : 'Belum punya akun? '}
                <Text style={styles.switchLink}>{isRegister ? 'Masuk' : 'Daftar'}</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 24, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontSize: 30, fontWeight: '800', color: COLORS.primaryDark, marginTop: 14 },
  tagline: { fontSize: 13, color: COLORS.muted, textAlign: 'center', marginTop: 4, marginBottom: 24 },
  card: {
    alignSelf: 'stretch',
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: COLORS.background,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: COLORS.text },
  error: { color: COLORS.danger, fontSize: 13 },
  submit: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  switch: { alignItems: 'center', paddingTop: 4 },
  switchText: { fontSize: 14, color: COLORS.muted },
  switchLink: { color: COLORS.primary, fontWeight: '700' },
});
