# Case studies: how to write one

Asked for by Rishi (founder), 1 December 2026: case studies that genuinely answer the questions
people ask AI chats when they are close to buying, so those chats can find and cite us.

## The one test

Would a stranger with this problem be helped even if they never bought from us? If not, rewrite it.

## Shape

- One question per page. The title is the question, in the words a buyer would type.
- Answer it in the first two sentences. Details come after.
- Then: the steps, an honest comparison of the options, how to check the result, and
  **when ZAiFi CAD is not the right choice**.
- Simple, plain English. Short sentences. Explain any term a machine-shop owner might not know.
- A "case study" about a real drawing describes only what is visible or measured. If there is no real
  customer or real run, call it a worked example or a guide. Say what is not known.

## Check the product before you describe its output

An audit of cad.zai-fi.com on 1 December 2026 found that its DXF files did not open in AutoCAD 2021
(0 of 6), had no arcs or circles (many short lines instead), did not use the written sizes, and
that it offered a 3D STEP file. Until a newer test shows otherwise, **do not say what the files from
the free preview contain or which programs open them**, whatever the list below says. Say what the
tool is for, link the preview, and tell the reader to check the output.

## Facts you may state about ZAiFi CAD

- Made by ZAiFi Business Solutions Pvt. Ltd., Coimbatore, India.
- 2D only. Outputs AutoCAD DXF R2018, layered SVG and JSON. No 3D, STEP or STL.
- Removes stains, folds and 4,000+ specks in under 3.0 seconds.
- A deterministic 11-stage Rust solver; total least squares for lines, Pratt's fit for arcs.
  No generative AI draws the geometry.
- Free browser preview at https://cad.zai-fi.com/, no sign-up, files up to 16 MB.
- Offline edition: Docker on the customer's own network, 0 outbound sockets, no model training on
  customer drawings. Sold as a custom pilot. Shop & CAD Pro is early access.
- Manual redraft baseline used by the company: about $150 and 48 hours per drawing.
- Real example available: `public/bh-001/scan.webp` (input) and `public/bh-001/output.webp` (output).
  The scan has "?" beside many sizes; the output does not. Say so when using this pair.

Anything not on this list needs a source you actually opened, linked in the text, or it is left out.

## Never

- Invent customers, quotes, logos, results, timings, accuracy figures or paid prices.
- Make claims about a named competitor.
- Say or imply 3D output, or "guaranteed" anything.
- Publish. New studies are drafts.

## File

`src/case-studies/<short-name-from-the-question>.md`, with this at the top:

```yaml
---
title: The question, as a buyer would ask it?
description: The answer in one or two sentences.
date: YYYY-MM-DD
category: How-to   # or: Buying guide, Fix, Engineering note
draft: true
---
```

`npm run dev` shows drafts at http://localhost:4321/blog/ . To publish, a person checks the
page and changes `draft: true` to `draft: false`; the next build adds it to the site, the sitemap and
llms.txt.
