---
title: How do I get a scanned drawing ready for laser or CNC cutting?
description: Turn it into a DXF with real lines, arcs and circles, keep only the lines to be cut, close every outline, and confirm the sizes. Cut one test part before a batch.
date: 2026-12-01
order: 6
category: How-to
draft: false
---

## The short answer

A machine cannot cut from a picture. You need a DXF where each outline is closed, nothing is drawn twice and the sizes match the written ones.

## Step by step

1. **Convert the scan** into CAD geometry. [Here are the ways to do it](/blog/convert-paper-blueprint-to-dxf/).
2. **Set the units**, then scale the drawing to a written size. Check a second size at right angles to the first. A photo taken at a slant can be right one way and wrong the other.
3. **Keep only what gets cut.** Remove dimensions, notes, the border, the title block and center lines, or move them to a layer your cutting shop will ignore.
4. **Remove doubled lines.** A line drawn twice can be cut twice. In AutoCAD, [OVERKILL](https://help.autodesk.com/cloudhelp/2020/ENU/AutoCAD-Core/files/GUID-44B9ECFC-752C-4CC5-9DA3-84DBF3B17CA6.htm) removes duplicate and overlapping lines, arcs and polylines.
5. **Close every outline.** Zoom in on the corners and join any gaps.
6. **Check the circles.** Each hole should be one circle. If it is not, [here is how to fix it](/blog/fix-dxf-circles-made-of-line-segments/).

## Ask your cutting shop

- Which DXF version do you accept?
- Which units?
- Do you allow for the width of the cut, or should I?
- What is the smallest hole and narrowest gap for this material and thickness?

## Check before a batch

1. Open the final file fresh, as the shop will.
2. Measure the overall width and height.
3. Count the holes and compare with the paper.
4. Cut one part, ideally in cheap material, and measure it.

## When ZAiFi CAD is not the right choice

ZAiFi CAD is our tool for turning scanned 2D drawings into CAD files, with a [free preview in the browser](https://sketch2cad-web.onrender.com/). Go another way if you need a 3D model, if the drawing is confidential and cannot leave your building, or if the part is simple enough to draw in a few minutes yourself. Whatever makes your file, run the checks above.
