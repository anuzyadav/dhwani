// The physics of a round plate, kept apart from the page so it can be tested.
// Developed by Anuz Yadav, https://www.instagram.com/anuzz_yadu

/** Bessel function of the first kind, from its integral form. */
export function bessel(n, x) {
  const steps = 96;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const t = (Math.PI * (i + 0.5)) / steps;
    sum += Math.cos(n * t - x * Math.sin(t));
  }
  return sum / steps;
}

/** Where the slope of J_n is zero for the s-th time: the rim moves freely there. */
export function rimRoot(n, s) {
  const slope = (x) => bessel(n - 1, x) - bessel(n + 1, x);
  let found = 0;
  for (let x = n * 0.9 + 0.2; ; x += 0.05) {
    if (slope(x) * slope(x + 0.05) < 0 && ++found === s) {
      let [low, high] = [x, x + 0.05];
      for (let i = 0; i < 40; i++) {
        const mid = (low + high) / 2;
        if (slope(low) * slope(mid) <= 0) high = mid;
        else low = mid;
      }
      return (low + high) / 2;
    }
  }
}

/** Movement of the plate for a pattern with n diameters and s rings, as a size × size map. */
export function pattern(n, s, size) {
  const k = rimRoot(n, s);
  const map = new Float32Array(size * size);
  const radial = Array.from({ length: 512 }, (_, i) => bessel(n, (k * i) / 511));
  let peak = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (2 * x) / (size - 1) - 1;
      const v = (2 * y) / (size - 1) - 1;
      const r = Math.hypot(u, v);
      if (r > 1) continue;
      const value = radial[Math.round(r * 511)] * Math.cos(n * Math.atan2(v, u));
      map[y * size + x] = value;
      peak = Math.max(peak, Math.abs(value));
    }
  }
  for (let i = 0; i < map.length; i++) map[i] /= peak;
  return map;
}

// How a bronze bowl rings: pitch against the lowest note, loudness, seconds to fade.
export const PARTIALS = [
  { ratio: 1, gain: 0.55, fade: 14 },
  { ratio: 2.71, gain: 0.3, fade: 8 },
  { ratio: 5.1, gain: 0.12, fade: 4 },
  { ratio: 8.1, gain: 0.05, fade: 2 },
];

// Seven bowls, low to high. The second pair is a quieter pattern mixed in.
export const BOWLS = [
  { note: "C", pitch: 130.81, shape: [2, 3], blend: [6, 2] },
  { note: "D", pitch: 146.83, shape: [3, 3], blend: [9, 1] },
  { note: "E", pitch: 164.81, shape: [4, 3], blend: [0, 4] },
  { note: "G", pitch: 196.0, shape: [5, 3], blend: [10, 2] },
  { note: "A", pitch: 220.0, shape: [6, 3], blend: [0, 5] },
  { note: "C", pitch: 261.63, shape: [7, 4], blend: [14, 2] },
  { note: "D", pitch: 293.66, shape: [8, 4], blend: [0, 6] },
];
