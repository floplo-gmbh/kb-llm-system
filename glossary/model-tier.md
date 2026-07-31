---
id: term:model-tier
type: term
title: ModelTier
term_de: Modellstufe
description: Semantischer Modell-Alias (fast, standard, reasoning), vom Modellkatalog
  zur Laufzeit in einen konkreten ModelRef aufgelöst — pro Umgebung/Mandant konfigurierbar.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# ModelTier

**Semantischer Modell-Alias** (`fast`, `standard`, `reasoning`), vom Modellkatalog zur Laufzeit in einen konkreten [ModelRef](./model-ref.md) aufgelöst — pro Umgebung/Mandant konfigurierbar. System-Tasks (Kompaktierung, Titel, Attachment-Beschreibung) defaulten auf `fast`. Das Audit loggt Tier **und** aufgelösten ModelRef. Warum das LLM nie selbst rohe Modelle wählt: [D-012](../decisions/D-012-keine-freie-modellwahl.md).
