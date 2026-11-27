// A small seeded generator so a screenshot scene plays the same way every time
// it is opened with the same seed. Mulberry32: short, fast, and good enough for
// spawning obstacles and pickups.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one entry from an array with the seeded generator. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

/** A float between low and high with the seeded generator. */
export function range(rng, low, high) {
  return low + rng() * (high - low);
}
