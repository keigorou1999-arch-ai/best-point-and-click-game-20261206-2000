// A small seeded random number generator, so every painted brush stroke lands in the same place on
// every load and the screenshots are the same frame each time.

/** mulberry32: returns a function giving floats in [0, 1). */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A float in [min, max). */
export function range(rng, min, max) {
  return min + (max - min) * rng();
}

/** One item of a list. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
