import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import type { CommodityKey, ConditionKey } from '@/types/pond';

export type IconName = ComponentProps<typeof Ionicons>['name'];

// Pusat peta: Kabupaten Pati, Jawa Tengah (mencakup pesisir utara sampai pegunungan Kendeng)
export const PATI_REGION = {
  latitude: -6.7,
  longitude: 111.05,
  latitudeDelta: 0.6,
  longitudeDelta: 0.6,
};

// 21 kecamatan di Kabupaten Pati
export const KECAMATAN: string[] = [
  'Batangan',
  'Cluwak',
  'Dukuhseti',
  'Gabus',
  'Gembong',
  'Gunungwungkal',
  'Jaken',
  'Jakenan',
  'Juwana',
  'Kayen',
  'Margorejo',
  'Margoyoso',
  'Pati',
  'Pucakwangi',
  'Sukolilo',
  'Tambakromo',
  'Tayu',
  'Tlogowungu',
  'Trangkil',
  'Wedarijaksa',
  'Winong',
];

export interface CommodityMeta {
  key: CommodityKey;
  label: string;
  color: string;
  icon: IconName;
}

export interface ConditionMeta {
  key: ConditionKey;
  label: string;
  color: string;
  soft: string;
  icon: IconName;
}

export const COMMODITIES: CommodityMeta[] = [
  { key: 'bandeng', label: 'Bandeng', color: '#1F77B4', icon: 'fish' },
  { key: 'udang_vaname', label: 'Udang Vaname', color: '#F28E2B', icon: 'water' },
  { key: 'udang_windu', label: 'Udang Windu', color: '#B6402B', icon: 'water' },
  { key: 'nila', label: 'Nila', color: '#59A14F', icon: 'fish' },
  { key: 'kepiting', label: 'Kepiting', color: '#8E5AA8', icon: 'bug' },
  { key: 'lainnya', label: 'Lainnya', color: '#7F8C8D', icon: 'ellipse' },
];

export const CONDITIONS: ConditionMeta[] = [
  { key: 'baik', label: 'Baik', color: '#2E9E6B', soft: '#E6F6EE', icon: 'checkmark-circle' },
  { key: 'perlu_perawatan', label: 'Perlu Perawatan', color: '#E0A100', soft: '#FFF5D6', icon: 'warning' },
  { key: 'tidak_aktif', label: 'Tidak Aktif', color: '#D64545', soft: '#FCEAEA', icon: 'close-circle' },
];

export const commodityOf = (key?: string): CommodityMeta =>
  COMMODITIES.find((c) => c.key === key) ?? COMMODITIES[COMMODITIES.length - 1];

export const conditionOf = (key?: string): ConditionMeta =>
  CONDITIONS.find((c) => c.key === key) ?? CONDITIONS[0];
