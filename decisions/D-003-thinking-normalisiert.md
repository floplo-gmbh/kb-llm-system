---
id: decision:D-003-thinking-normalisiert
type: decision
title: Thinking als normalisierter Parameter trotz Lossy-Mapping
description: Thinking als normalisierter Parameter trotz Lossy-Mapping
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:parameter-modell
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-05
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-003 — Thinking als normalisierter Parameter trotz Lossy-Mapping

## Kontext

Reasoning-/Thinking-Steuerung ist pro [Provider](../glossary/provider.md) verschieden (Anthropic budget_tokens, OpenAI reasoning_effort, andere: nichts). Agent-Definitionen sollen modellwechselfest sein.

## Alternativen

1. **Reiner Passthrough** via `providerOptions` — drückt Provider-Spezifika in jede Definition; Modellwechsel bricht Konfiguration.
2. **Normalisierter Parameter** `thinking: { enabled, budgetTokens? }` mit Mapping pro Provider — verlustbehaftet (Budget-zu-Effort-Heuristik).

## Entscheidung

Variante 2. Der **gemappte** Wert wird geloggt; Exotisches bleibt via `providerOptions` möglich; das Capability-Flag entscheidet über Anwendbarkeit.

## Konsequenzen

- Positiv: Definitionen überleben Modellwechsel; ein Vokabular im ganzen System.
- Negativ: Das Mapping ist eine Heuristik — bewusst dokumentierter Verlust.
