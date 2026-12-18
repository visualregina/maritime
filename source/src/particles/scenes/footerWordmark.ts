import type { Dot, Scene } from "../engine";
import { prng } from "../geometry";
import { WORDMARK, WORDMARK_PATHS } from "./footerWordmarkData";

/**
 * Footer wordmark: "Maritime Clinic" drawn as dots along the letter outlines (Figma Option A,
 * dotted stroke 1 on / 2 off at 3px weight). The lower part fades out the way the Figma
 * progressive blur does, and the dots move away from the pointer like the hero.
 */

const STEP = 3; // design units between dots along the outline (matches the 1 + 2 dash)
let cache: { x: number; y: number }[] | null = null;

/** Points along every outline, in Figma units relative to the wordmark group. */
function outlinePoints() {
  if (cache) return cache;
  const pts: { x: number; y: number }[] = [];
  if (typeof document === "undefined") return pts;
  // getPointAtLength needs the path in the document in some browsers
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  svg.style.visibility = "hidden";
  document.body.appendChild(svg);
  for (const p of WORDMARK_PATHS) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
    el.setAttribute("d", p.d);
    svg.appendChild(el);
    const len = el.getTotalLength();
    for (let l = STEP / 2; l < len; l += STEP) {
      const q = el.getPointAtLength(l);
      pts.push({ x: p.x + q.x, y: p.y + q.y });
    }
  }
  svg.remove();
  cache = pts;
  return pts;
}

/** Canvas height for a given width (the Figma frame is 1440 x 244). */
export const wordmarkHeight = (w: number) => Math.round((w * WORDMARK.frameH) / WORDMARK.frameW);

export function buildFooterWordmark(w: number, h: number, color: string): Scene {
  const s = w / WORDMARK.frameW;
  const ox = WORDMARK.x * s;
  const oy = WORDMARK.y * s;
  const pts = outlinePoints();
  // keep at least ~2.2px between dots on small screens
  const every = Math.max(1, Math.round(2.2 / (STEP * s)));
  const size = Math.max(1.1, 1.6 * s);
  const rnd = prng(31);
  const dots: Dot[] = [];
  for (let i = 0; i < pts.length; i += every) {
    const p = pts[i];
    const x = ox + p.x * s;
    const y = oy + p.y * s;
    if (y > h + 2 || x < -4 || x > w + 4) continue;
    // top ~30% of the letters stays crisp, then fades toward the bottom (Figma progressive blur)
    const t = p.y / WORDMARK.h;
    const fade = t <= 0.3 ? 1 : Math.max(0, 1 - 0.85 * Math.pow((t - 0.3) / 0.7, 1.1));
    const sparkle = 0.75 + rnd() * 0.5;
    const a = Math.round(Math.min(1, 0.26 * fade * sparkle) * 20) / 20; // few opacity levels = fast drawing
    if (a <= 0) continue;
    dots.push({ x, y, s: size * (t > 0.6 ? 1.15 : 1), a });
  }
  return { dots, color, radius: Math.max(60, 96 * s), strength: Math.max(14, 24 * s) };
}
