import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { footer } from "@/content/maritime";
import { ParticleCanvas } from "@/particles/ParticleCanvas";
import { buildFooterWordmark } from "@/particles/scenes/footerWordmark";

/**
 * Footer — Figma Option A (Akai-inspired).
 * Brand + description on the left, Opening hours / Contact / Enquiries on the right, and the
 * "Maritime Clinic" wordmark as dots that move away from the pointer. Colours are theme tokens
 * (primary-foreground background, primary / muted-foreground text, border line), so the footer
 * follows light and dark mode; the wordmark reads its colour from the current `foreground`.
 * The legal bar underneath is unchanged.
 */
export function SiteFooter() {
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const [dotColor, setDotColor] = useState("#0a0a0a");

  // wordmark colour = current text colour; re-read if the theme class on <html> changes
  useEffect(() => {
    const read = () => {
      if (wordmarkRef.current) setDotColor(getComputedStyle(wordmarkRef.current).color);
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    return () => mo.disconnect();
  }, []);

  const build = useCallback((w: number, h: number) => buildFooterWordmark(w, h, dotColor), [dotColor]);

  return (
    <footer className="border-t border-border bg-primary-foreground">
      <div className="wrap page-x pt-16 lg:pt-[112px]">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between lg:gap-10">
          <div className="max-w-[340px]">
            <p className="text-[22px] leading-[18px] text-primary sm:text-[24px]">
              <span className="font-bold">Maritime &amp; Occ</span> Health Clinic
            </p>
            <p className="mt-5 text-[14px] leading-6 text-muted-foreground">{footer.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-8 lg:flex lg:gap-[72px]">
            {footer.columns.map((col, i) => (
              <div key={col.heading} className={i === footer.columns.length - 1 ? "col-span-2 sm:col-span-1" : undefined}>
                <p className="text-[12px] font-semibold uppercase leading-6 text-primary">{col.heading}</p>
                <dl className="mt-6 flex flex-col gap-[18px]">
                  {col.rows.map((row) => (
                    <div key={row.label} className="flex flex-col gap-0.5">
                      <dt className="text-[14px] font-semibold leading-5 text-primary">{row.label}</dt>
                      <dd className="text-[14px] leading-6 text-muted-foreground">
                        {row.href ? (
                          <a
                            href={row.href}
                            {...(row.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                            className="rounded-sm transition-colors duration-200 hover:text-primary focus-visible:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            {row.value}
                          </a>
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* dotted wordmark: rises from the bottom edge, dots scatter around the pointer */}
      <div ref={wordmarkRef} aria-hidden className="relative mt-4 aspect-[1440/244] w-full overflow-hidden text-foreground">
        <ParticleCanvas build={build} buildKey={dotColor} targetRef={wordmarkRef} className="absolute inset-0 h-full w-full" />
        {/* soft blur on the lower part, like the Figma progressive layer blur */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] backdrop-blur-[5px]"
          style={{ maskImage: "linear-gradient(to bottom, transparent, #000 75%)", WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 75%)" }}
        />
      </div>

      {/* legal bar (unchanged) */}
      <div className="bg-[#0a0a0a]">
        <div className="wrap flex h-[52px] items-center gap-6 px-6 text-[14px] font-medium text-[#e5e5e5] sm:px-[140px]">
          {footer.legal.map((l) => (<a key={l.label} href={l.href} className="hover:text-white">{l.label}</a>))}
          <span className="h-4 w-px bg-white/20" aria-hidden />
          <a href={footer.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">Linkedin</a>
          <a href="#top" aria-label="Back to top" className="text-[#e5e5e5] hover:text-white"><ArrowUp className="size-4" /></a>
        </div>
      </div>
    </footer>
  );
}
