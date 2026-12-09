/** Small shared helpers for the 3D point-cloud scenes (same maths as the Figma artwork). */

export type Pt = [number, number];
export type P3 = [number, number, number];

/** Deterministic PRNG (Park–Miller), identical to the one used to build the Figma art. */
export function prng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Pinhole camera on a floor plane: X right, Y up, Z away from the viewer. */
export function camera(vpx: number, hor: number, f: number, ch: number) {
  return (X: number, Y: number, Z: number): Pt => [vpx + (f * X) / Z, hor + (f * (ch - Y)) / Z];
}

/** Hull of 2D points (monotone chain). */
export function hull(pts: Pt[]): Pt[] {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: Pt[] = [];
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}

export const polyArea = (pts: Pt[]) =>
  Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
