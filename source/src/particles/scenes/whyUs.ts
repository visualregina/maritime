/**
 * Why Us panels: the soft artwork is a static image; these builders add the interactive dots on top
 * (lighthouse body, Full suite rims, Fair dealing form bars, plus ambient dots).
 * Generators, cameras and seeds are the exact ones used to build the Figma artwork (600 × 640 frame),
 * so every dot lands where it was designed.
 */
import type { Dot, Scene } from "../engine";
import { camera, prng, type Pt } from "../geometry";
import { ART_DOTS, ART_LEVELS } from "./whyUsArt";

export type WhyScene = "reliability" | "full-suite" | "fair-dealing";
const DW = 600, DH = 640;
const PI = Math.PI;

type Raw = { x: number; y: number; s: number; a: number };

/** Map the ambient "Particles (hero)" alpha to the 4 Figma opacity layers. */
const LEVELS = [0.12, 0.22, 0.34, 0.5];
const nearest = (v: number) => LEVELS.reduce((b, l) => (Math.abs(l - v) < Math.abs(b - v) ? l : b), LEVELS[0]);

function ambient(seed: number, cam: [number, number, number, number], opt: { near: number; floor: [number, number]; floorN: number; zSize: number; skyN: number; skyH: number; skyA: number; beam?: { lamp: Pt; ang: number; half: number } }): Raw[] {
  const rnd = prng(seed);
  const P = camera(...cam);
  const out: Raw[] = [];
  if (opt.beam) {
    const { lamp, ang, half } = opt.beam;
    for (let i = 0; i < 34; i++) {
      const L = 60 + rnd() * 440, t = ang + (rnd() * 2 - 1) * half * 0.9;
      out.push({ x: lamp[0] + L * Math.cos(t), y: lamp[1] + L * Math.sin(t), s: 1.2 + rnd() * 1.1, a: nearest(0.5 - 0.38 * (L / 500)) });
    }
  }
  const [z0, zr] = opt.floor;
  for (let i = 0; i < opt.floorN; i++) {
    const Z = z0 + rnd() * zr, X = (rnd() * 2 - 1) * Z * opt.near;
    const p = P(X, 0, Z);
    if (p[1] > DH - 4 || p[0] < 6 || p[0] > DW - 6) continue;
    out.push({ x: p[0], y: p[1], s: Math.max(1.1, Math.min(2.6, opt.zSize / Z)), a: nearest(0.45 - (0.3 * (Z - z0)) / zr) });
  }
  for (let i = 0; i < opt.skyN; i++) {
    const x = 20 + rnd() * 560, y = (opt.beam ? 30 : 24) + rnd() * opt.skyH, s = 1.1 + rnd() * 0.9, a = 0.12 + rnd() * opt.skyA;
    out.push({ x, y, s, a: nearest(a) });
  }
  return out;
}

