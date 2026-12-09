import { useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { banner, contact, nav, services } from "@/content/maritime";
import { cn } from "@/lib/utils";

/** Notification banner (CMS text) + sticky header. Same structure as the live site; copy per the redesign. */
export function SiteHeader() {
  const [showBanner, setShowBanner] = useState(true);
  const [open, setOpen] = useState(false);
  return (
    <>
      {showBanner && (
        <div className="bg-[#0a0a0a] text-[13px] leading-5 text-white/85">
          <div className="wrap page-x flex min-h-11 items-center justify-between gap-4 py-2.5">
            <p>
              {banner.text}{" "}
              <a href={banner.linkHref} target="_blank" rel="noreferrer" className="font-medium text-white underline underline-offset-2">
                {banner.linkLabel}
              </a>
            </p>
            <button aria-label="Close banner" onClick={() => setShowBanner(false)} className="-mr-1 rounded p-1 text-white/70 hover:text-white">
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-50 border-b border-transparent bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="wrap page-x flex h-[68px] items-center justify-between gap-6">
          <a href="#top" className="shrink-0 text-[18px] leading-6 tracking-[-0.01em] text-foreground lg:text-[20px]">
            <span className="font-bold">Maritime &amp; Occ</span> <span className="font-normal">Health Clinic</span>
          </a>
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
            {nav.map((item, i) => (
              <div key={item.label} className="group relative flex items-center">
                {i === 1 && <span className="mx-2 h-4 w-px bg-border" aria-hidden />}
                <a href={item.href} className="flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-2 text-[14px] font-medium leading-5 text-foreground/90 hover:bg-accent">
                  {item.label}
                  {item.hasMenu && <ChevronDown className="size-3.5 text-muted-foreground transition-transform group-hover:rotate-180" />}
                </a>
                {item.hasMenu && (
                  <div className="invisible absolute left-0 top-full z-10 w-72 translate-y-1 rounded-lg border bg-background p-1.5 opacity-0 shadow-lg transition-all group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {services.tags.map((t) => (
                      <a key={t.label} href="#services" className="block rounded-md px-3 py-2 text-[14px] leading-5 hover:bg-accent">
                        {t.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <a href={contact.portalLogin} className="ml-3 inline-flex h-9 items-center whitespace-nowrap rounded-md bg-primary px-4 text-[14px] font-medium text-primary-foreground hover:bg-primary/90">
              Sign Up / Login
            </a>
          </nav>
          <button className="-mr-2 rounded-md p-2 xl:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        <div className={cn("border-t bg-background xl:hidden", open ? "block" : "hidden")}>
          <nav className="page-x flex flex-col py-3" aria-label="Mobile">
            {nav.map((item) => (
              <a key={item.label} href={item.href} onClick={() => setOpen(false)} className="py-2.5 text-[15px] font-medium">
                {item.label}
              </a>
            ))}
            <a href={contact.portalLogin} className="mt-2 inline-flex h-10 items-center justify-center rounded-md bg-primary text-[14px] font-medium text-primary-foreground">
              Sign Up / Login
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
