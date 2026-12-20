import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { commodityOf, conditionOf } from '@/constants/pati';

export function CommodityBadge({ commodity }: { commodity?: string }) {
  const c = commodityOf(commodity);
  return (
    <View style={[styles.badge, { backgroundColor: c.color + '1F' }]}>
      <View style={[styles.dot, { backgroundColor: c.color }]} />
      <Text style={[styles.text, { color: c.color }]}>{c.label}</Text>
    </View>
  );
}

export function ConditionBadge({ condition }: { condition?: string }) {
  const c = conditionOf(condition);
  return (
    <View style={[styles.badge, { backgroundColor: c.soft }]}>
      <Ionicons name={c.icon} size={12} color={c.color} />
      <Text style={[styles.text, { color: c.color }]}>{c.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontSize: 12, fontWeight: '700' },
});
