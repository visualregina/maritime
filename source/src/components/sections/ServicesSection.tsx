import { useState } from "react";
import { services } from "@/content/maritime";
import { cn } from "@/lib/utils";

/** Small uppercase grey label used by this section (Figma "Our services - op 2"). */
const LABEL = "text-[12px] font-semibold uppercase leading-[1.5] tracking-[1.08px] text-[#a3a3a3]";

/**
 * "Our Services" — Figma "Our services - op 2": intro + service tags on the left,
 * recommended-service card on the right. CMS service tags act as tabs for the card.
 * The card hugs its content like the Figma. On desktop every tag's card sits in the same grid
 * cell (inactive ones invisible), so the section keeps the tallest card's height and the page
 * below doesn't jump when switching tabs. On mobile only the active card is rendered.
 */
export function ServicesSection() {
  const [active, setActive] = useState(0);
  return (
    <section id="services" className="bg-background">
      <div className="wrap page-x grid gap-10 py-16 lg:grid-cols-[minmax(0,640fr)_minmax(0,496fr)] lg:items-start lg:gap-16">
        <div>
          <div className="flex flex-col gap-[14px]">
            <p className={LABEL}>{services.eyebrow}</p>
            <h2 className="text-[34px] font-semibold leading-[38px] text-[#171717] sm:text-[40px] sm:leading-[44px] xl:text-[48px] xl:leading-[48px]">
              {services.title}
            </h2>
            <p className="text-[17px] leading-7 text-[#171717] sm:text-[18px]">{services.body}</p>
          </div>

          <div role="tablist" aria-label="Services" className="flex flex-wrap gap-2 pt-10 lg:pb-9 lg:pt-12">
            {services.tags.map((t, i) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                id={`svc-tab-${i}`}
                aria-selected={i === active}
                aria-controls={`svc-panel-${i}`}
                onClick={() => setActive(i)}
                className={cn(
                  "h-[38px] rounded-full border px-[14px] text-[14px] leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                  i === active ? "border-foreground bg-foreground text-primary-foreground" : "border-border bg-background text-[#171717] hover:bg-accent",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid">
          {services.tags.map((t, i) => (
            <div
              key={t.label}
              id={`svc-panel-${i}`}
              role="tabpanel"
              aria-labelledby={`svc-tab-${i}`}
              className={cn(
                "col-start-1 row-start-1 flex flex-col self-start overflow-hidden rounded-lg border border-border",
                i !== active && "invisible max-lg:hidden",
              )}
            >
              <div className="flex flex-col gap-4 p-6 sm:p-8">
                <p className={LABEL}>Recommended service</p>
                <h3 className="text-[22px] font-semibold leading-8 text-[#171717] sm:text-[24px]">{t.recommended.title}</h3>
                <p className="text-[16px] leading-6 text-muted-foreground">{t.recommended.description}</p>
                <ol className="flex flex-col gap-3">
                  {t.recommended.steps.map((s, n) => (
                    <li key={n} className="flex items-start gap-3 text-[14px] leading-5 text-[#171717]">
                      <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-[#171717] text-[12px] font-semibold leading-4 text-primary-foreground">
                        {n + 1}
                      </span>
                      <span className="pt-px">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <a
                href={services.bookHref}
                target="_blank"
                rel="noreferrer"
                className="flex h-16 w-full items-center justify-center rounded-md bg-foreground text-[14px] font-medium leading-5 text-primary-foreground transition-colors hover:bg-foreground/90 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground"
              >
                Book Appointment
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
