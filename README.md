# Tradeframe

Fast, modular website engine built for the "build it first, sell it second" local-business workflow — **40 parent niches × 5 micro-niches = 200 ready-to-launch blueprints** (165 contractors & home/mobile trades, 35 local small businesses).

## What It Includes

- **Blueprint Catalog (200):** Search and filter across 40 core niches and 5 micro-niches per niche, with live counts, palette swatches, layout signatures, 1-click preview, clone-to-client, and clean `#niche=<slug>` links.
- **Client Pipeline:** Track prospects from `Draft` → `Sent #1–#3` → `Call Booked` → `Won` / `Lost`, spin up a personalized demo in 5 fields, duplicate, or reset starters.
- **Modular Studio:** Reorder or toggle 10 sections (`hero`, `stats`, `services`, `compare`, `gallery`, `process`, `crew`, `reviews`, `faq`, `cta`), swap layout variants (`split`, `full-bleed`, `collage`, `framed`, `ruled-ledger`, `photo-cards`, `tier-matrix`, `bento`, `filmstrip`, `grid-43`, `masonry`), switch 16 non-slop HSL palettes, 6 self-hosted `@fontsource` pairings, 3 corner radii, 12 add-ons, and upload real client photos/logos into IndexedDB.
- **Anti-Slop Copy Guard:** Live word-count targets and cliché buzzword filter keep headlines, subheads, service lines, reviews, and FAQs short and scannable.
- **Multi-Format Real Media:** 258 real Pexels photos (120 with `AVIF` + `WebP` + `JPG`, all 258 with `WebP` + `JPG` via `<picture>`), 40 transparent `PNG` circular trade stamps, and 16 inline `SVG` logo marks across `16:9`, `4:5`, `4:3`, `3:2`, `3:4`, and `1:1` framing — zero repeated photos on any demo site.
- **5-Step Post-Close Interview:** Walk through basics, 12 toggleable add-ons, services & pricing, client photo swaps, domain/notes checklist, and a 3-question ROI call-math calculator live on the call.
- **GPU 3D Motion & Visual Depth:** Interactive pointer-tilt perspective frames (`TiltStage`), layered floating proof cards, specular sheen, and `IntersectionObserver` 3D scroll reveals with `prefers-reduced-motion` support and zero heavy WebGL bloat.
- **63 Micro-Niche AI Helpers & Custom Mascots:** Every single one of the 200 micro-niches renders a custom 3D-shaded trade-object SVG avatar modeled after the trade (e.g., copper elbow pipe for repiping, ladder for gutter work, EV plug for chargers, sourdough loaf for bakery, barber clippers for fades) with an instant drawer grounded in each client's live services, prices, hours, areas, and FAQs.
- **Export & Developer Handoff:** Download a developer `.zip` (`index.html`, `styles.css`, `script.js`, `client.config.json`, `interview-brief.md`, `CREDITS.md`, `images/`), a single-file offline `.html` (both preserving 3D tilt/reveals and the interactive mascot helper), copy/import JSON, copy zero-chrome `#demo=` links (`lz-string`), and copy a 3-message outreach sequence.

## Scripts

```bash
npm install
npm run dev      # local dev server on port 5174
npm run lint     # oxlint
npm test         # vitest (verifies exact 40x5=200 recount, uniqueness, media & exports)
npm run build    # tsc -b && vite build
```

## Credits & Licenses

See [CREDITS.md](./CREDITS.md) for every open-source package version, SPDX license, and Pexels photo ID.
