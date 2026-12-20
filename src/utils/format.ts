import type { Pond } from '@/types/pond';

export function formatDate(ts?: number): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return new Date(ts).toISOString();
  }
}

export function timeAgo(ts?: number): string {
  if (!ts) return '';
  const diff = Math.max(0, Date.now() - ts);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (diff < minute) return 'Baru saja';
  if (diff < hour) return `${Math.floor(diff / minute)} menit lalu`;
  if (diff < day) return `${Math.floor(diff / hour)} jam lalu`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} hari lalu`;
  return formatDate(ts);
}

export function formatArea(ha?: number): string {
  if (typeof ha !== 'number' || !Number.isFinite(ha)) return '-';
  return `${ha.toLocaleString('id-ID', { maximumFractionDigits: 2 })} ha`;
}

// Terima "1,5" maupun "1.5" dan kembalikan angka (atau NaN).
export function parseDecimal(text: string): number {
  return parseFloat(String(text || '').trim().replace(',', '.'));
}

export function hasValidCoords(p?: Partial<Pond> | null): p is Partial<Pond> & {
  latitude: number;
  longitude: number;
} {
  return (
    !!p &&
    typeof p.latitude === 'number' &&
    typeof p.longitude === 'number' &&
    Number.isFinite(p.latitude) &&
    Number.isFinite(p.longitude)
  );
}
