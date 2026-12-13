---
title: How do I convert an old paper blueprint into a DXF file?
description: Scan it flat, then redraw it by hand, auto-trace it, or use a conversion tool. Whichever you pick, check every size against the paper before you machine anything.
date: 2026-12-01
order: 1
updated: 2026-12-13
category: How-to
draft: false
---

## The short answer

A scan is only a picture. A CAD program cannot select a line or measure a hole in it. To get a DXF file you have to turn that picture into lines, arcs and circles, and there are three common ways to do it.

| Way | What you get | Watch out for |
| --- | --- | --- |
| Redraw it by hand in CAD | A clean drawing, made by a person who can judge what is unclear | Slow and costly. We reckon about $150 and 48 hours per drawing |
| Use an auto-tracing tool | A DXF in minutes | Curves often come out as many short lines, and stains get traced too |
| Use a drawing conversion tool | A DXF quickly, with less work than redrawing | Quality varies from tool to tool and from sheet to sheet. Check all of it |

## Step 1: make a good scan

- Lay the sheet flat and capture all of it, with the edges in view.
- Scan at 300 ppi or more. Maryland State Archives, for example, asks for [at least 300 ppi for maps and plans](https://msa.maryland.gov/msa/intromsa/html/record_mgmt1/scanning.html), and suggests 400 to 600 when there is a lot of fine detail.
- If you photograph it, shoot straight from above in even light, without a flash.
- Keep the original. You will need it to check the result.

## Step 2: convert it

Try one sheet first, not the whole drawer. Pick a typical one, not your cleanest, so the result tells you what the rest will be like.

ZAiFi CAD is our tool for turning scanned 2D drawings into CAD files. There is a [free preview in your browser](https://sketch2cad-web.onrender.com/), with no sign-up, for files up to 16 MB.

## Step 3: check the DXF before you use it

1. Open it in the CAD program you will actually use. If it does not open cleanly, do not use it.
2. Check the units, then measure two or three overall sizes and compare them with the written sizes.
3. Click each hole. It should select as one circle, not as many short pieces.
4. Look for any size that was smudged, crossed out or marked with a question mark, and confirm it.
5. For laser or CNC work, make sure each outline is closed.

The full list is in [how to check that a converted drawing is accurate](/blog/check-converted-cad-drawing-accuracy/).

## An example: a bearing housing

This is the pair shown on our home page: a torn, coffee-stained drawing of a bearing housing, and the clean drawing made from it.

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

## Getting the size right

A scan is measured in pixels. A part is measured in millimeters or inches. Something has to link the two, and if you skip it your drawing can be any size at all.

If you know how the sheet was scanned, the sum is short. At 300 ppi, one pixel on the paper is 25.4 ÷ 300, or about 0.085 mm. If the sheet is drawn half size (1:2), one pixel stands for twice that on the part.

In our preview you can type this figure in the scale box, in millimeters per pixel. If a file comes out with no scale, it is still in pixels. Fix it in your CAD program: in AutoCAD, use SCALE with the Reference option, pick a line, and type the size written on the drawing.

A photo has no fixed ppi. Scale it from a written size, then check a second size at right angles to the first.

## Which DXF, and which units?

DXF is a drawing exchange format from Autodesk, and most 2D CAD and cutting programs read it. It has several versions. If someone else will open your file, ask which version they accept, and say which units you used. A file read as inches when it was drawn in millimeters comes out 25.4 times too big.

## Common mistakes

- **Scanning in pure black and white.** Faint lines vanish and stains turn into solid patches.
- **Trusting how it looks.** A drawing can look neat and be wrong. Measure it.
- **Converting the whole drawer first.** Test one sheet, then decide.
- **Throwing away the paper.** Keep it until the CAD file has been checked and used.

## When this is not the right choice

- **You need a 3D model.** ZAiFi CAD is for 2D drawings.
- **The drawing cannot leave your building.** The free preview runs on our servers. See [how to digitize confidential drawings](/blog/digitize-confidential-drawings-offline/).
- **The sheet is too damaged to read.** If you cannot read a size, software should not be trusted to guess it. Measure the part.
