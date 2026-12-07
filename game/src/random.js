// The Last Lighthouse — a tiny deterministic seeded random source.
// Mulberry32: small, fast, and perfectly repeatable for a given seed, so the
// painted background, the wave shimmer and the dust motes look the same on
// every run and in every screenshot.

export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value in [min, max) from a random source.
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

// Pick an integer in [min, max] inclusive from a random source.
export function rangeInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// True with probability p (0..1) — for rare ambient events.
export function chance(rng, p) {
  return rng() < p;
}
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A stable per-seed jitter helper: returns a function that hands out the
// same pseudo-random offsets every time it is called with the same index.
export function jitterTable(seed, count, spread) {
  const rng = createRandom(seed);
  const table = [];
  for (let i = 0; i < count; i += 1) {
    table.push({ dx: (rng() - 0.5) * spread, dy: (rng() - 0.5) * spread, a: 0.5 + rng() * 0.5 });
  }
  return table;
}
