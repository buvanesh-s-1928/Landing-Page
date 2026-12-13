---
title: "Why a traced circle comes back in 48 pieces"
description: "Tracing tools follow pixel edges, so one round hole turns into many short lines."
date: 2026-11-28
category: Engineering note
order: 1
draft: false
---

A tracing tool does not know what a circle is. It walks around the dark pixels and copies the edge with short straight lines. One round hole becomes dozens of pieces, broken where the ink faded and tangled wherever there was a coffee stain.

In CAD that means cleanup by hand. On a CNC machine it is worse: every piece becomes its own small move, so the tool stutters around what should be one smooth curve.

ZAiFi CAD treats the ink as a clue, not the answer. It collects the pixels that belong to a curve and asks which circle fits them best.
