# Maritime Clinic — redesign build

Front end for the Maritime page redesign (Figma: AMG-2.0-Design, frame **"MARITIME — Redesign v1 (no location)"**, node `8091:487`).
Built to drop into the existing maritimeclinic.sg app: **React + Vite + Tailwind v4 + shadcn tokens + IBM Plex Sans** — the same stack and colour tokens as the live site.

## Run it

```bash
npm install
npm run dev        # local dev server
npm run build      # production build → dist/
npm run typecheck
```

`vite.config.ts` uses `base: "./"`, so every asset URL in `dist/` is relative. Upload the **contents of `dist/`** to any folder (e.g. `visualregina.com/maritime/`) and it works without changes.

## What's new vs. what already exists

| Area | Status | File |
|---|---|---|
| Hero art — perspective grid, floor dots, particle cargo ship, cursor field | **New** | `src/particles/scenes/hero.ts`, `src/components/sections/Hero.tsx` |
| Corporate Enquiry — frosted glass card | Restyled (same field names as live) | `src/components/sections/EnquiryForm.tsx` |
| Certifications + Partners — dotted edge-to-edge grid | **New layout** (same CMS data) | `src/components/sections/DirectorySection.tsx` |
| Services — Figma "Our services - op 2": intro + tags left, recommended-service card right; tags switch the card | Restyled (same CMS data) | `src/components/sections/ServicesSection.tsx` |
| Why Us — auto-advancing switcher + interactive illustrations | **New** | `src/components/sections/WhyUsSection.tsx`, `src/particles/scenes/whyUs.ts` |
| For Crew — FAQ | Existing design (kept on purpose) | `src/components/sections/ForCrewSection.tsx` |
| Banner, header, floating ops bar | Existing, copy updated ("Clinics" → "Why Us") | `src/components/site/*` |
| Footer — Figma Option A: brand + Opening hours / Contact / Enquiries, dotted "Maritime Clinic" wordmark that scatters on hover (no address or clinic switcher) | New | `src/components/site/SiteFooter.tsx`, `src/particles/scenes/footerWordmark*.ts` |
| Clinics / location map section | **Removed** (HQ: no locations on the Maritime site) | — |

If your app already has header / footer / banner / ops-bar components, keep yours and only apply the copy changes. Everything under `src/particles/` is self-contained.

## Connecting the admin (CMS)

All content lives in `src/content/maritime.ts`. The types mirror the admin fields, so swap the constants for API data:

| Admin field | Type in code | Used by |
|---|---|---|
| Notification Banner (text) | `banner.text` | `SiteHeader` |
| Our Directories → Certifications (logo, headline, subtext) | `DirectoryItem[]` | `DirectorySection id="certifications"` |
| Our Directories → Partners (logo, headline, subtext) | `DirectoryItem[]` | `DirectorySection id="partners"` |
| Our Services → tags + recommended service + steps | `ServiceTag[]` | `ServicesSection` |
| FAQ (title, answer) | `FaqItem[]` | `ForCrewSection` |

- `subtext` is optional — the live CMS entries don't have it filled yet, and the card simply hides it. No extra fields were added.
- **Enquiry form:** `EnquiryForm.tsx` has a `TODO(dev)` in `onSubmit`. Field names match the live form (`companyName`, `contactPersonName`, `workEmail`, `monthlyCrews`, `needs`, `notes`), so the existing endpoint can be reused.
- Logos load from the CMS (S3). The hosted preview can't load remote images, so `VITE_PREVIEW_LOGOS=1 npm run build` swaps in local copies from `public/images/logos/`. Production builds never use those files; you can delete the folder.

## The interactive dots

`src/particles/engine.ts` — `ParticleField` draws square dots on a `<canvas>` and pushes them away from the pointer (soft circular field), with a spring that pulls them home.

- Tuning per scene: `radius` (field size, px) and `strength` (max push, px) are returned by each scene builder.
- Performance: dots are stored in typed arrays and drawn grouped by opacity; the animation loop only runs while dots are moving, the pointer is over the section, or (hero only) idle drift is on and the canvas is on screen.
- Fades (sky, horizon, bottom) are baked into each dot's opacity, so there are no overlay layers.
- `prefers-reduced-motion`: dots render still — no drift, no repulsion.
- Touch: dragging a finger over the art disperses the dots the same way.

### Where the art comes from

- **Hero** is fully procedural, using the same camera as the Figma hero (horizon 180, focal 800, eye height 30, ship at X −15 / Z 150, heading 24° in the 1440 × 900 frame). It re-lays itself out for any width.
- **Why Us**: the soft parts (tower, discs, form cards, blurs) are 2× WebP exports from Figma in `public/images/why-us/`, with the dot layers removed. The lighthouse dots and ambient dots are generated at runtime with the exact generators and seeds used to build the Figma art, so they land on the artwork.
  The Full suite rims and Fair dealing form bars are traced from the original exports in `assets-src/` by `scripts/why_us_particles.py`, which also removes those shapes from the WebP base images and writes the dots to `src/particles/scenes/whyUsArt.ts` (generated, don't edit).
  To update an illustration: change it in Figma, hide its `… — particles` / `Particles (hero)` layers, export the frame at 2× as PNG into `assets-src/` (`why-<name>@2x.png`), then for Full suite / Fair dealing run `python3 scripts/why_us_particles.py` (needs numpy, scipy, pillow, opencv-python); for Reliability convert to WebP and replace the file.
- **Why Us autoplay** starts the moment the headline reaches 80% of the screen height and stops once the section has scrolled away (never in the background, so visitors arrive on item 1). The timer line runs along the divider above the open item. Hover doesn't pause it; keyboard focus does. The open item always takes the tallest item's height, so the page never jumps. Below 1024px each item's illustration sits inside its own row.

## To confirm before launch

- Footer values come from the clinic's Location record in the CMS (description, opening-hours rows, phone, WhatsApp, enquiry emails). The footer uses theme tokens, so it follows light/dark mode; `.dark` values are in `globals.css`, but this page has no theme toggle yet.
- The footer wordmark dots are traced from the Figma outline paths (`footerWordmarkData.ts`, generated — re-export from Figma if the wordmark changes).
- Footer description still says "across 2 Singapore locations" — confirm with HQ.
- "About & Team" in the nav points to `#about`; link it to the real page.
