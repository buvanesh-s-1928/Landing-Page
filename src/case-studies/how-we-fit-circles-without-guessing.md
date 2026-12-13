---
title: "How we fit circles without guessing"
description: "A known math method finds the circle that matches your ink. No AI decides what you meant."
date: 2026-11-28
category: Engineering note
order: 3
draft: false
---

For curves, ZAiFi CAD uses Pratt’s circle fit, a method published in 1987. It finds the circle that best matches the inked pixels, and it stays accurate even on short arcs, where simpler methods tend to give circles that are too small.

Like the line fit, it always gives the same result for the same input. Nothing guesses what the drawing probably looked like. When your machinist works from the drawing, the shapes should come from the ink on the page.
