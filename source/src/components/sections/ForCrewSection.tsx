import { forCrew } from "@/content/maritime";

/** For crew — kept on the existing (old) design per the decision on the redesign. FAQ items are CMS (title + answer). */
export function ForCrewSection() {
  return (
    <section id="for-crew" className="bg-background">
      <div className="wrap page-x grid gap-10 py-12 lg:grid-cols-[568px_minmax(0,568px)] lg:justify-between lg:py-12">
        <div>
          <p className="eyebrow">{forCrew.eyebrow}</p>
          <h2 className="h-section mt-4">{forCrew.title}</h2>
          <p className="mt-4 max-w-[568px] text-[17px] leading-7 text-muted-foreground sm:text-[18px]">{forCrew.body}</p>
          <a href={forCrew.cta.href} className="mt-6 inline-flex h-9 items-center rounded-md bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary/90">
            {forCrew.cta.label}
          </a>
        </div>
        <dl id="for-crew-faq" className="border-b border-border">
          {forCrew.faqs.map((f) => (
            <div key={f.title} className="grid grid-cols-1 gap-2 border-t border-border py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
              <dt className="text-[14px] font-semibold leading-5 text-[#171717]">{f.title}</dt>
              <dd className="text-[14px] leading-5 text-[#171717]">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
