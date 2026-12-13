---
title: "Cleaning a sheet in under three seconds"
description: "Why a simple brightness table removes coffee stains and folds so quickly."
date: 2026-11-28
updated: 2026-12-13
category: Engineering note
order: 4
draft: false
---

Most scan damage is about shade. Stains are warm middle tones, folds are soft shadows, and specks are scattered dots. Ink is the darkest and most even thing on the page.

## What damage looks like to a computer

To you, a coffee ring and a pencil line are obviously different things. To a computer, a gray scan is a table of numbers from 0 (black) to 255 (white). The useful news is that the different kinds of damage tend to live at different shades.

| What is on the sheet | How it usually looks |
| --- | --- |
| Ink | The darkest and most even marks |
| Coffee and oil stains | Warm middle tones |
| Folds and creases | Soft shadows that fade in and out |
| Specks and dust | Small dots, scattered |
| Paper | The lightest areas |

## One table, one pass

Instead of thinking about each pixel on its own, you can decide once what every shade should become. That is a lookup table: 256 entries, one for each shade. Dark shades stay dark. Light and middle shades turn white.

Then each pixel costs a single read from the table. A scan has millions of pixels, and a computer can do millions of table reads very quickly. This is the core of how ZAiFi CAD clears coffee rings, folds and 4,000+ specks in under 3.0 seconds, with no cleanup by you first.

## Choosing where to cut

The hard part is deciding which shade is the border between ink and paper.

One cut for the whole sheet is simple, and a well-known method from 1979, by Nobuyuki Otsu, picks it automatically from the spread of shades. It works when the sheet is evenly lit.

Old sheets often are not. One corner may be yellowed and another faded. Then the border has to be chosen area by area, so that faint ink on clean paper is kept and a dark stain elsewhere is still removed.

## The specks that remain

After the shades are sorted, small dark dots are left. These are easy to judge by size. A dot of a few pixels with nothing near it is dust. A short dash that lines up with other dashes is part of a hidden line or a center line, and must stay. Size alone is not enough: the neighbors matter.

## What cleaning cannot do

- **Ink under a dark stain.** If the stain is as dark as the line, shade cannot separate them.
- **Missing paper.** A torn corner is gone.
- **Erased or faded-out lines.** There is nothing left to find.
- **Notes written across the drawing.** They are ink, so they survive cleaning and have to be told apart from the part itself.

## How to help it

- Scan in gray or color, not black and white. A black and white scan throws away the difference in shade that cleaning depends on.
- Use 300 ppi or more.
- Flatten folds gently and light the sheet evenly.

For badly damaged sheets, see [can a torn or stained drawing still be converted](/blog/convert-torn-or-stained-drawing-to-cad/).