/** Lighthouse bands, door, windows, lens, roof and gallery — the "black parts" drawn as particles. */
function lighthouseParticles(): Raw[] {
  const rnd = prng(101);
  const P = camera(300, 390, 700, 14);
  const X0 = -14, Z0 = 110;
  const dX = X0 / Math.hypot(X0, Z0), dZ = Z0 / Math.hypot(X0, Z0);
  const f0 = Math.atan2(-dX, dZ);
  const A = PI + f0, Bf = 2 * PI + f0;
  const rAt = (Y: number) => 6.5 + ((4.6 - 6.5) * (Y - 2.4)) / (50 - 2.4);
  const R3 = (Y: number, r: number, t: number): [number, number, number] => [X0 + r * Math.cos(t), Y, Z0 + r * Math.sin(t)];
  const ringPt = (Y: number, r: number, t: number) => P(...R3(Y, r, t));
  const arcPts = (Y: number, r: number, a: number, b: number, n = 80) => { const o: Pt[] = []; for (let i = 0; i <= n; i++) o.push(ringPt(Y, r, a + ((b - a) * i) / n)); return o; };
  const shadeW = (t: number) => { const s = Math.max(0, Math.min(1, (t - (A + 0.3 * PI)) / (0.35 * PI))); let w = 0.22 + 0.78 * s; if (t > Bf - 0.07 * PI) w *= 0.75; return w; };
  const out: Raw[] = [];
  const put = (p: Pt, o: number, s: number) => { if (!p || p[0] < -2 || p[0] > DW + 2) return; out.push({ x: p[0], y: p[1], s, a: o }); };
  const along = (pts: Pt[], sp: number, o: number, s = 1.4, jitter = 0.25) => {
    let carry = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let d = carry;
      while (d <= len) { const t = d / len; put([a[0] + (b[0] - a[0]) * t + (rnd() - 0.5) * jitter, a[1] + (b[1] - a[1]) * t + (rnd() - 0.5) * jitter], o, s); d += sp; }
      carry = d - len;
    }
  };
  const scatter = (n: number, sample: () => [Pt, number], weight: boolean, levels: number[]) => {
    for (let i = 0; i < n; i++) { const [p, w] = sample(); if (rnd() > (weight ? w : 1)) continue; put(p, levels[Math.floor(rnd() * levels.length)], 1.05 + rnd() * 0.5); }
  };

  for (const [ya, yb] of [[14, 21], [32, 39]]) {
    along(arcPts(ya, rAt(ya), A, Bf), 2.3, 0.85);
    along(arcPts(yb, rAt(yb), A, Bf), 2.3, 0.85);
    along([ringPt(ya, rAt(ya), Bf - 0.002), ringPt(yb, rAt(yb), Bf - 0.002)], 2.4, 0.62);
    scatter(900, () => { const t = A + rnd() * (Bf - A), y = ya + rnd() * (yb - ya); return [ringPt(y, rAt(y) + 0.02, t), shadeW(t)]; }, true, [0.85, 0.62, 0.62, 0.42]);
  }
  const tf = A + 0.36 * PI;
  const opening = (ya: number, yb: number, hw: number, n: number) => {
    const r = (Y: number) => rAt(Y) + 0.03;
    along(arcPts(ya, r(ya), tf - hw, tf + hw, 12), 2.1, 0.85);
    along(arcPts(yb, r(yb), tf - hw, tf + hw, 12), 2.1, 0.85);
    along([ringPt(ya, r(ya), tf - hw), ringPt(yb, r(yb), tf - hw)], 2.1, 0.85);
    along([ringPt(ya, r(ya), tf + hw), ringPt(yb, r(yb), tf + hw)], 2.1, 0.85);
    scatter(n, () => { const t = tf - hw + rnd() * 2 * hw, y = ya + rnd() * (yb - ya); return [ringPt(y, r(y), t), 1]; }, false, [0.62, 0.42]);
  };
  opening(2.4, 7.4, 0.06 * PI, 70);
  opening(25, 28, 0.035 * PI, 18);
  opening(43, 46, 0.035 * PI, 18);
  // lens
  const Lb = 53.2, Lt = 56.4, Lr = 1.7;
  along(arcPts(Lb, Lr, A, Bf, 20), 2, 0.62); along(arcPts(Lt, Lr, A, Bf, 20), 2, 0.62);
  along([ringPt(Lb, Lr, A), ringPt(Lt, Lr, A)], 2, 0.62); along([ringPt(Lb, Lr, Bf), ringPt(Lt, Lr, Bf)], 2, 0.62);
  scatter(60, () => { const t = A + rnd() * (Bf - A), y = Lb + rnd() * (Lt - Lb); return [ringPt(y, Lr, t), shadeW(t)]; }, true, [0.62, 0.42]);
  // roof (cone)
  const RR = 4.5, Yr = 58, apex3: [number, number, number] = [X0, 63.2, Z0], apex = P(...apex3);
  along(arcPts(Yr, RR, A, Bf), 2.2, 0.85);
  along(arcPts(Yr, RR, Bf, A + 2 * PI), 2.6, 0.24);
  along([ringPt(Yr, RR, A), apex], 2.2, 0.85);
  along([ringPt(Yr, RR, Bf), apex], 2.2, 0.85);
  scatter(700, () => { const t = A + rnd() * (Bf - A), s = 1 - Math.sqrt(rnd()); const b = R3(Yr, RR, t); return [P(b[0] + (apex3[0] - b[0]) * s, b[1] + (apex3[1] - b[1]) * s, b[2] + (apex3[2] - b[2]) * s), shadeW(t)]; }, true, [0.85, 0.62, 0.62, 0.42]);
  along([apex, P(X0, 66.5, Z0)], 1.8, 0.85);
  put(P(X0, 66.6, Z0), 0.85, 2.2);
  // gallery
  const Gr = 6.6, Gb = 50, Gt = 51.8;
  along(arcPts(Gb, Gr, A, Bf), 2.2, 0.85);
  along(arcPts(Gt, Gr, A, Bf), 2.2, 0.85);
  along(arcPts(Gt, Gr, Bf, A + 2 * PI), 2.6, 0.42);
  along(arcPts(Gb, Gr, Bf, A + 2 * PI), 2.8, 0.24);
  along([ringPt(Gb, Gr, A), ringPt(Gt, Gr, A)], 2, 0.85); along([ringPt(Gb, Gr, Bf), ringPt(Gt, Gr, Bf)], 2, 0.85);
  scatter(520, () => { const t = A + rnd() * (Bf - A), y = Gb + rnd() * (Gt - Gb); return [ringPt(y, Gr, t), shadeW(t)]; }, true, [0.85, 0.62, 0.42]);
  scatter(260, () => { const t = rnd() * 2 * PI, rr = Gr * Math.sqrt(rnd()); return [ringPt(Gb, rr, t), 0.5]; }, true, [0.42, 0.24]);
  return out;
}

