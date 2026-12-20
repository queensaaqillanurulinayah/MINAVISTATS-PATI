export type CommodityKey =
  | 'bandeng'
  | 'udang_vaname'
  | 'udang_windu'
  | 'nila'
  | 'kepiting'
  | 'lainnya';

export type ConditionKey = 'baik' | 'perlu_perawatan' | 'tidak_aktif';

/** Data tambak sebagaimana tersimpan di Realtime Database (/ponds/{id}). */
export interface Pond {
  id: string;
  name: string;
  kecamatan: string;
  village?: string;
  owner?: string;
  commodity: CommodityKey;
  condition: ConditionKey;
  /** Luas dalam hektar */
  area: number;
  latitude: number;
  longitude: number;
  notes?: string;
  createdBy?: string;
  createdAt: number;
  updatedAt: number;
}

/** Isian formulir tambak (dipakai saat tambah & edit). */
export interface PondInput {
  name: string;
  kecamatan: string;
  village: string;
  owner: string;
  commodity: CommodityKey;
  condition: ConditionKey;
  area: number;
  notes: string;
  latitude: number;
  longitude: number;
}

export interface Coord {
  latitude: number;
  longitude: number;
}
