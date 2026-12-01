---
title: How do I convert an old paper blueprint into a DXF file?
description: Scan it flat, then either redraw it by hand, auto-trace it, or use a tool that rebuilds true lines and circles. Whichever you pick, check the sizes before you machine anything.
date: 2026-12-01
draft: true
---

## The short answer

A scan is only a picture. A CAD program cannot select a line or measure a hole in it. To get a DXF file you have to turn that picture into lines, arcs and circles, and there are three common ways to do it.

| Way | What you get | Watch out for |
| --- | --- | --- |
| Redraw it by hand in CAD | A clean drawing, made by a person who can judge what is unclear | Slow and costly. We reckon about $150 and 48 hours per drawing |
| Use an auto-tracing tool | A DXF in minutes | Curves often come out as many short lines, and stains get traced too |
| Use a tool that rebuilds the geometry, such as ZAiFi CAD | Straight lines, arcs and circles, on separate layers | It is 2D only, and you still have to check it |

## Step 1: make a good scan

- Lay the sheet flat and capture all of it, with the edges in view.
- Use a scanner if you can. 300 dpi is a common choice for line drawings.
- If you photograph it, shoot straight from above in even light, without a flash.
- Keep the original. You will need it to check the result.

## Step 2: convert it

With ZAiFi CAD you upload the scan (up to 16 MB) to the [free preview in your browser](https://cad.zai-fi.com/). There is no sign-up. It removes stains, folds and specks, then fits straight lines and true circles and arcs to the ink. It does not use generative AI to draw. You can download DXF R2018, layered SVG and JSON.

## A real example: a bearing housing

This is a torn, coffee-stained drawing of a bearing housing, and the clean drawing made from it.

<div class="ba">
  <figure>
    <img src="/bh-001/scan.webp" width="1024" height="1536" alt="Before: a torn, stained hand drawing of a bearing housing" />
    <figcaption>Before: the scan.</figcaption>
  </figure>
  <figure>
    <img src="/bh-001/output.webp" width="958" height="1412" alt="After: the clean CAD drawing of the same bearing housing" />
    <figcaption>After: the clean drawing.</figcaption>
  </figure>
</div>

The sheet holds a front view, a top view, a section view (A-A), notes and a title block: part name, cast iron, scale 1:1, sizes in millimeters.

**One thing to notice.** On the old sheet, many sizes have a question mark beside them, such as "100?", "R50?" and "Ø50?". Someone was not sure of them. The clean drawing shows those numbers without the question marks. A clean drawing can look more certain than its source was, so confirm each of those sizes against the real part, or with whoever owns the drawing, before using them.

## Step 3: check the DXF before you use it

1. Open it in your CAD program and confirm the units are millimeters (or whatever your drawing used).
2. Measure two or three overall sizes and compare them with the paper.
3. Check every hole: its diameter, and its distance from the next one.
4. Look for any size that was smudged, crossed out or marked with a question mark, and confirm it.
5. Switch layers off one at a time (outline, center lines, hidden lines, sizes) to spot lines that landed on the wrong one.
6. For laser or CNC work, make sure each outline is closed.

## When this is not the right choice

- **You need a 3D model.** ZAiFi CAD is 2D only. It does not make STEP or STL files.
- **The drawing cannot leave your building.** The free preview runs on our servers. For private drawings there is an offline edition that runs inside your factory network, set up as a custom pilot.
- **The sheet is too damaged to read.** If you cannot read a size, software should not be trusted to guess it. Measure the part.

## Which programs open the DXF?

DXF is a widely supported exchange format. The DXF from ZAiFi CAD opens in AutoCAD, SolidWorks, Fusion, QCAD, and 2D laser and CNC software.
