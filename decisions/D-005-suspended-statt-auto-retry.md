---
id: decision:D-005-suspended-statt-auto-retry
type: decision
title: SUSPENDED statt Auto-Retry bei unsicherem Tool-Zustand
description: SUSPENDED statt Auto-Retry bei unsicherem Tool-Zustand
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:step-state-machine
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-07-09 00:00:00+00:00 }
---

# D-005 — SUSPENDED statt Auto-Retry

## Kontext

Crash-Recovery findet einen Tool-Step im Status `RUNNING`. Das [Tool](../glossary/tool.md) könnte seinen Seiteneffekt (E-Mail gesendet, Buchung angelegt) bereits ausgeführt haben — oder nicht. Von außen ist das nicht feststellbar.

## Alternativen

1. **Immer automatisch wiederholen** — bequem, aber riskiert doppelte Seiteneffekte (doppelte E-Mail, doppelte Buchung).
2. **Immer abbrechen (`FAILED`)** — sicher, aber wirft legitime lange Läufe weg und macht Resumability wertlos.
3. **Typabhängig:** idempotente Tools wiederholen; nicht-idempotente → `SUSPENDED(uncertain_tool_state)` mit expliziter Entscheidung (Mensch oder Policy).

## Entscheidung

Variante 3. Tools deklarieren `idempotent` im Deskriptor; zusätzlich erhält jeder Tool-Step einen Idempotenz-Key über den Tool-Kontext, damit Tools Exactly-Once an externe APIs durchreichen können.

## Konsequenzen

- Positiv: Keine stillen Doppel-Seiteneffekte — die einzige ehrliche Antwort auf ein unentscheidbares Problem.
- Negativ: Betriebsreibung — ein suspendierter Cron-Agent braucht Aufmerksamkeit (kompensiert durch Notification via [Event-Sink](../glossary/event-sink.md) und die Admin-Warteschlange suspendierter [Runs](../glossary/run.md)).
- Folge-Design: MCP-Tools sind per Default `idempotent: false` — fremden Servern Idempotenz zu unterstellen wäre genau die Annahme, die irgendwann eine doppelte Buchung produziert.
