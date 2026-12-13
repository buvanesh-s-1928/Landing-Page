---
title: "Cleaning a sheet in under three seconds"
description: "Why a simple brightness table removes coffee stains and folds so quickly."
date: 2026-11-28
category: Engineering note
order: 4
draft: false
---

Most scan damage is about shade. Stains are warm middle tones, folds are soft shadows, and specks are scattered dots. Ink is the darkest and most even thing on the page.

A lookup table turns each shade of the scan into a new shade in a single pass, so separating ink from damage costs one table read per pixel. Run across the whole sheet at once, this is the core of how ZAiFi CAD clears coffee rings, folds and 4,000+ specks in under 3.0 seconds, with no cleanup by you first.
