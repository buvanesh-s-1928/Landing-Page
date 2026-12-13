/** Plain-language product summary for AI crawlers, followed by links to the published case studies. */
import type { APIRoute } from 'astro';
import { listCaseStudies } from '../lib/caseStudies';
import { SITE } from '../config';
import { FAQ } from '../content';

export const ABOUT = `# ZAiFi CAD

> ZAiFi CAD turns scanned paper engineering drawings, even torn or stained ones, into clean 2D CAD files: AutoCAD DXF R2018, layered SVG and JSON. Made by ZAiFi Business Solutions Pvt. Ltd., Coimbatore, India. 2D only.

## What it does
- Cleans the scan: removes coffee stains, folds and 4,000+ specks in under 3.0 seconds. No manual cleanup first.
- Draws true geometry: straight lines (total least squares) and true circles and arcs (Pratt's fit), measured from the ink by a deterministic 11-stage Rust solver. No generative AI, so the same scan gives the same drawing.
- Gives you files: DXF for AutoCAD, SolidWorks, Fusion, QCAD and 2D laser/CNC software, plus layered SVG and JSON.
- Can run offline: a Docker installation inside a factory network, with 0 outbound sockets, no cloud upload and no model training on customer drawings.

## Who it is for
CNC machine shops, drawing teams, manufacturing engineers and plants with old paper or PDF drawings that would otherwise cost about $150 and 48 hours each to redraw by hand.

## What it does not do
It does not make 3D STEP or STL files.

## Plans
- Free Browser Preview: $0, no sign-up, files up to 16 MB. ${SITE.appUrl}
- Shop & CAD Pro: early access; convert many drawings at once.
- Offline Plant Edition: custom pilot; runs inside your network with no internet.

## How it differs from tracing tools
Tracing tools trace stains as part of the drawing and break curves into 48+ short lines. ZAiFi CAD fits exact arcs, so a circle comes back as one circle.

## Questions and answers
${FAQ.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}
`;

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL(SITE.url)).toString().replace(/\/$/, '');
  const studies = await listCaseStudies({ drafts: false });
  const guides = studies.length
    ? `\n## Articles (full text: ${base}/llms-full.txt)\n${studies.map((s) => `- [${s.data.title}](${base}/blog/${s.id}/): ${s.data.description}`).join('\n')}\n`
    : '';
  return new Response(ABOUT + guides, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
