---
id: term:model-ref
type: term
title: ModelRef
term_de: Modellreferenz
description: Wertobjekt (providerKey, modelId) — macht „Modellwahl' zu einer präzisen
  Angabe statt eines Strings irgendwo.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-01
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# ModelRef

Wertobjekt **`(providerKey, modelId)`** — macht „Modellwahl" zu einer präzisen Angabe statt eines Strings irgendwo. Überall, wo ein ModelRef erwartet wird, ist alternativ ein [ModelTier](./model-tier.md) erlaubt. Ein ModelRef adressiert das angeforderte Modell, nicht den bedienenden [Endpoint](./endpoint.md) — beides fällt nur bei Direktanbindung zusammen.
