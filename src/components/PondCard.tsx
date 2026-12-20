import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '@/constants/theme';
import { commodityOf } from '@/constants/pati';
import { formatArea, timeAgo } from '@/utils/format';
import { CommodityBadge, ConditionBadge } from '@/components/Badges';
import type { Pond } from '@/types/pond';

interface Props {
  pond: Pond;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  showTime?: boolean;
}

/**
 * Kartu ringkas satu tambak. Bila onEdit/onDelete diberikan,
 * tombol ubah & hapus ditampilkan di sisi kanan.
 */
export default function PondCard({ pond, onPress, onEdit, onDelete, showTime }: Props) {
  const c = commodityOf(pond.commodity);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.icon, { backgroundColor: c.color + '1F' }]}>
        <Ionicons name={c.icon} size={24} color={c.color} />
      </View>

      <View style={styles.body}>
        <Text numberOfLines={1} style={styles.title}>
          {pond.name}
        </Text>
        <View style={styles.row}>
          <Ionicons name="location-outline" size={13} color={COLORS.muted} />
          <Text numberOfLines={1} style={styles.meta}>
            Kec. {pond.kecamatan} · {formatArea(pond.area)}
          </Text>
        </View>
        <View style={styles.row}>
          <CommodityBadge commodity={pond.commodity} />
          <ConditionBadge condition={pond.condition} />
        </View>
        {showTime && <Text style={styles.time}>{timeAgo(pond.createdAt)}</Text>}
      </View>

      {(onEdit || onDelete) && (
        <View style={styles.actions}>
          {!!onEdit && (
            <Pressable style={styles.actionBtn} onPress={onEdit} hitSlop={6}>
              <Ionicons name="create-outline" size={20} color={COLORS.primary} />
            </Pressable>
          )}
          {!!onDelete && (
            <Pressable
              style={[styles.actionBtn, { backgroundColor: COLORS.dangerSoft }]}
              onPress={onDelete}
              hitSlop={6}
            >
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </Pressable>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 5 },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  meta: { fontSize: 12, color: COLORS.muted, flexShrink: 1 },
  time: { fontSize: 11, color: COLORS.muted },
  actions: { gap: 8 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
