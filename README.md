# Maritime Clinic redesign

Redesign concept by Regina Sembiring, published at **visualregina.com/maritime** via GitHub Pages.

The page is marked `noindex`, so search engines skip it; it's meant to be shared by link.

## What's in this repo

- **Repo root** — the built site that GitHub Pages serves. Don't edit these files by hand; rebuild instead.
- **`source/`** — the React + Vite + Tailwind source. See `source/README.md` for the dev handoff (CMS mapping, particle notes, open questions).

## Updating the live page

```bash
cd source
npm install
VITE_CONCEPT_PREVIEW=1 npx vite build --outDir ../.pages-build --emptyOutDir
```

Then copy `.pages-build/` over the root files (keep `README.md`, `.nojekyll`, `source/`), re-add the `noindex` meta to `index.html`, and push to `main`.

`VITE_CONCEPT_PREVIEW=1` only changes the enquiry form's confirmation so it says nothing was sent. The real build (`npm run build`) leaves it off.
