import { useCallback, useEffect, useRef, useState } from "react";
import { whyUs } from "@/content/maritime";
import { asset, cn } from "@/lib/utils";
import { ParticleCanvas } from "@/particles/ParticleCanvas";
import { buildWhyUs } from "@/particles/scenes/whyUs";

/**
 * Why Us switcher (Mercury "Get started fast" pattern):
 * auto-advances every 6s, pauses on hover/focus, click or arrow keys to switch,
 * images crossfade (~400ms). Each illustration's dots move away from the pointer.
 */
export function WhyUsSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // progress + auto-advance
  useEffect(() => {
    if (paused || reduced) return;
    let raf = 0;
    const start = performance.now() - progress * whyUs.intervalMs;
    const tick = (t: number) => {
      const p = (t - start) / whyUs.intervalMs;
      if (p >= 1) {
        setProgress(0);
        setActive((a) => (a + 1) % whyUs.items.length);
        return;
      }
      setProgress(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, reduced]);

  const select = (i: number) => { setActive(i); setProgress(0); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); select((active + 1) % whyUs.items.length); }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); select((active - 1 + whyUs.items.length) % whyUs.items.length); }
  };

  return (
    <section id="why-us" className="bg-background">
      <div
        className="wrap page-x grid gap-10 py-16 lg:grid-cols-[520px_minmax(0,600px)] lg:justify-between lg:py-[120px]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="flex flex-col">
          <p className="eyebrow">{whyUs.eyebrow}</p>
          <h2 className="h-section mt-4 max-w-[520px]">{whyUs.title}</h2>

          <div className="mt-10 lg:mt-auto">
            {/* progress track */}
            <div className="relative h-px bg-border" aria-hidden>
              <div className="absolute inset-y-[-0.5px] left-0 h-[2px] bg-[#0a0a0a]" style={{ width: `${(reduced ? 1 : progress) * 100}%` }} />
            </div>
            <div role="tablist" aria-orientation="vertical" aria-label="Why us" onKeyDown={onKey}>
              {whyUs.items.map((it, i) => {
                const on = i === active;
                return (
                  <div key={it.title} className={cn(i > 0 && "border-t border-border")}>
                    <button
                      role="tab"
                      id={`why-tab-${i}`}
                      aria-selected={on}
                      aria-controls={`why-panel-${i}`}
                      tabIndex={on ? 0 : -1}
                      onClick={() => select(i)}
                      className="flex w-full items-center gap-3 py-6 text-left"
                    >
                      <span className={cn("size-1.5 rounded-full bg-[#0a0a0a] transition-opacity", on ? "opacity-100" : "opacity-0")} />
                      <span className={cn("text-[18px] leading-7 transition-colors", on ? "font-semibold text-[#0a0a0a]" : "font-normal text-muted-foreground hover:text-foreground")}>{it.title}</span>
                    </button>
                    <div
                      id={`why-panel-${i}`}
                      role="tabpanel"
                      aria-labelledby={`why-tab-${i}`}
                      className={cn("grid transition-[grid-template-rows,opacity] duration-400 ease-out", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
                    >
                      <ul className="flex flex-col gap-2 overflow-hidden pl-5">
                        {it.points.map((p) => (
                          <li key={p} className="text-[16px] leading-6 text-muted-foreground last:pb-6">{p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div ref={panelRef} className="relative aspect-[600/640] w-full overflow-hidden rounded-2xl">
          {whyUs.items.map((it, i) => (
            <WhyPanel key={it.title} scene={it.scene} image={asset(it.image)} alt={it.imageAlt} active={i === active} targetRef={panelRef} />
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyPanel({ scene, image, alt, active, targetRef }: { scene: "reliability" | "full-suite" | "fair-dealing"; image: string; alt: string; active: boolean; targetRef: React.RefObject<HTMLDivElement | null> }) {
  const build = useCallback((w: number, h: number) => buildWhyUs(scene, w, h), [scene]);
  return (
    <div className={cn("absolute inset-0 transition-opacity duration-[400ms] ease-out", active ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!active}>
      <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-contain" draggable={false} />
      <ParticleCanvas build={build} targetRef={targetRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
