import { useState } from "react";
import { Check } from "lucide-react";
import { contact, enquiry } from "@/content/maritime";
import { cn } from "@/lib/utils";

/**
 * Corporate Enquiry — frosted glass card from the redesign.
 * Field names match the live form (companyName, contactPersonName, workEmail, monthlyCrews, needs[], notes),
 * so the existing submit handler / API can be reused as-is: replace `onSubmit` below.
 */
/** Set only for the hosted design concept (visualregina.com/maritime). Off in the real build. */
const CONCEPT_PREVIEW = import.meta.env.VITE_CONCEPT_PREVIEW === "1";

export function EnquiryForm({ className }: { className?: string }) {
  const [needs, setNeeds] = useState<string[]>([enquiry.needs[0]]);
  const [sent, setSent] = useState(false);
  const toggle = (n: string) => setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO(dev): post to the existing enquiry endpoint.
    // const data = Object.fromEntries(new FormData(e.currentTarget)); data.needs = needs;
    setSent(true);
  };

  const label = "text-[12px] font-medium uppercase leading-5 tracking-[0.08em] text-[#a3a3a3]";
  const input = "h-9 w-full rounded-md border border-input bg-white/70 px-3 text-[14px] text-foreground placeholder:text-[#a3a3a3] outline-none transition focus:border-ring focus:ring-[3px] focus:ring-ring/30";

  return (
    <form
      id="enquiry"
      onSubmit={onSubmit}
      className={cn(
        "rounded-[20px] border border-border bg-white/55 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] backdrop-blur-[24px] sm:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[24px] font-semibold leading-8 tracking-[-0.01em] text-[#171717]">{enquiry.title}</h2>
        <p className="text-[14px] leading-5 text-[#171717]">{enquiry.replyNote}</p>
      </div>

      {sent ? (
        <div className="mt-10 flex flex-col items-start gap-3 pb-6">
          <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-4" /></span>
          {CONCEPT_PREVIEW ? (
            <p className="text-[16px] font-medium">Design preview — this form isn't connected, so nothing was sent.</p>
          ) : (
            <p className="text-[16px] font-medium">Thanks — we'll reply within one working day.</p>
          )}
          <p className="text-[14px] text-muted-foreground">Urgent? Call <a className="underline" href={contact.phoneHref}>{contact.phoneDisplay}</a></p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2"><span className={label}>Company</span><input required name="companyName" placeholder="Owner, manager or agency" className={input} /></label>
            <label className="flex flex-col gap-2"><span className={label}>Contact person</span><input required name="contactPersonName" placeholder="Name and role" className={input} /></label>
            <label className="flex flex-col gap-2"><span className={label}>Work email</span><input required type="email" name="workEmail" placeholder="crewing@company.com" className={input} /></label>
            <label className="flex flex-col gap-2"><span className={label}>Crew per month</span><input required inputMode="numeric" name="monthlyCrews" placeholder="e.g. 40" className={input} /></label>
          </div>

          <fieldset className="mt-6">
            <legend className={label}>What do you need?</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {enquiry.needs.map((n) => {
                const on = needs.includes(n);
                return (
                  <button
                    type="button"
                    key={n}
                    aria-pressed={on}
                    onClick={() => toggle(n)}
                    className={cn(
                      "h-[38px] rounded-full border px-[14px] text-[14px] leading-5 transition-colors",
                      on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white/80 text-[#171717] hover:bg-accent",
                    )}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="mt-6 flex flex-col gap-2">
            <span className={label}>Notes</span>
            <textarea name="notes" rows={1} placeholder="Flags served, ports of joining, expected volumes" className={cn(input, "h-auto min-h-9 resize-y py-1.5")} />
          </label>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button type="submit" className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary/90">
              Send Enquiry
            </button>
            <a href={contact.phoneHref} className="text-[14px] font-medium text-[#171717] hover:underline">
              Urgent? Call {contact.phoneDisplay}
            </a>
          </div>
        </>
      )}
      <p className="mt-6 text-[14px] leading-5 text-[#171717]">{enquiry.footnote}</p>
    </form>
  );
}
