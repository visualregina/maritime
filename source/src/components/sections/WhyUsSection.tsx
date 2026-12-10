import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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
 * Autoplay zone: on once the headline's top reaches 80% of the screen height, and stays on until the
 * section has nearly scrolled off the top. Off while the section is below the fold or the tab is hidden,
 * so the slides never advance before the visitor gets there.
 */
function useAutoplayZone(headRef: React.RefObject<HTMLElement | null>, sectionRef: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const h = headRef.current?.getBoundingClientRect();
      const s = sectionRef.current?.getBoundingClientRect();
      if (!h || !s) return;
      const vh = window.innerHeight;
      setOn(!document.hidden && h.top <= vh * 0.8 && s.bottom >= vh * 0.2);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.addEventListener("visibilitychange", check);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.removeEventListener("visibilitychange", check);
    };
  }, [headRef, sectionRef]);
  return on;
}

/**
 * Tallest item's points, so the open item always takes the same height: the list (and the page
 * below it) never jumps when the slides change.
 */
function useTallestPoints(listRefs: React.RefObject<(HTMLUListElement | null)[]>) {
  const [h, setH] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const heights = (listRefs.current ?? []).map((ul) => {
        const lis = ul ? ul.querySelectorAll("li") : [];
        if (!ul || !lis.length) return 0;
        const pad = parseFloat(getComputedStyle(ul).paddingBottom) || 0;
        return lis[lis.length - 1].getBoundingClientRect().bottom - lis[0].getBoundingClientRect().top + pad;
      });
      setH(Math.ceil(Math.max(0, ...heights)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    (listRefs.current ?? []).forEach((ul) => ul && ro.observe(ul));
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [listRefs]);
  return h;
}

/**
 * Why Us switcher (Mercury "Get started fast" pattern):
 * auto-advances every 6s once the headline is 80% up the screen (never off screen, so visitors
 * always arrive on the first item). The timer line runs along the divider above the open item.
 * Click or arrow keys to switch (the timer restarts from that item); keyboard focus pauses it.
 * Desktop: one illustration panel beside the list. Mobile: each item's illustration sits inside it.
 * Each illustration's dots move away from the pointer.
 */
export function WhyUsSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pointsRefs = useRef<(HTMLUListElement | null)[]>([]);
  const desktop = useMedia(DESKTOP);
  const inZone = useAutoplayZone(headRef, sectionRef);
  const tallest = useTallestPoints(pointsRefs);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const running = inZone && !paused && !reduced;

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
        ref={sectionRef}
        className="wrap page-x grid gap-10 py-16 lg:grid-cols-[520px_minmax(0,600px)] lg:justify-between lg:py-[120px]"
        // keyboard users get time to read; mouse and touch don't pause it
        onFocus={(e) => { if (e.target.matches(":focus-visible")) setPaused(true); }}
        onBlur={() => setPaused(false)}
      >
        <div className="flex flex-col">
          <p className="eyebrow">{whyUs.eyebrow}</p>
          <h2 ref={headRef} className="h-section mt-4 max-w-[520px]">{whyUs.title}</h2>

          <div className="mt-10 lg:mt-auto lg:pt-10">
            <div role="tablist" aria-orientation="vertical" aria-label="Why us" onKeyDown={onKey}>
              {whyUs.items.map((it, i) => {
                const on = i === active;
                return (
                  <div key={it.title}>
                    {/* divider above each item; on the open item it doubles as the timer line */}
                    <div className="relative h-px bg-border" aria-hidden>
                      {on && (
                        <div className="absolute inset-y-[-0.5px] left-0 h-[2px] bg-[#0a0a0a]" style={{ width: `${(reduced ? 1 : progress) * 100}%` }} />
                      )}
                    </div>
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
                        <ul
                          ref={(el) => { pointsRefs.current[i] = el; }}
                          className="flex flex-col gap-2 pb-6 pl-5"
                          style={on && tallest ? { minHeight: tallest } : undefined}
                        >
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
