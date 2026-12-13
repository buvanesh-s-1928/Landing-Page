# ZAiFi CAD landing page

Static marketing site and blog for ZAiFi CAD: paper drawings rebuilt as real 2D geometry.

**Stack:** Astro 7 (static HTML, good for SEO and AI search), plain CSS and a few lines of vanilla JavaScript. React and Remotion are used only for the pipeline film (MP4 export).

**Design ("Shop Signal"):** off-white paper, black does the work, orange marks only live action, and the ASME layer colours appear inside drawings as information. Type is Archivo with IBM Plex Mono labels. All tokens are in `src/styles/site.css`; the web app (`sketch2cad-prototype`) carries the same ones. The Figma source is the "ZAiFi" redesign file.

**Motion:** text is visible from the first frame and no section waits for scrolling. The hero plays once (the scan lands, the orange line sweeps, the lines draw, the layers lift) and then the visitor drags the before/after slider. `prefers-reduced-motion` shows the finished state.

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
| `src/config.ts` | `contactEmail` (still a placeholder, so "Book a pilot" goes nowhere), `linkedin` |
| Hosting | On Vercel the site's address comes from the project's production domain (`astro.config.mjs`); keep "Enable access to System Environment Variables" ticked. On another host, set `SITE_URL` there. It feeds canonical and Open Graph URLs, `sitemap.xml`, `robots.txt`, `rss.xml` and `llms.txt` |
| `src/components/Logo.astro`, `public/favicon.svg` | Swap in the real logo if there is one (current mark is a bearing-housing pictogram) |

Every "Upload a drawing" action links to the CAD app at `appUrl` in `src/config.ts` (https://cad.zai-fi.com/). The Free plan link in `src/content.ts` uses the same address.

## What is real and what is illustrative

- `public/bh-001/scan.webp` and `public/bh-001/output.webp` are the real BH-001 input scan and output (the output is the app screenshot, cropped to the sheet, without the player controls). The hero links to both.
- `public/bh-001/scan-aligned.webp` is the same scan, warped with a thin-plate spline onto the output's layout so the hero slider lines up. The page says so.
- `src/lib/bh001.ts` is the BH-001 drawing rebuilt as LINE / ARC / CIRCLE entities, traced from the output. It draws the hero's "after" side and the article thumbnails. For a 1:1 file, replace it with the engine's own layered SVG / Sketch JSON export.
- The 48-piece circle in "A circle should be one circle" is labelled as an illustration.
- No logos, testimonials or paid prices anywhere, as briefed. Every number comes from the brief: under 3.0 s, 4,000+ specks, 11 stages, 16 MB, $150 and 48 hours, 0 outbound sockets.

## Pipeline film as MP4 (Product Hunt, LinkedIn)

The film is a Remotion composition (`src/remotion/PipelineFilm.tsx`). It is not on the page, but it renders to a video for launch posts:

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
  content.ts             steps, FAQ, plans, comparison table, glossary (also feeds JSON-LD)
  content.config.ts      the article schema
  case-studies/          the blog articles, one Markdown file each
  lib/bh001.ts           the BH-001 drawing as geometry
  lib/fit.ts             TLS line fit, Pratt circle fit, seeded noise (film)
  components/            Nav, Footer, Hero, Drawing, PostCard, Logo
  pages/                 home, blog, rss.xml, sitemap.xml, robots.txt, llms.txt, llms-full.txt
  styles/site.css        the whole design system
  remotion/              film composition + CLI entry (MP4 export)
public/
  bh-001/                scan, aligned scan, cleaned scan, output
  og.jpg                 1200 × 630 share image
vercel.json              permanent redirects from the old /case-studies/ addresses
```

## Blog

One Markdown file each in `src/case-studies/`, built to `/blog/<file name>/`. Frontmatter: `title`, `description`, `date`, optional `updated`, `category` (How-to, Buying guide, Fix or Engineering note), `order`, `draft`. The writing rules are in `case-studies/BRIEF.md` and the question backlog in `case-studies/prompts.md`. New files are `draft: true`: visible under `npm run dev`, left out of the live site, sitemap, feed and `llms.txt` until a person sets `draft: false`. A scheduled task on the maintainer's machine (`zaifi-case-study-draft`, Mondays 10:00) drafts the next one.
