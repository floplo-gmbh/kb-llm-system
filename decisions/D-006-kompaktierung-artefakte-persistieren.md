---
id: decision:D-006-kompaktierung-artefakte-persistieren
type: decision
title: Kompaktierungs-Artefakte persistieren statt beim Resume neu berechnen
description: Kompaktierungs-Artefakte persistieren statt beim Resume neu berechnen
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:context-compaction
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w2
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-006 — Kompaktierungs-Artefakte persistieren statt beim Resume neu berechnen

## Kontext

Resume rekonstruiert den Message-Kontext aus [Steps](../glossary/step.md). Kompaktierung (LLM-Summarization) ist aber nichtdeterministisch und kostet Geld — beim Resume neu gerechnet, wäre Resume weder deterministisch noch gratis.

## Alternativen

1. **Neu berechnen** — nichtdeterministisch, teuer, langsam.
2. **Kompaktierung beim Resume überspringen** — der Kontext explodiert genau dann, wenn der [Run](../glossary/run.md) lang war.
3. **Summaries/Trimmings als Run-State-Artefakte persistieren**; Resume spielt sie ab.

## Entscheidung

Variante 3. `MessageBag = f(Input, Steps[], Artefakte)` — Resume ist ein reiner Lese-und-Weiter-Vorgang.

## Konsequenzen

- Positiv: deterministisches, kostenloses Resume; Artefakte erklären zudem, wie der gesendete Kontext entstand (Audit-Kohärenz).
- Negativ: zusätzliches Entity (`LlmRunArtifact`) mit Step-Range-Semantik.
