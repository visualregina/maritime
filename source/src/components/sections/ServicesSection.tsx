import { useState } from "react";
import { services } from "@/content/maritime";
import { cn } from "@/lib/utils";

/** "Our Services" — CMS service tags act as tabs for the recommended service below. */
export function ServicesSection() {
  const [active, setActive] = useState(0);
  const tag = services.tags[active];
  return (
    <section id="services" className="bg-background">
      <div className="wrap page-x py-16 lg:pb-[120px] lg:pt-16">
        <p className="eyebrow">{services.eyebrow}</p>
        <h2 className="h-section mt-[14px] max-w-[940px]">{services.title}</h2>
        <p className="mt-3 max-w-[640px] text-[17px] leading-7 text-[#171717] sm:text-[18px]">{services.body}</p>

        <div role="tablist" aria-label="Services" className="mt-10 flex flex-wrap gap-2">
          {services.tags.map((t, i) => (
            <button
              key={t.label}
              role="tab"
              id={`svc-tab-${i}`}
              aria-selected={i === active}
              aria-controls="svc-panel"
              onClick={() => setActive(i)}
              className={cn(
                "h-[38px] rounded-full border px-[14px] text-[14px] leading-5 transition-colors",
                i === active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-[#171717] hover:bg-accent",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-[34px] h-px bg-[#0a0a0a]" />

        <div id="svc-panel" role="tabpanel" aria-labelledby={`svc-tab-${active}`} className="pt-8">
          <p className="eyebrow">Recommended service</p>
          <h3 className="mt-4 text-[22px] font-semibold leading-8 tracking-[-0.01em] text-[#171717] sm:text-[24px]">{tag.recommended.title}</h3>
          <p className="mt-4 max-w-[1200px] text-[16px] leading-6 text-muted-foreground">{tag.recommended.description}</p>
          <ol className="mt-5 flex flex-col gap-4">
            {tag.recommended.steps.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-[14px] leading-5 text-[#171717]">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[12px] font-semibold leading-4 text-primary-foreground">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <a href={services.bookHref} target="_blank" rel="noreferrer" className="mt-8 flex h-12 w-full items-center justify-center rounded-md bg-primary text-[14px] font-medium text-primary-foreground hover:bg-primary/90">
            Book Appointment
          </a>
        </div>
      </div>
    </section>
  );
}
