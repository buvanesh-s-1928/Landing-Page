---
title: "How we fit circles without guessing"
description: "A known math method finds the circle that matches your ink. No AI decides what you meant."
date: 2026-11-28
updated: 2026-12-13
category: Engineering note
order: 3
draft: false
---

For curves, ZAiFi CAD uses Pratt’s circle fit, a method published in 1987. It finds the circle that best matches the inked pixels, and it stays accurate even on short arcs, where simpler methods tend to give circles that are too small.

## The question

You have a few hundred dark pixels along a curve. Which circle do they come from? A circle needs only three numbers: two for the center and one for the radius. The task is to pick the three numbers that put the circle closest to all the pixels at once.

## Why three points are not enough

Any three points that are not in a row give exactly one circle. It is tempting to take three and be done.

Ink is rough, though. Move one of those points by a pixel or two and the center can jump, especially if the three points are close together. Using every pixel spreads the roughness out, so no single bump decides the answer.

## Short arcs are the hard case

A full circle is easy. The pixels surround the center and hold it in place.

A short arc, such as a rounded corner, is much harder. Many different circles pass close to a short piece of curve: a slightly bigger one with its center further away looks almost the same. Some simple fitting methods have a known habit here. On short, noisy arcs they give circles that are too small.

## Pratt's method

For curves, ZAiFi CAD uses a circle fit published by Vaughan Pratt in 1987. In plain words, it judges how far the pixels are from the circle in a way that does not quietly favour small circles. That makes it much steadier on short arcs.

It is also direct. It solves for the answer from the pixel positions instead of guessing and improving. The same input always gives the same circle.

## Nothing guesses what you meant

A fit is arithmetic. No model decides that the hole "probably" was 10 mm, or that two holes "should" match. When your machinist works from the drawing, the shapes should come from the ink on the page.

That also means a fit will not repair a drawing. If the original circle was sketched as an oval, or the photo was taken at a slant, the fitted circle is only the closest circle to what is on the sheet.

## Where to be careful

- **Very short arcs.** Even a good method is less certain with less curve. Check corner radii against the written value.
- **Broken or faded curves.** A missing piece reduces what the fit has to work with.
- **Ellipses.** A tilted view or a slanted photo turns circles into ovals. Scan flat.
- **Touching lines.** A center line or leader crossing the curve can be picked up with it.

## Check every circle

1. Click it. It should be one object with a diameter.
2. Compare the diameter with the size written on the sheet. The written size wins.
3. Compare the distance between hole centers with the drawing.
4. For a part that matters, measure the real part.

If your file shows rings of short lines where circles should be, read [why a traced circle comes back in 48 pieces](/blog/why-a-traced-circle-comes-back-in-48-pieces/).
