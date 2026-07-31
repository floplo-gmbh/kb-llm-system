---
id: decision:D-004-schema-strategiekette
type: decision
title: JSON-Schema als Strategie-Kette mit immer-lokaler Validierung
description: JSON-Schema als Strategie-Kette mit immer-lokaler Validierung
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:json-schema-strategiekette
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-04
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-004 — JSON-Schema als Strategie-Kette mit immer-lokaler Validierung

## Kontext

Structured Output soll garantiert schema-konform sein — aber nicht jeder [Provider](../glossary/provider.md) unterstützt natives response_format, und Provider-Strict-Modes sind unterschiedlich verlässlich.

## Alternativen

1. **Nur native Unterstützung** — schließt Provider aus; der Vertrag hängt vom Provider ab.
2. **Nur Prompt + Retry** — verschenkt native Qualität.
3. **Kette:** nativ → Tool-Trick (erzwungener Single-Tool-Call, Schema = Parameter) → Prompt + Feedback-Retry (max. N); **lokale Validierung immer**, auch bei nativem Support.

## Entscheidung

Variante 3. Der Client-Vertrag lautet: schema-konformes `structured`-Feld oder `SchemaValidationError` — unabhängig vom Provider.

## Konsequenzen

- Positiv: ein Vertrag für alle Provider; Provider-Strictness ist Optimierung, nicht Grundlage.
- Negativ: Feedback-Retries kosten Tokens — begrenzt durch N.
