import { onValue, push, ref, remove, set, update, type Unsubscribe } from 'firebase/database';

import { db } from '@/firebaseConfig';
import type { Pond, PondInput } from '@/types/pond';

const PONDS_PATH = 'ponds';

function database() {
  if (!db) throw new Error('Firebase belum dikonfigurasi.');
  return db;
}

// Realtime Database menolak nilai `undefined`, jadi buang field kosong dulu.
// (Catatan, desa, dan pemilik boleh kosong -> tidak disimpan.)
function clean(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  Object.keys(obj).forEach((k) => {
    const v = obj[k];
    if (v !== undefined && v !== null && v !== '') out[k] = v;
  });
  return out;
}

/** READ (realtime): dipanggil setiap data berubah. Mengembalikan fungsi unsubscribe. */
export function subscribePonds(
  onData: (list: Pond[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  return onValue(
    ref(database(), PONDS_PATH),
    (snapshot) => {
      const value = (snapshot.val() ?? {}) as Record<string, Omit<Pond, 'id'>>;
      const list: Pond[] = Object.entries(value)
        .map(([id, data]) => ({ id, ...data }))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      onData(list);
    },
    onError
  );
}

/** CREATE: tambah data tambak baru, mengembalikan id. */
export async function createPond(data: PondInput & { createdBy?: string }): Promise<string> {
  const newRef = push(ref(database(), PONDS_PATH));
  const now = Date.now();
  await set(newRef, clean({ ...data, createdAt: now, updatedAt: now }));
  return newRef.key as string;
}

/** UPDATE: ubah data tambak. Field kosong (mis. catatan) dihapus dari database. */
export function updatePond(id: string, data: PondInput): Promise<void> {
  const payload: Record<string, unknown> = { ...data, updatedAt: Date.now() };
  Object.keys(payload).forEach((k) => {
    if (payload[k] === undefined || payload[k] === '') payload[k] = null; // null = hapus field
  });
  return update(ref(database(), `${PONDS_PATH}/${id}`), payload);
}

/** DELETE: hapus data tambak. */
export function deletePond(id: string): Promise<void> {
  return remove(ref(database(), `${PONDS_PATH}/${id}`));
}
