import { OpStatus, Verdict } from './contract';

export function shortAddress(addr: string | null | undefined, size = 4): string {
  if (!addr) return '';
  const a = String(addr);
  if (a.length <= size * 2 + 2) return a;
  return `${a.slice(0, size + 2)}...${a.slice(-size)}`;
}

export function formatFigure(n: number): string {
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-US').format(Math.round(n));
}

export function sameAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  return a.toLowerCase() === b.toLowerCase();
}

export interface ColorMeta {
  color: string;
  label: string;
}

export const VERDICT_META: Record<Exclude<Verdict, ''>, ColorMeta> = {
  SUCCESS: { color: 'var(--success)', label: 'Job Pulled' },
  PARTIAL: { color: 'var(--caution)', label: 'Shaky' },
  FAILURE: { color: 'var(--alarm)', label: 'Busted' },
};

export function verdictMeta(v: Verdict): ColorMeta {
  if (v === 'SUCCESS' || v === 'PARTIAL' || v === 'FAILURE') return VERDICT_META[v];
  return { color: 'var(--muted)', label: 'Unrun' };
}

export const STATUS_META: Record<OpStatus, ColorMeta> = {
  OPEN: { color: 'var(--caution)', label: 'Open Table' },
  RUN: { color: 'var(--stamp)', label: 'Simulated' },
};

// A deterministic small rotation per case so the corkboard looks pinned by hand.
export function tiltFor(seed: string, spread = 4): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  const r = (Math.abs(h) % 1000) / 1000; // 0..1
  return Math.round((r * 2 - 1) * spread * 10) / 10;
}

export function oddsColor(odds: number): string {
  if (odds >= 66) return 'var(--success)';
  if (odds >= 33) return 'var(--caution)';
  return 'var(--alarm)';
}
