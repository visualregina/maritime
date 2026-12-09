import { ArrowUp } from "lucide-react";
import { contact, footer } from "@/content/maritime";

/** Footer from the redesign: location column removed, "Company" column added. */
export function SiteFooter() {
  const head = "text-[12px] font-semibold uppercase leading-[19px] tracking-[0.08em] text-[#171717]";
  return (
    <footer className="border-t border-border bg-[#fafafa]">
      <div className="wrap px-6 pt-14 sm:px-16 lg:pt-[73px]">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,320px)_repeat(4,minmax(0,1fr))] lg:gap-x-10">
          <div>
            <p className="text-[22px] leading-8 text-[#171717] sm:text-[24px]"><span className="font-bold">Maritime &amp; Occ</span> Health Clinic</p>
            <p className="mt-1 text-[14px] leading-[22px] text-[#171717]">{footer.company[0]}<br />{footer.company[1]}</p>
            <p className="mt-[22px] text-[14px] leading-[22px] text-[#171717]">{footer.tagline[0]}<br />{footer.tagline[1]}</p>
            <p className="mt-[22px] max-w-[304px] text-[14px] leading-[22px] text-[#171717]">{footer.ports}</p>
          </div>
          <div>
            <p className={head}>Opening hours</p>
            <dl className="mt-3.5 flex flex-col gap-3.5">
              {footer.hours.map((h) => (
                <div key={h.day}><dt className="text-[14px] font-medium leading-5 text-[#171717]">{h.day}</dt><dd className="text-[14px] leading-[22px] text-[#171717]">{h.time}</dd></div>
              ))}
            </dl>
          </div>
          <div>
            <p className={head}>Services</p>
            <ul className="mt-3.5 flex flex-col gap-3">
              {footer.services.map((s) => (<li key={s}><a href="#services" className="text-[14px] leading-[22px] text-[#171717] hover:underline">{s}</a></li>))}
            </ul>
          </div>
          <div>
            <p className={head}>Company</p>
            <ul className="mt-3.5 flex flex-col gap-3">
              {footer.companyLinks.map((l) => (<li key={l.label}><a href={l.href} className="text-[14px] leading-[22px] text-[#171717] hover:underline">{l.label}</a></li>))}
            </ul>
          </div>
          <div>
            <p className={head}>Contact</p>
            <div className="mt-3.5 flex flex-col gap-3.5 text-[14px] text-[#171717]">
              <p><a href={contact.phoneHref} className="font-medium leading-5 hover:underline">Operations: {contact.phoneDisplay}</a><br /><a href={`mailto:${contact.operationsEmail}`} className="leading-[22px] hover:underline">{contact.operationsEmail}</a></p>
              <p><a href="tel:+6589988225" className="font-medium leading-5 hover:underline">Commercial: {contact.commercialPhone}</a><br /><a href={`mailto:${contact.commercialEmail}`} className="leading-[22px] hover:underline">{contact.commercialEmail}</a></p>
            </div>
          </div>
        </div>
      </div>
      {/* outlined wordmark */}
      <div aria-hidden className="relative mt-12 h-[clamp(72px,12.5vw,170px)] overflow-hidden">
        <p
          className="absolute -bottom-[0.18em] left-1/2 w-max -translate-x-1/2 select-none whitespace-nowrap text-[clamp(96px,17.4vw,250px)] font-normal leading-none tracking-[-0.02em] text-transparent"
          style={{ WebkitTextStroke: "1px #e5e5e5" }}
        >
          Maritime Clinic
        </p>
      </div>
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
