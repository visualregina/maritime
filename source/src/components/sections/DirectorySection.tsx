import { useLayoutEffect, useRef, useState } from "react";
import type { DirectoryItem } from "@/content/maritime";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  items: DirectoryItem[];
  tone?: "white" | "muted";
};

type Lines = { xs: number[]; ys: number[]; gridTop: number; gridBottom: number; tail: number };

/**
 * "Our Directories" (CMS: logo + headline + subtext). Cells sit on a dotted grid that runs
 * edge to edge (Barberhauler lines + Cereal layout). Lines are measured from the rendered
 * cells, so they stay correct at 5 / 3 / 2 columns.
 */
export function DirectorySection({ id, eyebrow, title, description, items, tone = "white" }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const [lines, setLines] = useState<Lines | null>(null);
  const TAIL = 120; // empty dotted band under the last row, as in the design

  useLayoutEffect(() => {
    const measure = () => {
      const sec = sectionRef.current, grid = gridRef.current;
      if (!sec || !grid) return;
      const s = sec.getBoundingClientRect();
      const cells = [...grid.children].map((c) => c.getBoundingClientRect());
      if (!cells.length) return;
      const r = (v: number) => Math.round(v * 2) / 2;
      const xs = [...new Set(cells.flatMap((c) => [r(c.left - s.left), r(c.right - s.left)]))].sort((a, b) => a - b);
      const ys = [...new Set(cells.map((c) => r(c.bottom - s.top)))].sort((a, b) => a - b);
      const g = grid.getBoundingClientRect();
      setLines({ xs, ys, gridTop: r(g.top - s.top), gridBottom: r(g.bottom - s.top), tail: TAIL });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (gridRef.current) ro.observe(gridRef.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [items.length]);

  return (
    <section id={id} ref={sectionRef} className={cn("relative overflow-hidden", tone === "muted" ? "bg-[#fafafa]" : "bg-background")}>
      <div className="wrap page-x pt-[72px] lg:pt-[120px]">
        <div className="grid gap-6 pb-10 lg:grid-cols-[640px_1fr] lg:items-end lg:pb-[40px]">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="h-section mt-4 max-w-[640px]">{title}</h2>
          </div>
          <p className="max-w-[360px] text-[14px] leading-5 text-muted-foreground lg:justify-self-end">{description}</p>
        </div>
        <div className="h-px bg-[#0a0a0a]" />
        <ul ref={gridRef} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5" style={{ marginBottom: TAIL }}>
          {items.map((it) => (
            <li key={it.headline + it.logoUrl} className="flex min-h-[200px] min-w-0 flex-col items-center justify-between p-4 text-center sm:min-h-[220px] sm:p-6 lg:min-h-[258px]">
              {/* logo scales down to fit the cell, keeping its proportions */}
              <div className="flex h-[96px] w-full items-center justify-center">
                <img
                  src={it.logoUrl}
                  alt={it.headline}
                  loading="lazy"
                  onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
                  className="h-auto max-h-[72px] w-auto max-w-full object-contain mix-blend-multiply grayscale sm:max-h-[88px] sm:max-w-[min(140px,100%)]"
                />
              </div>
              <div className="mt-6">
                <p className="text-[14px] font-medium leading-5 text-[#0a0a0a]">{it.headline}</p>
                {it.subtext && <p className="text-[14px] leading-5 text-muted-foreground">{it.subtext}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {lines && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {/* header rule extensions + row lines, edge to edge */}
          <div className="dots-h absolute left-0 h-px" style={{ top: lines.gridTop - 1, width: lines.xs[0] }} />
          <div className="dots-h absolute right-0 h-px" style={{ top: lines.gridTop - 1, left: lines.xs[lines.xs.length - 1] }} />
          {lines.ys.map((y) => (
            <div key={"y" + y} className="dots-h absolute inset-x-0 h-px" style={{ top: y }} />
          ))}
          {lines.xs.map((x) => (
            <div key={"x" + x} className="dots-v absolute w-px" style={{ left: x, top: lines.gridTop, height: lines.gridBottom - lines.gridTop + lines.tail }} />
          ))}
        </div>
      )}
    </section>
  );
}
