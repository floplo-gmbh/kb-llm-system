---
id: term:endpoint
type: term
title: Endpoint
term_de: Endpunkt
description: Die konkrete, vom Provider bediente Ausführungsstelle eines Modells — bei
  Aggregatoren der Upstream-Anbieter samt Variante und Region, bei Direktanbindung meist
  implizit.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-03
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# Endpoint

Die **konkrete, vom [Provider](./provider.md) bediente Ausführungsstelle eines Modells**. Bei
Aggregatoren (z. B. OpenRouter) ist das der Upstream-Anbieter samt Variante und Region; bei
Direktanbindung existiert meist genau ein Endpoint, der dann implizit bleibt.

[ModelRef](./model-ref.md) benennt, *was angefordert wurde*. Der Endpoint benennt, *wer
tatsächlich bedient hat*. Beides fällt nur bei Direktanbindung zusammen.

Ein Endpoint kann eigene Preise, eigene Capabilities, eine eigene [Quantization](./quantization.md)
und eine eigene Datenresidenz haben — bei einem Aggregator unterscheiden sich zwei Endpoints
desselben Modells in genau diesen Achsen. Der **Endpoint-Slug** ist der Identifikator in der
Sprache des Providers und für das System opak. Der tatsächlich bedienende Endpoint eines
[Calls](./call.md) wird als `servedEndpoint` im Audit festgehalten (Kap. 5). Welche Slugs und
Mechaniken die Anbieter heute kennen, steht in [Prompt Caching](../reference/prompt-caching.md),
nicht hier — Anbieter-Realität veraltet in Monaten, dieser Begriff gilt in Jahren.
