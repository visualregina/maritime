import { useLayoutEffect, useRef, useState } from "react";
import { services, type ServiceTag } from "@/content/maritime";
import { cn } from "@/lib/utils";

/** Small uppercase grey label used by this section (Figma "Our services - op 2"). */
const LABEL = "text-[12px] font-semibold uppercase leading-[1.5] tracking-[1.08px] text-[#a3a3a3]";

/**
 * "Our Services" — Figma "Our services - op 2": intro + service tags on the left,
 * recommended-service card on the right. CMS service tags act as tabs for the card.
 *
 * Desktop height rules (service cards range from ~370px to ~580px tall):
 * - The left column is vertically centred against the default (first) service's card and then
 *   stays put, so the tags never move under the cursor when switching services.
 * - The card is at least that default row height (bottom edges line up, like the Figma), and
 *   grows downward for longer services. The section fits the open card — no reserved space.
 */
export function ServicesSection() {
  const [active, setActive] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const left = leftRef.current;
    const sizer = sizerRef.current;
    if (!row || !left || !sizer) return;
    const update = () => {
      const leftH = left.offsetHeight;
      const rowH = Math.max(leftH, sizer.offsetHeight);
      row.style.setProperty("--svc-offset", `${Math.round((rowH - leftH) / 2)}px`);
      row.style.setProperty("--svc-row", `${Math.round(rowH)}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(left);
    ro.observe(sizer);
    return () => ro.disconnect();
  }, []);

  return (
    <section id="services" className="bg-background">
      <div ref={rowRef} className="wrap page-x grid gap-10 py-16 lg:grid-cols-[minmax(0,640fr)_minmax(0,496fr)] lg:items-start lg:gap-16">
        <div ref={leftRef} className="lg:mt-[var(--svc-offset,0px)]">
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
                aria-controls="svc-panel"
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

        <div className="relative">
          {/* Invisible copy of the default service's card: measures the row height the left column centres on. */}
          <div ref={sizerRef} aria-hidden inert className="pointer-events-none invisible absolute inset-x-0 top-0 max-lg:hidden">
            <ServiceCard tag={services.tags[0]} />
          </div>
          <ServiceCard
            tag={services.tags[active]}
            id="svc-panel"
            role="tabpanel"
            aria-labelledby={`svc-tab-${active}`}
            className="lg:min-h-[var(--svc-row)]"
          />
        </div>
      </div>
    </section>
  );
}

function ServiceCard({ tag, className, ...rest }: { tag: ServiceTag } & React.HTMLAttributes<HTMLDivElement>) {
  const { recommended } = tag;
  return (
    <div {...rest} className={cn("flex flex-col overflow-hidden rounded-[8px] border border-border", className)}>
      <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
        <p className={LABEL}>Recommended service</p>
        <h3 className="text-[22px] font-semibold leading-8 text-[#171717] sm:text-[24px]">{recommended.title}</h3>
        <p className="text-[16px] leading-6 text-muted-foreground">{recommended.description}</p>
        <ol className="flex flex-col gap-3">
          {recommended.steps.map((s, n) => (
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
        className="flex h-16 w-full shrink-0 items-center justify-center rounded-b-[8px] bg-foreground text-[14px] font-medium leading-5 text-primary-foreground transition-colors hover:bg-foreground/90 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary-foreground"
      >
        Book Appointment
      </a>
    </div>
  );
}
