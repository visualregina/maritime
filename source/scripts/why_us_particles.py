"""
Why Us art -> particles (Full suite rims, Fair dealing form bars).

Reads the original 2x renders in assets-src/, removes the shapes that become particles,
writes the new base images to public/images/why-us/*.webp, and writes the dot data to
src/particles/scenes/whyUsArt.ts. Run from the project root:

    python3 scripts/why_us_particles.py

Needs numpy, scipy, pillow and opencv-python.
"""
import base64
import struct
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src"
OUT_IMG = ROOT / "public/images/why-us"
OUT_TS = ROOT / "src/particles/scenes/whyUsArt.ts"
K = 2.0  # source pixels per design pixel (art is 600 x 640 at 2x)
rng = np.random.default_rng(7)


def load(name):
    im = np.asarray(Image.open(SRC / f"why-{name}@2x.png").convert("RGBA")).astype(np.float32)
    a = im[..., 3]
    lum = 0.299 * im[..., 0] + 0.587 * im[..., 1] + 0.114 * im[..., 2]
    over_white = lum * a / 255 + 255 * (1 - a / 255)
    return im, a, lum, over_white


def erase(im, mask, radius):
    """Inpaint RGB and alpha under the mask so the shape disappears into what surrounds it."""
    m = mask.astype(np.uint8) * 255
    rgb = cv2.inpaint(np.ascontiguousarray(im[..., :3].clip(0, 255).astype(np.uint8)), m, radius, cv2.INPAINT_TELEA)
    al = cv2.inpaint(np.ascontiguousarray(im[..., 3].clip(0, 255).astype(np.uint8)), m, radius, cv2.INPAINT_TELEA)
    return np.dstack([rgb, al])


