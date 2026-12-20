# MinaVista – Aplikasi Pemetaan dan Pendataan Tambak Perikanan Kabupaten Pati

Aplikasi mobile **React Native + TypeScript (Expo SDK 58, Expo Router)** dengan **Firebase Realtime Database** dan **Firebase Authentication (Email/Password)**.

## 5 Tab

| Tab | File | Isi |
|---|---|---|
| Beranda | `src/app/(tabs)/index.tsx` | Total tambak terdaftar (+ total luas), jumlah tambak per komoditas, data tambak terbaru |
| Peta | `src/app/(tabs)/peta.tsx` | Peta interaktif Kabupaten Pati, marker tiap tambak, warna marker berdasarkan komoditas / kondisi, filter kecamatan, ketuk marker untuk detail |
| Data Tambak | `src/app/(tabs)/data.tsx` | Daftar, pencarian, filter kecamatan & komoditas, detail, edit, hapus |
| Tambah Data | `src/app/(tabs)/tambah.tsx` | Nama, kecamatan, komoditas, luas, kondisi, lokasi GPS, tombol Simpan |
| Profil | `src/app/(tabs)/profil.tsx` | Nama pengguna, email, logout |

Layar lain: `login.tsx` (masuk/daftar), `detail/[id].tsx`, `edit/[id].tsx`.

## Struktur proyek

```
src/
  app/
    _layout.tsx             Root: AuthProvider + Stack.Protected (login vs aplikasi)
    login.tsx
    (tabs)/
      _layout.tsx           Tab bar 5 tab
      index.tsx  peta.tsx  data.tsx  tambah.tsx  profil.tsx
    detail/[id].tsx
    edit/[id].tsx
  components/               PondForm, PondCard, Badges, KecamatanPicker, LocationPicker, SetupNotice
  constants/                theme.ts (warna), pati.ts (kecamatan, komoditas, kondisi, pusat peta)
  context/                  AuthContext.tsx, PondsContext.tsx
  services/pondService.ts   CRUD Realtime Database
  types/                    pond.ts, firebase-auth-rn.d.ts
  utils/                    format.ts, authError.ts
  firebaseConfig.ts         Inisialisasi Firebase (Database + Auth)
database.rules.json         Aturan Realtime Database
sample-data.json            Data contoh (8 tambak)
```

## Menjalankan

1. **Firebase Console** → buat proyek → **Authentication → Sign-in method → Email/Password → Enable**.
2. **Realtime Database → Create Database**. Tab **Rules**: hapus isi bawaan, tempel isi `database.rules.json`, lalu **Publish**.
3. **Project settings → Your apps → Web app** → salin `firebaseConfig`.
4. (Opsional) Database → ⋮ → **Import JSON** → `sample-data.json`.
5. Jalankan:

```bash
npm install
cp .env.example .env      # isi dari firebaseConfig; DATABASE_URL wajib sesuai region
npx expo start -c
```

Pindai QR dengan Expo Go, **Daftar** akun, lalu mulai mendata.

Pengecekan tipe: `npm run typecheck`.

## Google Maps (hanya build Android mandiri)

Expo Go sudah menyertakan peta. Untuk build sendiri, ganti `GANTI_DENGAN_GOOGLE_MAPS_API_KEY` di `app.json` dengan Google Maps API key (Maps SDK for Android).

## Struktur data `/ponds/{id}`

`name`, `kecamatan`, `village?`, `owner?`, `commodity` (bandeng | udang_vaname | udang_windu | nila | kepiting | lainnya), `condition` (baik | perlu_perawatan | tidak_aktif), `area` (ha), `latitude`, `longitude`, `notes?`, `createdBy`, `createdAt`, `updatedAt`. Tipe lengkap ada di `src/types/pond.ts`.

## Catatan

- Semua pengguna yang login dapat mengubah/menghapus semua data. Untuk pembatasan per pemilik, simpan `uid` pembuat dan ubah aturan `.write`.
- Pendaftaran akun terbuka untuk siapa saja yang memiliki aplikasi.
- Peta memakai titik koordinat tanpa batas poligon kecamatan.
