---
title: "Why a traced circle comes back in 48 pieces"
description: "Tracing tools follow pixel edges, so one round hole turns into many short lines."
date: 2026-11-28
updated: 2026-12-13
category: Engineering note
order: 1
draft: false
---

A tracing tool does not know what a circle is. It walks around the dark pixels and copies the edge with short straight lines. One round hole becomes dozens of pieces, broken where the ink faded and tangled wherever there was a coffee stain.

## A scan has no circles in it

A scanned drawing is a grid of small squares, each one lighter or darker. You see a hole because your eye joins the dark squares into a ring. The file holds no ring. It holds no center and no diameter either.

A CAD drawing is the opposite. A circle is stored as two things: where its center is, and how big its radius is. That is why you can click it, dimension it and snap to the middle of it. Turning the first kind of picture into the second is the whole problem.

## What a tracing tool does

A tracing tool does not know what a circle is. It walks along the boundary between dark and light and writes down where it went. The result follows every step of the pixel grid, so it is jagged.

To tidy it, the tool keeps only some of the points and joins them with straight lines. A common way to choose them is to drop any point that barely changes the shape. The curve that was smooth on paper is now a many-sided polygon.

One round hole becomes dozens of pieces. How many depends on the size of the hole, the sharpness of the scan and the settings of the tool. Forty-eight is a typical kind of number, not a fixed one.

## Why stains and faded ink make it worse

The tracer has no idea which dark marks are ink. A coffee ring has an edge, so the ring gets traced. A fold casts a soft shadow, so the shadow may get traced too.

Faded ink does the opposite damage. Where the line almost disappears, the chain breaks. The hole is no longer a closed shape, and software that needs a closed outline, such as a cutting program, will refuse it or cut it wrongly.

## What it costs you later

- **On the screen.** You cannot put a diameter dimension on a ring of short lines. Snapping to the center does not work, because there is no center.
- **On the machine.** Every short line is its own small move. The machine may slow down, speed up and slow down again around what should be one smooth curve. The edge can show flat spots.
- **In changes.** To make a hole 2 mm bigger, you should be able to edit one number. With segments you delete them and draw again.

## The other way round

A better approach treats the ink as a clue, not as the answer. First decide which dark pixels belong to the same curve. Then ask one question: which circle sits closest to all of them?

The answer is a center and a radius. Small bumps in the ink average out, and a small gap does not matter, because the circle carries on through it. ZAiFi CAD works this way. The method is explained in [how we fit circles without guessing](/blog/how-we-fit-circles-without-guessing/).

## Check any converted file in one minute

1. Click the edge of a hole. The whole circle should light up, not a short piece of it.
2. Open its properties. You should see a diameter.
3. Zoom in very close. A true circle stays round at any zoom.

Do this on every file, whichever tool made it, ours included. If a hole fails the test, [here is how to fix it](/blog/fix-dxf-circles-made-of-line-segments/).
