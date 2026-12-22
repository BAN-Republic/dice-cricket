/**
 * Small helpers (from legacy). Every random draw goes through rng() in the same order as
 * legacy's Math.random(), so parity holds.
 */
import { rng } from './rng';

/** A random integer in [0, n). */
export const R = (n: number): number => Math.floor(rng() * n);
export const pick = <T>(a: readonly T[]): T => a[R(a.length)];
/** Balls → "overs.balls". */
export const ovs = (b: number): string => `${Math.floor(b / 6)}.${b % 6}`;
export const pl = (n: number, w: string): string => `${n} ${w}${n === 1 ? '' : 's'}`;
const SUF = ['th', 'st', 'nd', 'rd'];
export const ordinal = (n: number): string =>
  n + (SUF[((n % 100) - 20) % 10] || SUF[n % 100] || 'th');

export const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
/** Weighted pick: a key of `o` with probability proportional to its value. */
export function wpick(o: Record<string, number>): string {
  const t = Object.values(o).reduce((a, b) => a + b, 0);
  let r = rng() * t;
  for (const k in o) {
    r -= o[k];
    if (r < 0) return k;
  }
  return Object.keys(o)[0];
}
/** Surname for commentary: the last word, plus lower-case particles ("de Kock", "van der Dussen"). */
export const sn = (n: unknown): string => {
  const w = String(n).split(' ');
  let i = w.length - 1;
  while (i > 0 && /^[a-z]/.test(w[i - 1])) i--;
  return w.slice(i).join(' ');
};
