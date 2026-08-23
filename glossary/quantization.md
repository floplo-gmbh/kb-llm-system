---
id: term:quantization
type: term
title: Quantization
term_de: Quantisierung
description: Präzision der Modellgewichte an einem Endpoint — eine eigene Achse, die nicht
  verlässlich im Endpoint-Slug steckt und sich ohne Slug-Änderung ändern kann.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-04
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# Quantization

Die **Präzision der Modellgewichte**, mit der ein [Endpoint](./endpoint.md) ein Modell ausliefert
(FP8, INT8, INT4, …). Zwei Feststellungen:

1. Quantisierung ist eine **eigene Achse** — sie steckt nicht verlässlich im Endpoint-Slug;
   derselbe Slug kann verschiedene Quantisierungen bedienen, und verschiedene Slugs dieselbe.
2. Sie kann sich **am selben Endpoint ohne Slug-Änderung ändern** — deshalb gilt: filtern *und*
   protokollieren, nicht filtern *statt* protokollieren. Was dem System am [Call](./call.md)
   gemeldet wurde, steht in `servedQuantization` (Kap. 5).
