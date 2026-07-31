---
id: term:pricing
type: term
title: Pricing
term_de: Preisangabe
description: Zeitlich versionierte Preiszeile pro Modell (Input-/Output-Preis pro
  Million Tokens, validFrom).
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-03
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Pricing

**Zeitlich versionierte Preiszeile** pro Modell (Input-/Output-Preis pro Million Tokens, `validFrom`). Jeder [Run](./run.md) rechnet mit dem Preis-Snapshot seiner Laufzeit; Kosten werden in Mikro-Währungseinheiten geführt.
