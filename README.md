# ZAiFi CAD landing page

Static marketing site for ZAiFi CAD: legacy paper blueprints rebuilt as real 2D geometry.

**Stack:** Astro 7 (static HTML, good for SEO and AI search) · React 19 islands · GSAP 3 (ScrollTrigger, SplitText) · Lenis smooth scroll · Motion (Framer Motion) · Three.js (hero scanner shader) · Remotion (pipeline film, for MP4 export only).

**Design:** strict minimalism on a paper-art system: textured paper stock, cards lifted by soft cut-paper shadows instead of borders, and vellum (tracing paper) layers. The hero is the product: one sticky stage scrubbed by scroll (`src/components/react/CinematicHero.tsx`). The torn BH-001 scan is cleaned by the scanner, rebuilt as vectors, lifted apart into four vellum layers, and ends with the DXF, SVG and JSON files sliding out.

Every later section opens as a chapter (one big line, one sentence) and is staged as a paper scene: Proof is a light table where the real output slides over the scan as vellum; the cost section piles an archive of paper as you slide and deals the four methods as cards; outputs sit on a stack of files; notes are lined index cards; the free plan gets a rubber stamp. The site closes on `TitleCard.astro`: the ZAiFi wordmark (real Archivo outlines in `src/data/wordmark.json`) goes through the product, from a hand-inked stained scrap, through the scanner, into CAD construction with datums, grips and dimensions, to the finished wordmark and its title block.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
```

`dist/` is plain static files. Host it on S3 + CloudFront, Netlify, Vercel, Cloudflare Pages, or serve it from the Flask app's static folder.

## Before launch (TODO)

| Where | What |
| --- | --- |
| `src/config.ts` | `contactEmail`, `linkedin` |
| Hosting | On Vercel the site's address comes from the project's production domain (`astro.config.mjs`); keep "Enable access to System Environment Variables" ticked. On another host, set `SITE_URL` there. It feeds canonical and Open Graph URLs, `sitemap.xml`, `robots.txt` and `llms.txt` |
| `src/components/Logo.astro`, `public/favicon.svg` | Swap in the real logo if there is one (current mark is a bearing-housing pictogram) |

Every "Upload a drawing" action links to the CAD app at `appUrl` in `src/config.ts` (https://cad.zai-fi.com/). The Free plan link in `src/content.ts` uses the same address.

## What is real and what is illustrative

- `public/bh-001/scan.webp` and `public/bh-001/output.webp` are the real BH-001 input scan and output (the output is the app screenshot, cropped to the sheet, without the player controls). The proof section shows these two. The scan has its dark desk background cut away (transparent) so it sits on the page as a torn sheet; the drawing itself is untouched.
- `public/bh-001/scan-aligned.webp` is the same scan, warped with a thin-plate spline onto the output's layout so the hero scanner lines up. `scan-cleaned.webp` is a cleanup pass over it for the animation. Both are generated, for the effect only.
- `src/lib/bh001.ts` is the BH-001 drawing rebuilt as LINE / ARC / CIRCLE entities, traced from the output. It powers the hero's line drawing and layer separation, and the film. For a 1:1 file, replace it with the engine's own layered SVG / Sketch JSON export.
- The auto-tracer panel in "One circle should be one entity" is labelled as an illustration (48 segments, as in the brief). The "400% Pratt arc vs. auto-tracer proof" is a 400% zoom comparison (confirmed): scrolling zooms both panels from 100% to 400%. If you have real 400% screenshots of a tracer output next to ZAiFi's, they can replace the illustration.
- The DXF, SVG and JSON excerpts in "Opens straight in your CAD" are labelled "Excerpt, simplified for reading". Layer and field names are illustrative; paste real snippets from the exporter when you have them.
- The film's TLS and Pratt fits are computed live (`src/lib/fit.ts`) on sampled points. The film never names individual solver stages, because only "11 stages" is public.
- No logos, testimonials or paid prices anywhere, as briefed. Every number comes from the brief: under 3.0 s, 4,000+ specks, 11 stages, 16 MB, $150 and 48 hours, 0 outbound sockets.

## Pipeline film as MP4 (Product Hunt, LinkedIn)

The film is a Remotion composition (`src/remotion/PipelineFilm.tsx`). It is no longer on the page (the hero tells that story), but it renders to a video for launch posts:

```bash
npm i -D @remotion/cli@4.0.547   # once, same version as remotion
npm run film:studio              # preview and tweak
npm run film:render              # -> out/zaifi-pipeline.mp4
```

Remotion is free for individuals and companies of up to 3 people; larger for-profit companies need a Remotion company license (remotion.dev/license).

## Layout

```
src/
  config.ts              site settings and TODOs
  content.ts             FAQ, plans, notes, comparison matrix (also feeds JSON-LD)
  lib/bh001.ts           the BH-001 drawing as geometry
  lib/fit.ts             TLS line fit, Pratt circle fit, seeded noise
  components/*.astro     page sections
  components/react/*     islands: CinematicHero (scroll-scrubbed, Three.js scanner), ArcZoom,
                         CostCalculator, OutputFormats, Accordion, StickyCta
  remotion/              film composition + CLI entry (MP4 export)
  scripts/motion.ts      Lenis + GSAP scroll choreography
  styles/                tokens, sections, islands, cinematic.css (paper-art system + hero)
public/
  bh-001/                scan, aligned scan, cleaned scan, output
  llms.txt               plain-language product summary for AI crawlers (GEO)
  og.jpg                 1200 × 630 share image
```

Chapter transitions and background motion live in `scripts/ambient.ts`, `styles/ambient.css`, `components/Ambient.astro` (one faint construction drawing per chapter) and `components/SectionCut.astro` (cutting-plane lines). The proof and cost sections slide over the stage above them; that extra screen is built into the section heights, so the scroll stories keep their pacing. Each chapter's words arrive in sequence (`scripts/motion.ts`).

## Case studies

One Markdown file each in `src/case-studies/`, built to `/case-studies/<file name>/`. The writing rules are in `case-studies/BRIEF.md` and the question backlog in `case-studies/prompts.md`. New files are `draft: true`: visible under `npm run dev`, left out of the live site, `sitemap.xml` and `llms.txt` until a person sets `draft: false`. A scheduled task on the maintainer's machine (`zaifi-case-study-draft`, Mondays 10:00) drafts the next one.

Motion respects `prefers-reduced-motion` (the hero becomes one still: the rebuilt sheet with its layers lifted). The hero works without WebGL (CSS fallback) and without JavaScript (shows the rebuilt sheet).
