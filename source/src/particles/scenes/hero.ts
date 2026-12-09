/**
 * Hero: perspective grid + floor dots + a particle cargo ship.
 * Camera and ship placement match the Figma hero (design frame 1440 × 900):
 *   horizon 180, focal 800, eye height 30, ship at X −15 / Z 150, heading 24°.
 * `layout` maps the 1440 × 900 design frame into the canvas (scale + offset),
 * while the floor and grid always fill the full canvas width.
 */
import type { Dot, Scene } from "../engine";
import { camera, polyArea, prng, type P3, type Pt } from "../geometry";

export type HeroLayout = { s: number; ox: number; oy: number };

export function buildHero(w: number, h: number, L: HeroLayout): Scene {
  const { s, ox, oy } = L;
  const CH = 30;
  const VPX = ox + 720 * s, HOR = oy + 180 * s, F = 800 * s;
  const P = camera(VPX, HOR, F, CH);
  const rnd = prng(1709);
  const dots: Dot[] = [];
  const px = Math.max(0.75, Math.min(1, s)); // dot scale

  // ---- fades (same stops as the Figma "Sky", "Horizon fade" and "Bottom fade" layers)
  const sy0 = oy + 110 * s, sy1 = oy + 310 * s;
  const horizonWhite = (y: number) => {
    if (y <= sy0) return 1;
    const t = (y - sy0) / (sy1 - sy0);
    if (t >= 1) return 0;
    return t < 0.35 ? 1 - (0.2 * t) / 0.35 : 0.8 * (1 - (t - 0.35) / 0.65);
  };
  const by0 = oy + 440 * s, by1 = oy + 900 * s;
  const bottomWhite = (y: number) => 0.75 * Math.max(0, Math.min(1, (y - by0) / (by1 - by0)));
  const floorVis = (y: number) => (1 - horizonWhite(y)) * (1 - bottomWhite(y));
  const topVis = (y: number) => 1 - bottomWhite(y);

  const push = (p: Pt, a: number, size: number, drift = 0, vis = topVis) => {
    if (p[0] < -4 || p[0] > w + 4 || p[1] < -4 || p[1] > h + 4) return;
    const v = a * vis(p[1]);
    if (v > 0.01) dots.push({ x: p[0], y: p[1], s: size, a: v, drift });
  };

  // ---- floor dots (far / mid / near bands, as in Figma)
  const widthFactor = w / (1440 * s);
  const floorBand = (yA: number, yB: number, count: number, a: number, s0: number, s1: number) => {
    const n = Math.round(count * widthFactor);
    for (let i = 0; i < n; i++) {
      const y = oy + (yA + rnd() * (yB - yA)) * s;
      const Z = (F * CH) / (y - HOR);
      const x = rnd() * w;
      void Z;
      push([x, y], a, (s0 + rnd() * (s1 - s0)) * px, 0, floorVis);
    }
  };
  floorBand(223, 301, 623, 0.28, 1.0, 1.3);
  floorBand(300, 445, 147, 0.45, 1.3, 1.8);
  floorBand(447, 873, 55, 0.6, 1.8, 2.4);

  // ---- floating dots
  for (let i = 0, n = Math.round(202 * widthFactor); i < n; i++)
    push([rnd() * w, oy + (197 + rnd() * 400) * s], 0.35, (1.1 + rnd() * 0.7) * px, 2.2);

  // ---- ship
  const ya = (24 * Math.PI) / 180;
  const eu: P3 = [Math.cos(ya), 0, Math.sin(ya)], ev: P3 = [-Math.sin(ya), 0, Math.cos(ya)];
  const Sx = -15, Sz = 150;
  const Wd = (a: number, b: number, y: number): P3 => [Sx + a * eu[0] + b * ev[0], y, Sz + a * eu[2] + b * ev[2]];
  const P3 = (q: P3) => P(q[0], q[1], q[2]);

  const along = (pts: Pt[], sp: number, a: number, size: number, jitter = 0.25) => {
    let carry = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const A = pts[i], B = pts[i + 1];
      const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      if (!len) continue;
      let d = carry;
      while (d <= len) {
        const t = d / len;
        push([A[0] + (B[0] - A[0]) * t + (rnd() - 0.5) * jitter, A[1] + (B[1] - A[1]) * t + (rnd() - 0.5) * jitter], a, size);
        d += sp;
      }
      carry = d - len;
    }
  };
  /** Random dots on a 3D quad [tl, tr, br, bl] (top edge first). */
  const scatterQuad = (q: P3[], density: number, a: number, size: [number, number], weight = 1) => {
    const area = polyArea(q.map(P3));
    const n = Math.round(area * density);
    for (let i = 0; i < n; i++) {
      if (rnd() > weight) continue;
      const u = rnd(), v = rnd();
      const top: P3 = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u, q[0][2] + (q[1][2] - q[0][2]) * u];
      const bot: P3 = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u, q[3][2] + (q[2][2] - q[3][2]) * u];
      push(P3([top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v, top[2] + (bot[2] - top[2]) * v]), a, (size[0] + rnd() * (size[1] - size[0])) * px);
    }
  };

  type Face = { q: P3[]; n: P3; vis: boolean; i: number };
  const faces = (pts2: Pt[], top: number, depth: number, offA = 0) => {
    const Q = (u: number, v: number, wv: number) => Wd(u + offA, v, top - wv);
    const fr = pts2.map((p) => Q(p[0], p[1], 0)), bk = pts2.map((p) => Q(p[0], p[1], depth));
    const fs: Face[] = [];
    for (let i = 0; i < pts2.length; i++) {
      const A = pts2[i], B = pts2[(i + 1) % pts2.length];
      const du = B[0] - A[0], dv = B[1] - A[1], m = Math.hypot(du, dv);
      const n: P3 = [(eu[0] * dv) / m - (ev[0] * du) / m, 0, (eu[2] * dv) / m - (ev[2] * du) / m];
      const q = [fr[i], fr[(i + 1) % fr.length], bk[(i + 1) % bk.length], bk[i]];
      const c = q.reduce((acc, p) => [acc[0] + p[0] / 4, acc[1] + p[1] / 4, acc[2] + p[2] / 4] as P3, [0, 0, 0] as P3);
      fs.push({ q, n, i, vis: n[0] * -c[0] + n[2] * -c[2] > 1e-6 });
    }
    return { fs, fr, bk, topVisible: top < CH };
  };

  const edgeSp = 2.3, edgeA = 0.85, edgeS = 1.35 * px;

  // hull
  const bowA: Pt[] = [];
  for (let k = 0; k <= 14; k++) { const th = (k / 14) * Math.PI; bowA.push([-34 - 14 * Math.sin(th), 8 * Math.cos(th)]); }
  const hullPts: Pt[] = [[48, 7], [47, 8], ...bowA, [47, -8], [48, -7]];
  const H = faces(hullPts, 10, 10);
  for (const f of H.fs) if (f.vis) scatterQuad(f.q, 1 / 34, 0.4, [1.1, 1.6], 0.9);
  const deckPoly = H.fr.map(P3);
  // deck scatter (random point inside the deck polygon via rejection)
  {
    const xs = deckPoly.map((p) => p[0]), ys = deckPoly.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const inside = (x: number, y: number) => {
      let c = false;
      for (let i = 0, j = deckPoly.length - 1; i < deckPoly.length; j = i++) {
        const [xi, yi] = deckPoly[i], [xj, yj] = deckPoly[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    const n = Math.round(polyArea(deckPoly) / 170);
    for (let i = 0; i < n * 3 && i < 4000; i++) {
      const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
      if (inside(x, y) && rnd() < 0.34) push([x, y], 0.22, (1.0 + rnd() * 0.5) * px);
    }
  }
  along([...deckPoly, deckPoly[0]], edgeSp, edgeA, edgeS);
  for (const f of H.fs) if (f.vis) along([P3(f.q[3]), P3(f.q[2])], edgeSp, edgeA, edgeS);
  const vis = H.fs.filter((f) => f.vis);
  if (vis.length) {
    along([P3(vis[0].q[0]), P3(vis[0].q[3])], edgeSp, edgeA, edgeS);
    const last = vis[vis.length - 1];
    along([P3(last.q[1]), P3(last.q[2])], edgeSp, edgeA, edgeS);
  }

  // deck items
  type Box = { pts: Pt[]; offA: number; top: number; depth: number; tiers?: number; band?: [number, number] };
  const boxes: Box[] = [];
  const bays: [number, number][] = [[-27, 4], [-20.7, 5], [-14.4, 5], [-8.1, 4], [-1.8, 5], [4.5, 5], [10.8, 4], [17.1, 5], [23.4, 4]];
  for (const [a0, t] of bays) boxes.push({ pts: [[0, -7], [5.8, -7], [5.8, 7], [0, 7]], offA: a0, top: 10 + t * 2.6, depth: t * 2.6, tiers: t });
  boxes.push({ pts: [[0, -7.4], [9, -7.4], [9, 7.4], [0, 7.4]], offA: 33, top: 26, depth: 16, band: [22.6, 24.2] });
  boxes.push({ pts: [[0, -9.6], [5, -9.6], [5, 9.6], [0, 9.6]], offA: 33, top: 28.6, depth: 2.6, band: [26.6, 27.9] });
  boxes.push({ pts: [[0, -1.8], [3, -1.8], [3, 1.8], [0, 1.8]], offA: 43.2, top: 32.5, depth: 6.5 });

  const lerp3 = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  for (const b of boxes) {
    const B = faces(b.pts, b.top, b.depth, b.offA);
    const vf = B.fs.filter((f) => f.vis);
    // edges of visible faces + top outline
    for (const f of vf) {
      along([P3(f.q[0]), P3(f.q[1])], edgeSp, edgeA, edgeS);
      along([P3(f.q[3]), P3(f.q[2])], edgeSp, edgeA, edgeS);
      along([P3(f.q[0]), P3(f.q[3])], edgeSp, edgeA, edgeS);
      along([P3(f.q[1]), P3(f.q[2])], edgeSp, edgeA, edgeS);
    }
    if (B.topVisible) along([...B.fr.map(P3), P3(B.fr[0])], edgeSp, edgeA, edgeS);
    // faces (sparse) + seams
    for (const f of vf) {
      scatterQuad(f.q, 1 / 46, 0.32, [1.0, 1.4]);
      if (b.tiers) {
        for (let k = 1; k < b.tiers; k++) {
          const t = (k * 2.6) / b.depth;
          along([P3(lerp3(f.q[3], f.q[0], t)), P3(lerp3(f.q[2], f.q[1], t))], 2.6, 0.55, 1.15 * px);
        }
        along([P3(lerp3(f.q[0], f.q[1], 0.5)), P3(lerp3(f.q[3], f.q[2], 0.5))], 2.6, 0.55, 1.15 * px);
      }
      if (b.band) {
        const [y0, y1] = b.band;
        const t0 = (b.top - y1) / b.depth, t1 = (b.top - y0) / b.depth;
        for (const t of [t0, t1]) along([P3(lerp3(lerp3(f.q[0], f.q[3], t), lerp3(f.q[1], f.q[2], t), 0.06)), P3(lerp3(lerp3(f.q[0], f.q[3], t), lerp3(f.q[1], f.q[2], t), 0.94))], 2.1, 0.85, 1.2 * px);
        scatterQuad([lerp3(lerp3(f.q[0], f.q[3], t0), lerp3(f.q[1], f.q[2], t0), 0.06), lerp3(lerp3(f.q[0], f.q[3], t0), lerp3(f.q[1], f.q[2], t0), 0.94), lerp3(lerp3(f.q[0], f.q[3], t1), lerp3(f.q[1], f.q[2], t1), 0.94), lerp3(lerp3(f.q[0], f.q[3], t1), lerp3(f.q[1], f.q[2], t1), 0.06)], 1 / 5, 0.6, [1.0, 1.4]);
      }
    }
    if (B.topVisible) {
      const tq = B.fr;
      if (tq.length === 4) scatterQuad([tq[3], tq[2], tq[1], tq[0]], 1 / 80, 0.22, [1.0, 1.3]);
    }
  }
  // mast + stays
  along([P3(Wd(-40, 0, 10)), P3(Wd(-40, 0, 24))], 2, 0.85, 1.3 * px);
  along([P3(Wd(-40, 0, 24)), P3(Wd(-47, 0, 10.2))], 2.6, 0.42, 1.1 * px);
  along([P3(Wd(-40, 0, 24)), P3(Wd(-27, 0, 20.4))], 2.8, 0.3, 1.1 * px);

  // drift: dots lifting off the superstructure towards the right
  for (let i = 0; i < 210; i++) {
    const a = -27 + rnd() * 76, bOff = (rnd() * 2 - 1) * 7;
    const baseTop = a > 33 ? 28.6 : 10 + 2.6 * (4 + Math.round(rnd()));
    const p0 = P3(Wd(a, bOff, baseTop));
    const k = Math.pow(rnd(), 1.6);
    push([p0[0] + (8 + 150 * k) * s, p0[1] - (6 + 70 * k) * s * (0.4 + rnd())], 0.3 * (1 - 0.6 * k), (1.0 + rnd() * 0.6) * px, 3.5);
  }

  // ---- static grid (opacity 0.07, faded like the floor)
  const drawStatic = (ctx: CanvasRenderingContext2D, W: number, Hh: number) => {
    const zNear = (F * CH) / Math.max(1, Hh + 40 - HOR);
    const zFar = (F * CH) / (oy + 223 * s - HOR);
    const step = 5;
    ctx.save();
    ctx.strokeStyle = "rgba(10,10,10,0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    const xMax = ((Math.max(VPX, W - VPX) + 40) / F) * zFar;
    for (let X = -Math.ceil(xMax / step) * step; X <= xMax; X += step) {
      const a = P(X, 0, zNear), b = P(X, 0, zFar);
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
    }
    for (let Z = Math.ceil(zNear / step) * step; Z <= zFar; Z += step) {
      const y = P(0, 0, Z)[1] + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();
    // fade the grid out towards the horizon and the bottom (erase, keeps the canvas transparent)
    ctx.globalCompositeOperation = "destination-out";
    const g = ctx.createLinearGradient(0, sy0, 0, sy1);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.35, "rgba(0,0,0,0.8)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, sy0);
    ctx.fillStyle = g;
    ctx.fillRect(0, sy0, W, sy1 - sy0);
    const g2 = ctx.createLinearGradient(0, by0, 0, by1);
    g2.addColorStop(0, "rgba(0,0,0,0)");
    g2.addColorStop(1, "rgba(0,0,0,0.75)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, by0, W, Math.max(Hh, by1) - by0);
    ctx.restore();
  };

  return { dots, drawStatic, radius: 120 * Math.max(0.7, s), strength: 26 * Math.max(0.7, s) };
}
