import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { COMMODITIES, type CommodityMeta } from '@/constants/pati';
import { createPond, deletePond, subscribePonds, updatePond } from '@/services/pondService';
import type { Pond } from '@/types/pond';

interface Stats {
  total: number;
  totalArea: number;
  byCommodity: (CommodityMeta & { count: number })[];
}

interface PondsContextValue {
  ponds: Pond[];
  loading: boolean;
  error: Error | null;
  stats: Stats;
  addPond: typeof createPond;
  editPond: typeof updatePond;
  removePond: typeof deletePond;
}

const PondsContext = createContext<PondsContextValue | null>(null);

// Berlangganan data hanya saat ada pengguna login (uid tidak null),
// karena aturan database mewajibkan auth. Saat logout, data dikosongkan.
export function PondsProvider({ uid, children }: { uid: string | null; children: React.ReactNode }) {
  const [ponds, setPonds] = useState<Pond[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!uid) {
      setPonds([]);
      setError(null);
      setLoading(true);
      return;
    }
    const unsubscribe = subscribePonds(
      (list) => {
        setPonds(list);
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [uid]);

  const stats = useMemo<Stats>(() => {
    const byCommodity = COMMODITIES.map((c) => ({
      ...c,
      count: ponds.filter((p) => p.commodity === c.key).length,
    }));
    const totalArea = ponds.reduce((sum, p) => sum + (Number(p.area) || 0), 0);
    return { total: ponds.length, totalArea, byCommodity };
  }, [ponds]);

  const value = useMemo<PondsContextValue>(
    () => ({
      ponds,
      loading,
      error,
      stats,
      addPond: createPond,
      editPond: updatePond,
      removePond: deletePond,
    }),
    [ponds, loading, error, stats]
  );

  return <PondsContext.Provider value={value}>{children}</PondsContext.Provider>;
}

export function usePonds(): PondsContextValue {
  const ctx = useContext(PondsContext);
  if (!ctx) throw new Error('usePonds harus dipakai di dalam <PondsProvider>');
  return ctx;
}
