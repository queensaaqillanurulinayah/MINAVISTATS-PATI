import type { Persistence } from 'firebase/auth';

// Di React Native, `getReactNativePersistence` tersedia saat runtime (build "react-native"
// milik Firebase), tetapi tidak ada di tipe bawaan 'firebase/auth'. Deklarasi ini menambahkannya.
declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: {
    setItem(key: string, value: string): Promise<void>;
    getItem(key: string): Promise<string | null>;
    removeItem(key: string): Promise<void>;
  }): Persistence;
}