/**
 * Full suite rims and Fair dealing form bars: traced from the original art by
 * scripts/why_us_particles.py (which also removes those shapes from the base images).
 */
function artDots(scene: "full-suite" | "fair-dealing"): Raw[] {
  const bin = atob(ART_DOTS[scene]);
  const out: Raw[] = [];
  for (let i = 0; i + 5 < bin.length; i += 6) {
    const u16 = (j: number) => bin.charCodeAt(i + j) | (bin.charCodeAt(i + j + 1) << 8);
    const p = u16(4);
    out.push({ x: u16(0) / 20, y: u16(2) / 20, s: (p & 255) / 100, a: ART_LEVELS[p >> 8] });
  }
  return out;
}

let cache: Partial<Record<WhyScene, Raw[]>> = {};
function raw(scene: WhyScene): Raw[] {
  if (cache[scene]) return cache[scene]!;
  let r: Raw[];
  if (scene === "reliability") {
    const P = camera(300, 390, 700, 14);
    const lamp = P(-14, 54.8, 110);
    r = [...lighthouseParticles(), ...ambient(23, [300, 390, 700, 14], { near: 0.42, floor: [45, 200], floorN: 36, zSize: 110, skyN: 20, skyH: 330, skyA: 0.18, beam: { lamp, ang: -0.14, half: 0.12 } })];
  } else if (scene === "full-suite") {
    r = [...artDots("full-suite"), ...ambient(41, [300, 300, 640, 13], { near: 0.45, floor: [30, 190], floorN: 40, zSize: 80, skyN: 26, skyH: 250, skyA: 0.2 })];
  } else {
    r = [...artDots("fair-dealing"), ...ambient(77, [300, 300, 620, 18], { near: 0.45, floor: [34, 190], floorN: 40, zSize: 80, skyN: 24, skyH: 250, skyA: 0.2 })];
  }
  cache = { ...cache, [scene]: r };
  return r;
}

/** Scene in CSS pixels for a canvas of w × h showing the 600 × 640 artwork scaled to fit. */
export function buildWhyUs(scene: WhyScene, w: number, h: number): Scene {
  const k = Math.min(w / DW, h / DH);
  const ox = (w - DW * k) / 2, oy = (h - DH * k) / 2;
  const dots: Dot[] = raw(scene).map((d) => ({ x: ox + d.x * k, y: oy + d.y * k, s: Math.max(0.9, d.s * Math.max(k, 0.85)), a: d.a, drift: 0.8 }));
  return { dots, radius: 90 * Math.max(0.75, k), strength: 20 * Math.max(0.75, k), color: "#111111" };
}