def spaced(points, gap):
    """Greedy thinning so no two kept points are closer than `gap` (same units as points)."""
    keep, grid = [], {}
    for p in points:
        cx, cy = int(p[0] // gap), int(p[1] // gap)
        ok = True
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for q in grid.get((cx + dx, cy + dy), ()):
                    if (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 < gap * gap:
                        ok = False
                        break
                if not ok:
                    break
            if not ok:
                break
        if ok:
            keep.append(p)
            grid.setdefault((cx, cy), []).append(p)
    return keep


# ---------------------------------------------------------------- Full suite: grey rims
def full_suite():
    im, a, lum, W = load("full-suite")
    hard = (a > 190) & (lum < 238) & (lum > 120)
    lab, n = ndi.label(hard)
    sizes = ndi.sum(hard, lab, range(1, n + 1))
    comps = sorted([i + 1 for i in range(n) if sizes[i] > 800], key=lambda i: -sizes[i - 1])  # near -> far
    # per disc: soft-edge grow (px at 2x), edge alpha, fill alphas, fill density (dots per design px^2)
    styles = [(3, 0.62, [0.42, 0.34, 0.34, 0.24], 0.42), (4, 0.42, [0.34, 0.24, 0.24], 0.36), (7, 0.34, [0.24, 0.12], 0.30)]
    dots, erase_mask = [], np.zeros_like(hard)
    for ci, (grow, edge_a, fill_a, dens) in zip(comps, styles):
        core = lab == ci
        region = ndi.binary_dilation(core, iterations=grow)
        erase_mask |= ndi.binary_dilation(core, iterations=grow + 2)
        ink = (255 - W).clip(0, 255) * region
        ref = np.percentile(ink[core], 90)
        # outline: both arcs of the crescent
        edge = core & ~ndi.binary_erosion(core, iterations=1)
        ys, xs = np.nonzero(edge)
        order = rng.permutation(len(xs))
        pts = [(xs[i] / K, ys[i] / K) for i in order]
        for x, y in spaced(pts, 2.3):
            dots.append((x + rng.normal(0, 0.15), y + rng.normal(0, 0.15), 1.3 + rng.random() * 0.2, edge_a))
        # fill: random stipple weighted by how grey the rim is there
        ys, xs = np.nonzero(region)
        area = len(xs) / (K * K)
        for _ in range(int(area * dens)):
            j = rng.integers(len(xs))
            w = min(1.0, ink[ys[j], xs[j]] / ref)
            if rng.random() > w:
                continue
            dots.append((xs[j] / K + rng.random() / K, ys[j] / K + rng.random() / K, 1.05 + rng.random() * 0.5, fill_a[rng.integers(len(fill_a))]))
    base = erase(im, erase_mask, 6)
    return base, dots


# ---------------------------------------------------------------- Fair dealing: form bars
# The confirmation pill sits in front of the paper: capsule in source px (2x).
PILL = (635, 904, 1027, 1015)
PILL_REF_X = 772  # a clean column of the pill's top edge, over the paper


def in_pill(x, y, pad=0.0):
    x0, y0, x1, y1 = PILL
    r = (y1 - y0) / 2
    cy = (y0 + y1) / 2
    cx = min(max(x, x0 + r), x1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= (r + pad) ** 2


def fair_dealing():
    im, a, lum, W = load("fair-dealing")
    bg = ndi.grey_closing(W, size=(71, 71))  # wider than the avatar / check circles, so they read as solid shapes
    ink = (bg - W).clip(0, 255)
    solid = ndi.binary_opening(ink > 10, structure=np.ones((5, 5)))  # drops grid lines, dotted rules, card edges
    lab, n = ndi.label(solid)
    dots, erase_mask = [], np.zeros_like(solid)
    under_pill = np.zeros_like(solid)  # erased paper lines that the pill covers
    yy, xx = np.mgrid[0 : solid.shape[0], 0 : solid.shape[1]]
    pill_area = np.vectorize(lambda x, y: in_pill(x, y, 3))(xx[850:1070, 580:1080], yy[850:1070, 580:1080])
    pill_mask = np.zeros_like(solid)
    pill_mask[850:1070, 580:1080] = pill_area
    for i, o in enumerate(ndi.find_objects(lab)):
        comp = lab[o] == i + 1
        ys, xs = np.nonzero(comp)
        if len(xs) < 120:
            continue
        # principal axis -> length and thickness of the shape
        ys = ys + o[0].start
        xs = xs + o[1].start
        cx, cy = xs.mean(), ys.mean()
        cov = np.cov(np.vstack([xs - cx, ys - cy]))
        evals, evecs = np.linalg.eigh(cov)
        ux, uy = evecs[:, 1]
        if ux < 0:
            ux, uy = -ux, -uy
        u = (xs - cx) * ux + (ys - cy) * uy
        v = -(xs - cx) * uy + (ys - cy) * ux
        length, thick = u.max() - u.min(), v.max() - v.min()
        fill = len(xs) / max(1.0, (length + 1) * (thick + 1))
        if length < 2.5 * thick or thick > 30 or fill < 0.6:  # circles, arcs and check marks stay solid
            continue
        full = np.zeros_like(solid)
        full[ys, xs] = True
        on_pill = in_pill(cx, cy, -20)  # the pill's own lines; everything else is paper behind it
        soft = ndi.binary_dilation(full, iterations=3) & (ink > 6)
        grow = ndi.binary_dilation(full, iterations=5)
        if not on_pill and (grow & pill_mask).any():
            soft &= ~pill_mask  # the pill covers paper dots (the art showed this line through the frosted pill)
            grow = ndi.binary_dilation(full, iterations=10)  # also catch its tips around the pill's curved edge
            under_pill |= grow
        erase_mask |= grow
        peak = np.percentile(ink[full], 90)
        if peak > 170:
            lvl, keep, size = [0.85, 0.85, 0.62], 1.0, 1.4
        elif peak > 80:
            lvl, keep, size = [0.62, 0.62, 0.42], 1.0, 1.3
        elif peak > 45:
            lvl, keep, size = [0.42, 0.42, 0.34], 1.0, 1.3
        else:
            lvl, keep, size = [0.24, 0.24, 0.12], 0.9, 1.2
        # rows of dots along the bar's own slant, like the dotted rules on the card
        step = 2.3 * K
        u0, u1 = u.min() - 2, u.max() + 2
        v0, v1 = v.min() - 2, v.max() + 2
        for vv in np.arange(v0 + (v1 - v0) % step / 2, v1, step):
            for uu in np.arange(u0 + (u1 - u0) % step / 2, u1, step):
                px = cx + uu * ux - vv * uy
                py = cy + uu * uy + vv * ux
                ix, iy = int(round(px)), int(round(py))
                if not (0 <= iy < soft.shape[0] and 0 <= ix < soft.shape[1]) or not soft[iy, ix]:
                    continue
                w = ink[iy, ix] / peak
                if w < 0.45 or rng.random() > keep:
                    continue
                a_ = lvl[0] if w > 0.7 else lvl[2]
                if rng.random() < 0.15:
                    a_ = lvl[1]
                j = 0.1 * K
                dots.append(((px + rng.normal(0, j)) / K, (py + rng.normal(0, j)) / K, size + rng.random() * 0.15, a_))
    base = erase(im, erase_mask, 4).astype(np.float32)
    # Rebuild the pill's edge where an erased line crossed it: copy a clean slice of the same edge
    # (column PILL_REF_X, also over the paper) by depth from the pill's outline, so the outline and
    # its soft inner shading continue unbroken around the curve.
    x0, y0, x1, y1 = PILL
    r, cyp = (y1 - y0) / 2, (y0 + y1) / 2
    ref = im[:, PILL_REF_X].astype(np.float32)
    for y, x in zip(*np.nonzero(under_pill)):
        cxp = min(max(x, x0 + r), x1 - r)
        depth = r - np.hypot(x - cxp, y - cyp)  # 0 on the outline, > 0 inside the pill
        if -12 <= depth <= 30:  # the reference column is clean down to the pill's own lines
            t = y0 + depth
            i = int(np.floor(t)); f = t - i
            base[y, x] = ref[i] * (1 - f) + ref[i + 1] * f
    return base, dots


LEVELS = [0.12, 0.24, 0.34, 0.42, 0.62, 0.85]


def pack(dots):
    buf = bytearray()
    for x, y, s, a_ in dots:
        if not (0 <= x < 600 and 0 <= y < 640):
            continue
        ai = min(range(len(LEVELS)), key=lambda k: abs(LEVELS[k] - a_))
        buf += struct.pack("<HHH", int(round(x * 20)), int(round(y * 20)), (ai << 8) | int(round(min(s, 2.55) * 100)))
    return base64.b64encode(bytes(buf)).decode()


def main():
    out = {}
    for name, fn in (("full-suite", full_suite), ("fair-dealing", fair_dealing)):
        base, dots = fn()
        Image.fromarray(base.astype(np.uint8), "RGBA").save(OUT_IMG / f"{name}@2x.webp", quality=90, method=6)
        Image.fromarray(base.astype(np.uint8), "RGBA").save(f"/tmp/wu/{name}-base.png")
        out[name] = pack(dots)
        print(name, len(dots), "dots")
    lines = [
        "/* Generated by scripts/why_us_particles.py — do not edit by hand. */",
        "/** Packed dots in Why Us design px (600 x 640): uint16 x*20, uint16 y*20, uint16 (alphaIndex << 8 | size*100), little-endian. */",
        f"export const ART_LEVELS = {LEVELS};",
        "export const ART_DOTS: Record<\"full-suite\" | \"fair-dealing\", string> = {",
        *[f'  "{k}": "{v}",' for k, v in out.items()],
        "};",
        "",
    ]
    OUT_TS.write_text("\n".join(lines))


if __name__ == "__main__":
    main()
