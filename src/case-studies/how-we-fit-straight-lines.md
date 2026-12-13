---
title: "How we fit straight lines, even upright ones"
description: "Measuring straight to the line works the same at every angle."
date: 2026-11-28
updated: 2026-12-13
category: Engineering note
order: 2
draft: false
---

The simplest way to fit a line measures the error straight up and down. That works for flat lines and fails on nearly upright ones, and a drawing is full of those.

## Why a line needs fitting at all

A ruled ink line looks perfectly straight from arm's length. Zoom in and it is a fuzzy band several pixels wide, with rough edges, little gaps and the odd blob. A CAD line is different. It has two end points and no thickness.

So the job is to find the one true line that best stands for all those pixels. That is called fitting.

## The usual method, and where it breaks

The method most people learn first is ordinary least squares. It draws the line that makes the errors small, where each error is measured **straight up and down** from the pixel to the line.

For a nearly flat line this works well. Now turn the line upright. A pixel that sits a hair to the side of a steep line is a long way above or below it. Tiny wobbles in the ink become huge errors, and the fitted line tilts to chase them. A perfectly vertical line cannot be written in that form at all.

Engineering drawings are full of upright lines: the sides of a plate, the edges of a shaft, the walls of a slot.

## Measuring the short way

Total least squares changes one thing. It measures each error along the **shortest** path from the pixel to the line, at right angles to it.

That distance does not care which way the line points. Turn the whole sheet by any angle and the answer turns with it. A wall fits as well as a base.

## Why the answer is direct

You might expect the computer to try many lines and keep the best. It does not need to.

The best line always passes through the average position of the pixels. Its direction is the direction in which the pixels are most spread out. Both can be calculated straight from the pixel positions, in one pass, with a short formula.

That has two useful results:

- There are no settings to tune and no starting guess to get wrong.
- The same scan gives the same line, every time.

## What fitting cannot do for you

A fit is only as good as the pixels you give it.

- **Stray marks pull the line.** If a stain or a note touches the line and its pixels are included, the line leans toward them. The sheet has to be cleaned first.
- **A curve will still get a straight answer.** Fit a line to a gentle arc and you get a line. Something has to decide what is straight and what is round before fitting.
- **Slant is not corrected.** A photo taken at an angle gives a well-fitted line in the wrong place. Scan flat.

## How to check the lines in your own drawing

1. Pick two edges that should be parallel and measure the gap at both ends.
2. Pick a corner that should be square and measure the angle.
3. Compare a long side with the size written on the drawing.

If any of these is off, look at the scan before you blame the fit. A tilted or stretched picture is the usual cause. The full list is in [how to check that a converted drawing is accurate](/blog/check-converted-cad-drawing-accuracy/).
