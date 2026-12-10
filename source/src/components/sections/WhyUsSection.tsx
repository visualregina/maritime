import { useCallback, useEffect, useRef, useState } from "react";
import { whyUs } from "@/content/maritime";
import { asset, cn } from "@/lib/utils";
import { ParticleCanvas } from "@/particles/ParticleCanvas";
import { buildWhyUs } from "@/particles/scenes/whyUs";

const DESKTOP = "(min-width: 1024px)"; // Tailwind lg

function useMedia(query: string) {
  const [on, setOn] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const sync = () => setOn(m.matches);
    sync();
    m.addEventListener("change", sync);
    return () => m.removeEventListener("change", sync);
  }, [query]);
  return on;
}

/**
 * True once `share` of the element is on screen. For an element taller than the screen,
 * it means that share of the screen is filled by it.
 */
function useInView(ref: React.RefObject<HTMLElement | null>, share: number, watchKey: unknown) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const viewH = e.rootBounds?.height ?? window.innerHeight;
        const need = Math.min(e.boundingClientRect.height, viewH) * share;
        setInView(e.isIntersecting && e.intersectionRect.height >= need - 1);
      },
      { threshold: Array.from({ length: 41 }, (_, i) => i / 40) },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, share, watchKey]);
  return inView;
}

/**
 * Why Us switcher (Mercury "Get started fast" pattern):
 * auto-advances every 6s once half of the switcher is on screen (the illustration on desktop,
 * the list on mobile — not the section's padding), pauses on hover/focus or when
 * scrolled away, click or arrow keys to switch, images crossfade (~400ms).
 * Desktop: one illustration panel beside the list. Mobile: each item's illustration sits inside it.
 * Each illustration's dots move away from the pointer.
 */
export function WhyUsSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const desktop = useMedia(DESKTOP);
  const inView = useInView(desktop ? panelRef : listRef, 0.5, desktop);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const running = inView && !paused && !reduced;

  // progress + auto-advance (only while running; progress is kept when it stops)
  useEffect(() => {
    if (!running) return;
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
  }, [active, running]);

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

          <div ref={listRef} className="mt-10 lg:mt-auto">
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
                      <div className="overflow-hidden">
                        <ul className="flex flex-col gap-2 pb-6 pl-5">
                          {it.points.map((p) => (
                            <li key={p} className="text-[16px] leading-6 text-muted-foreground">{p}</li>
                          ))}
                        </ul>
                        {!desktop && <InlineIllustration scene={it.scene} image={asset(it.image)} alt={it.imageAlt} />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {desktop && (
          <div ref={panelRef} className="relative aspect-[600/640] w-full overflow-hidden rounded-2xl">
            {whyUs.items.map((it, i) => (
              <WhyPanel key={it.title} scene={it.scene} image={asset(it.image)} alt={it.imageAlt} active={i === active} targetRef={panelRef} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

type SceneName = "reliability" | "full-suite" | "fair-dealing";

function WhyPanel({ scene, image, alt, active, targetRef }: { scene: SceneName; image: string; alt: string; active: boolean; targetRef: React.RefObject<HTMLDivElement | null> }) {
  const build = useCallback((w: number, h: number) => buildWhyUs(scene, w, h), [scene]);
  return (
    <div className={cn("absolute inset-0 transition-opacity duration-[400ms] ease-out", active ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={!active}>
      <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-contain" draggable={false} />
      <ParticleCanvas build={build} targetRef={targetRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

/**
 * Mobile: the item's own illustration, inside its row, under the last point.
 * The top 40 of the art's 640 design px is empty sky, so it's trimmed (same for all three,
 * so switching items never changes the section's height).
 */
function InlineIllustration({ scene, image, alt }: { scene: SceneName; image: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const build = useCallback((w: number, h: number) => buildWhyUs(scene, w, h), [scene]);
  return (
    <div ref={ref} className="mb-6 aspect-[600/600] w-full max-w-[600px] overflow-hidden">
      <div className="relative mt-[-6.667%] aspect-[600/640] w-full">
        <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-contain" draggable={false} />
        <ParticleCanvas build={build} targetRef={ref} className="absolute inset-0 h-full w-full" />
      </div>
    </div>
  );
}
