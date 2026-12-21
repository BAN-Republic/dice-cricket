import { afterEach, describe, expect, it } from 'vitest';
import { mulberry32, rng, seed, setRng } from '../../src/core/rng';

afterEach(() => setRng());

describe('rng', () => {
  it('defaults to Math.random', () => {
    const real = Math.random;
    let calls = 0;
    Math.random = () => (calls++, 0.25);
    try {
      setRng(); // re-bind to the patched Math.random
      expect(rng()).toBe(0.25);
      expect(calls).toBe(1);
    } finally {
      Math.random = real;
    }
  });

  it('seed() gives the same stream every time', () => {
    seed(42);
    const a = Array.from({ length: 5 }, rng);
    seed(42);
    const b = Array.from({ length: 5 }, rng);
    expect(a).toEqual(b);
    seed(43);
    expect(Array.from({ length: 5 }, rng)).not.toEqual(a);
  });

  it('matches the reference mulberry32 sequence (harness must produce the same)', () => {
    // Pinned values: if these change, the harness and the engine have drifted apart.
    seed(1);
    expect(Array.from({ length: 3 }, rng)).toEqual([
      0.6270739405881613, 0.002735721180215478, 0.5274470399599522,
    ]);
  });

  it('stays in [0, 1)', () => {
    const r = mulberry32(123456789);
    for (let i = 0; i < 10_000; i++) {
      const x = r();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('setRng installs a custom generator', () => {
    setRng(() => 0.5);
    expect(rng()).toBe(0.5);
  });
});
