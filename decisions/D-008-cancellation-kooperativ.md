---
id: decision:D-008-cancellation-kooperativ
type: decision
title: Kooperative Cancellation mit Step-Grenzen-Garantie
description: Kooperative Cancellation mit Step-Grenzen-Garantie
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:cooperative-cancellation
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-008 — Kooperative Cancellation mit Step-Grenzen-Garantie

## Kontext

Ein laufender [Run](../glossary/run.md) soll abbrechbar sein. Hartes Töten des Prozesses mitten in einer Tool-Ausführung erzeugt genau die inkonsistenten Zustände, die das Step-Modell verhindern soll.

## Alternativen

1. **Prozess killen** — unklarer Tool-Zustand, kaputte Audits.
2. **Kooperativ:** Cancel-Flag am Run (DB), Prüfung an jeder Step-Grenze, laufende HTTP-Calls abbrechen wo möglich; laufende nicht-idempotente [Tools](../glossary/tool.md) zu Ende führen.

## Entscheidung

Variante 2, mit expliziter Garantie: **Wirkung spätestens an der nächsten Step-Grenze.**

## Konsequenzen

- Positiv: konsistente Zustände; funktioniert in Sync- wie Worker-Ausführung (DB-Flag statt Prozess-Signal).
- Negativ: Cancel ist nicht sofort — die Garantie macht die Latenz ehrlich und planbar.
