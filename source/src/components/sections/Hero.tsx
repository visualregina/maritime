import { useCallback, useEffect, useRef, useState } from "react";
import { hero } from "@/content/maritime";
import { ParticleCanvas } from "@/particles/ParticleCanvas";
import { buildHero, type HeroLayout } from "@/particles/scenes/hero";
import { EnquiryForm } from "./EnquiryForm";

/** Map the 1440 × 900 design frame into the hero canvas for the current width. */
function layoutFor(w: number): HeroLayout {
  if (w >= 1024) {
    const s = Math.min(1, Math.max(0.72, w / 1440));
    return { s, ox: (w - 1440 * s) / 2, oy: 0 };
  }
  // stacked layout: the art sits in its own band above the copy, ship centred
  const s = Math.max(0.5, Math.min(0.9, w / 680));
  return { s, ox: w / 2 - 615 * s, oy: -40 * s };
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [w, setW] = useState(() => (typeof window === "undefined" ? 1440 : window.innerWidth));
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const stacked = w < 1024;
  const build = useCallback((cw: number, ch: number) => buildHero(cw, ch, layoutFor(cw)), []);

  return (
    <section id="top" ref={sectionRef} className="relative isolate overflow-hidden bg-background">
      {/* Interactive art: grid + floor dots + particle ship. Dots move away from the pointer. */}
      <ParticleCanvas
        build={build}
        buildKey={stacked ? "s" : "d"}
        targetRef={sectionRef}
        idleDrift
        className={stacked ? "absolute inset-x-0 top-0 -z-10 h-[340px] w-full sm:h-[420px]" : "absolute inset-0 -z-10 h-full w-full"}
      />

      <div className="wrap page-x relative grid grid-cols-1 gap-10 pb-16 pt-[300px] sm:pt-[380px] lg:min-h-[900px] lg:grid-cols-[minmax(0,1fr)_448px] lg:gap-4 lg:pb-16 lg:pt-8">
        <div className="flex flex-col justify-end">
          <h1 className="max-w-[720px] text-[44px] font-medium leading-[1] tracking-[-0.03em] text-foreground sm:text-[60px] xl:text-[72px]">
            {hero.headlineStrong} <span className="text-[#737373]">{hero.headlineMuted}</span>
          </h1>
          <p className="mt-5 max-w-[600px] text-[17px] leading-7 text-[#171717] sm:text-[18px]">{hero.body}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={hero.primaryCta.href} className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary/90">
              {hero.primaryCta.label}
            </a>
            <a href={hero.secondaryCta.href} className="inline-flex h-9 items-center rounded-md border border-border bg-background px-4 text-[14px] font-medium hover:bg-accent">
              {hero.secondaryCta.label}
            </a>
          </div>
        </div>
        <div className="lg:pt-0">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
