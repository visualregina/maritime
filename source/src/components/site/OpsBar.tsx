import { opsBar } from "@/content/maritime";

/** Floating 24/7 operations bar (exists on the live site; restyled per the redesign). */
export function OpsBar() {
  return (
    <div className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:bottom-6 sm:right-6">
      <div className="flex items-center gap-3 rounded-xl bg-[#0a0a0a] py-2.5 pl-3 pr-2.5 text-[#fafafa] shadow-[0_10px_30px_rgba(0,0,0,0.25)] sm:gap-4">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold leading-[1.5] sm:text-[14px]">{opsBar.title}</p>
          <p className="truncate text-[12px] leading-[1.5] text-[#fafafa]/85">{opsBar.subtitle}</p>
        </div>
        <a href={opsBar.cta.href} className="inline-flex h-9 shrink-0 items-center rounded-lg bg-white px-4 text-[14px] font-medium text-[#0a0a0a] hover:bg-white/90">
          {opsBar.cta.label}
        </a>
      </div>
    </div>
  );
}
