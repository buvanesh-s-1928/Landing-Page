---
title: How do I check that a converted CAD drawing is accurate?
description: Compare it with the written sizes, not with how it looks. Check the units, the overall size and every hole, then confirm anything doubtful against the real part.
date: 2026-12-01
order: 7
updated: 2026-12-13
category: How-to
draft: false
---

## The short answer

A converted drawing can look perfect and still be wrong. Measure it. The written sizes are your reference, and the real part is the final word.

## The checklist

1. **It opens.** Use the CAD program you will really work in, and note any errors or repairs.
2. **Units.** Millimeters or inches, as on the original.
3. **Overall size.** Measure width and height. Check both directions: one can be right while the other is not.
4. **Every hole.** Diameter, position, and the spacing between centers.
5. **Real circles and arcs.** Click them. [Segmented circles](/blog/fix-dxf-circles-made-of-line-segments/) need fixing.
6. **Dimension text against geometry.** A label can say 130 while the line beside it measures something else. Measure the line.
7. **Missing and extra lines.** Put the scan underneath the drawing and compare area by area. Look for stains or lettering turned into lines.
8. **Doubtful numbers.** Anything smudged, crossed out or marked "?" needs confirming.
9. **Layers.** Outline, center lines, hidden lines and sizes should be where you expect.
10. **Second pair of eyes** for any part that matters.

## Do not measure off the paper

Paper stretches and shrinks, and scans and photos can distort. Where a size is written, use the written size. Where none is written, measure the real part.

## The drawing itself may be wrong

An old drawing may not match the part as it is made today. Changes are sometimes made on the shop floor and never written down. If you have the part, compare.

## Keep a record

Save the scan with the CAD file, and note who checked it, when, and what was confirmed or changed.

## A ten-minute routine

If time is short, do these five things in this order. They catch the most expensive mistakes first.

1. Units: is a 100 mm side really 100 mm?
2. Overall width and height.
3. Number of holes, then their diameters.
4. Distances between hole centers.
5. Every size marked as doubtful.

## Tools in your CAD program

- **Measure distance** between two points, using snaps so you pick true ends and centers.
- **List or properties** to see what an object really is.
- **AUDIT** in AutoCAD to find errors in the file.
- **Overlay the scan** on a locked layer under the drawing, scaled to the same size. Differences show at once.

## Print it at full size

Print the converted drawing at 1:1 and lay it over the original on a window or light table. Allow for the paper having stretched or shrunk, but large shifts, missing holes and mirrored views stand out clearly. If the part is small, lay the real part on the print.

## Decide what "accurate" means first

Ask what the drawing is for. A sketch for a quote needs less than a file that goes straight to a machine. Write down the tolerance you will accept, and check against that, not against a feeling that it looks right.

## What we can and cannot promise

ZAiFi CAD is our tool for turning scanned 2D drawings into CAD files. We have not published an accuracy figure for it, so treat its output like any other converted drawing: run this checklist before you use it.
