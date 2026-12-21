/**
 * Single source of randomness for the game.
 *
 * Every `Math.random()` in the legacy code becomes `rng()` here, one-for-one and
 * in the same order — that is what lets the parity suite compare the new engine
 * ball-by-ball against seeded runs of `legacy/harness.html`.
 *
 * Default: plain `Math.random` (real play is unchanged).
 * Tests:   `seed(n)` switches to mulberry32 — the exact same generator the
 *          harness installs over `Math.random`, so the same seed gives the
 *          same stream on both sides.
 */

export type RandomFn = () => number;

/** mulberry32 — must stay byte-identical to the copy in legacy/harness.html. */
export function mulberry32(a: number): RandomFn {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let current: RandomFn = Math.random;

/** A float in [0, 1). Drop-in replacement for `Math.random()`. */
export function rng(): number {
  return current();
}

/** Switch to a deterministic stream seeded with `n` (32-bit). */
export function seed(n: number): void {
  current = mulberry32(n >>> 0);
}

/** Replace the generator (tests). Pass nothing to go back to `Math.random`. */
export function setRng(fn: RandomFn = Math.random): void {
  current = fn;
}
