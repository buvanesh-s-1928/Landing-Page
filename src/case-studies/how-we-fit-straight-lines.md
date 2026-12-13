---
title: "How we fit straight lines, even upright ones"
description: "Measuring straight to the line works the same at every angle."
date: 2026-11-28
category: Engineering note
order: 2
draft: false
---

The simplest way to fit a line measures the error straight up and down. That works for flat lines and fails on nearly upright ones, and a drawing is full of those.

ZAiFi CAD measures the shortest distance from each ink pixel to the line instead, so an upright wall fits as well as a flat base. This is called total least squares. It gives the answer directly, with no settings to tune, and the same input always gives the same line.
