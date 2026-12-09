/**
 * ParticleField — draws square "dots" on a canvas and pushes them away from the pointer.
 *
 * - Each dot has a home position; a spring pulls it back once the pointer leaves.
 * - The field only animates while something is moving (or idle drift is on and the canvas is visible).
 * - Static art (grid lines, fades) is rendered once per resize into an offscreen canvas.
 * - prefers-reduced-motion: dots render statically, no repulsion and no drift.
 */

export type Dot = {
  x: number; // home position, CSS px
  y: number;
  s: number; // square size, CSS px
  a: number; // opacity 0..1
  drift?: number; // idle drift amplitude in CSS px (optional)
};

export type Scene = {
  dots: Dot[];
  /** Draw anything that never moves (grid lines etc.). Called once per resize. */
  drawStatic?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  /** Repulsion radius and push distance in CSS px. */
  radius?: number;
  strength?: number;
  color?: string;
};

export type SceneBuilder = (w: number, h: number) => Scene;

type Options = {
  /** Element that receives pointer events (defaults to the canvas' parent). */
  target?: HTMLElement | null;
  idleDrift?: boolean;
};

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export class ParticleField {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private build: SceneBuilder;
  private target: HTMLElement;
  private idleDrift: boolean;

  private w = 0;
  private h = 0;
  private dpr = 1;
  private staticLayer: HTMLCanvasElement | null = null;
  private color = "#0a0a0a";
  private radius = 110;
  private strength = 26;

  private n = 0;
  private hx = new Float32Array(0);
  private hy = new Float32Array(0);
  private sz = new Float32Array(0);
  private dx = new Float32Array(0);
  private dy = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  private amp = new Float32Array(0);
  private ph = new Float32Array(0);
  private buckets: { a: number; idx: Uint32Array }[] = [];

  private px = -1e6;
  private py = -1e6;
  private pointerIn = false;
  private raf = 0;
  private visible = true;
  private still = reducedMotion();
  private ro: ResizeObserver;
  private io: IntersectionObserver;

  constructor(canvas: HTMLCanvasElement, build: SceneBuilder, opts: Options = {}) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas not supported");
    this.ctx = ctx;
    this.build = build;
    this.target = opts.target ?? (canvas.parentElement as HTMLElement);
    this.idleDrift = !!opts.idleDrift && !this.still;

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.kick();
    });
    this.io.observe(canvas);

    if (!this.still) {
      this.target.addEventListener("pointermove", this.onMove, { passive: true });
      this.target.addEventListener("pointerdown", this.onMove, { passive: true });
      this.target.addEventListener("pointerleave", this.onLeave);
      this.target.addEventListener("pointercancel", this.onLeave);
    }
    this.resize();
  }

  /** Rebuild the scene (e.g. when content or layout inputs change). */
  rebuild(build?: SceneBuilder) {
    if (build) this.build = build;
    this.resize();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.io.disconnect();
    this.target.removeEventListener("pointermove", this.onMove);
    this.target.removeEventListener("pointerdown", this.onMove);
    this.target.removeEventListener("pointerleave", this.onLeave);
    this.target.removeEventListener("pointercancel", this.onLeave);
  }

  private onMove = (e: PointerEvent) => {
    const r = this.canvas.getBoundingClientRect();
    this.px = e.clientX - r.left;
    this.py = e.clientY - r.top;
    this.pointerIn = true;
    this.kick();
  };

  private onLeave = () => {
    this.pointerIn = false;
    this.px = this.py = -1e6;
    this.kick();
  };

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);

    const scene = this.build(w, h);
    this.color = scene.color ?? "#0a0a0a";
    this.radius = scene.radius ?? 110;
    this.strength = scene.strength ?? 26;

    // static layer
    if (scene.drawStatic) {
      const off = document.createElement("canvas");
      off.width = this.canvas.width;
      off.height = this.canvas.height;
      const octx = off.getContext("2d")!;
      octx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      scene.drawStatic(octx, w, h);
      this.staticLayer = off;
    } else this.staticLayer = null;

    // dots → typed arrays, grouped by opacity so fillStyle/alpha changes are rare
    const dots = scene.dots;
    const n = dots.length;
    this.n = n;
    this.hx = new Float32Array(n);
    this.hy = new Float32Array(n);
    this.sz = new Float32Array(n);
    this.dx = new Float32Array(n);
    this.dy = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.amp = new Float32Array(n);
    this.ph = new Float32Array(n);
    const groups = new Map<number, number[]>();
    for (let i = 0; i < n; i++) {
      const d = dots[i];
      this.hx[i] = d.x;
      this.hy[i] = d.y;
      this.sz[i] = d.s;
      this.amp[i] = this.idleDrift ? d.drift ?? 0 : 0;
      this.ph[i] = (i * 2.399963) % (Math.PI * 2);
      const a = Math.round(Math.max(0, Math.min(1, d.a)) * 50) / 50;
      if (a <= 0) continue;
      const g = groups.get(a);
      if (g) g.push(i);
      else groups.set(a, [i]);
    }
    this.buckets = [...groups.entries()].sort((p, q) => p[0] - q[0]).map(([a, idx]) => ({ a, idx: Uint32Array.from(idx) }));
    this.draw(performance.now());
    this.kick();
  }

  private kick() {
    if (this.still || this.raf) return;
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (t: number) => {
    this.raf = 0;
    const moving = this.step();
    this.draw(t);
    if (moving || this.pointerIn || (this.idleDrift && this.visible)) this.raf = requestAnimationFrame(this.tick);
  };

  /** Spring physics. Returns true while any dot is still away from home. */
  private step(): boolean {
    const { n, hx, hy, dx, dy, vx, vy } = this;
    const R = this.radius, R2 = R * R, S = this.strength;
    const px = this.px, py = this.py;
    const k = 0.11, damp = 0.8;
    let maxOff = 0;
    for (let i = 0; i < n; i++) {
      let tx = 0, ty = 0;
      const rx = hx[i] - px, ry = hy[i] - py;
      const d2 = rx * rx + ry * ry;
      if (d2 < R2 && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const f = 1 - d / R;
        const push = f * f * S;
        tx = (rx / d) * push;
        ty = (ry / d) * push;
      }
      vx[i] = (vx[i] + (tx - dx[i]) * k) * damp;
      vy[i] = (vy[i] + (ty - dy[i]) * k) * damp;
      dx[i] += vx[i];
      dy[i] += vy[i];
      const off = Math.abs(dx[i]) + Math.abs(dy[i]) + Math.abs(vx[i]) + Math.abs(vy[i]);
      if (off > maxOff) maxOff = off;
    }
    return maxOff > 0.02;
  }

  private draw(t: number) {
    const { ctx, w, h, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (this.staticLayer) {
      ctx.globalAlpha = 1;
      ctx.drawImage(this.staticLayer, 0, 0, w, h);
    }
    ctx.fillStyle = this.color;
    const time = t * 0.00045;
    const { hx, hy, dx, dy, sz, amp, ph } = this;
    for (const b of this.buckets) {
      ctx.globalAlpha = b.a;
      const idx = b.idx;
      for (let j = 0; j < idx.length; j++) {
        const i = idx[j];
        const s = sz[i];
        let x = hx[i] + dx[i], y = hy[i] + dy[i];
        if (amp[i]) {
          x += Math.sin(time + ph[i]) * amp[i];
          y += Math.cos(time * 0.8 + ph[i] * 1.3) * amp[i] * 0.6;
        }
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }
}
