---
title: Why is a circle in my DXF made of tiny line segments, and how do I fix it?
description: Auto-tracing follows the edge of the ink, so a round hole can come out as dozens of short straight lines. Replace each one with a real circle before you cut or dimension the part.
date: 2026-12-01
order: 5
updated: 2026-12-13
category: Fix
draft: false
---

## The short answer

The tool that made the file did not know it was looking at a circle. It copied the edge of the ink as a chain of short straight lines. To fix it, delete the chain and put one real circle in its place.

## How to tell

- Click the edge of a hole. A real circle selects as one object. A segmented one selects a single short piece.
- Open the object's properties. You want a circle or an arc, not a line or a long polyline.
- Zoom in far. Flat sides and corners mean segments.

## Why it matters

- On a CNC or laser machine, each piece is its own small move, so the machine can stutter around what should be one smooth curve.
- You cannot give a ring of lines a diameter dimension, or snap reliably to its center.
- Where the ink was faded or stained, the chain may have gaps, so the outline is not closed.

## How to fix it

**For a few holes: redraw them.**

1. Use your CAD program's three-point circle. Pick three points spread well around the old outline.
2. Set the diameter to the size written on the drawing, not the size you happened to trace.
3. Delete the old segments.
4. Check the center position against the written spacing.

**For many sheets: convert again from the scan.** Use a method that draws circles and arcs, rather than one that only traces edges. Test it on one sheet and click the holes before you trust it with the rest.

## What about OVERKILL?

AutoCAD's [OVERKILL command](https://help.autodesk.com/cloudhelp/2020/ENU/AutoCAD-Core/files/GUID-44B9ECFC-752C-4CC5-9DA3-84DBF3B17CA6.htm) removes duplicate or overlapping lines, arcs and polylines, and combines ones that partly overlap or run on from each other. It is worth running on a traced file, because traced ink often leaves doubled lines. It is not a circle-fitting tool, so do not expect it to turn a ring of short lines back into one circle.

## How to check the fix

1. Select each hole: one object each.
2. Compare each diameter with the written size.
3. Compare the distance between hole centers with the drawing.
4. Check that the outer outline is closed.

## Is it lines, a polyline or a spline?

Segments can hide in three forms, and each is treated differently.

- **Separate lines.** Clicking selects one short piece. In AutoCAD, the LIST command names it a line.
- **A polyline.** Clicking selects the whole ring, so it can pass for a circle. LIST shows many vertices with straight runs between them.
- **A spline.** It looks smooth but is not a circle. It has no single diameter.

A real circle reports a center and a radius. That is the test that matters.

## Arcs are the same problem

Rounded corners and slot ends break up the same way. Redraw them with an arc through three points, or use your program's fillet command on the two straight edges with the written radius. Fillet also makes the curve meet the lines smoothly, which hand-placed arcs often miss.

## Do not just join them

JOIN and PEDIT turn a pile of segments into one polyline. That helps a cutting program see a closed outline, and it makes selection easier. It does not make anything rounder. The flats are still there, now as one object.

## Stop it at the source

- Scan at 300 ppi or more, so curves have enough pixels.
- Scan flat. A slant turns circles into ovals that no tool can read as circles.
- Remove stains before tracing, so they do not add their own chains.
- Choose a converter that creates circle and arc objects, and prove it on one sheet.

## About us

ZAiFi CAD is our tool for turning scanned 2D drawings into CAD files, with a [free preview in the browser](https://sketch2cad-web.onrender.com/). Whatever tool you use, ours included, click the holes and check them.
