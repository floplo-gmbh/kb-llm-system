---
id: decision:D-020-kein-interner-scheduler
type: decision
title: Scheduling gehört dem Host — kein interner Scheduler
description: Scheduling gehört dem Host — kein interner Scheduler
maturity: final
tags: [entscheidung]
relations:
- predicate: specified_in
  target: blueprint:kap-13
- predicate: taught_in
  target: guide:schritt-10
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-020 — Scheduling gehört dem Host — kein interner Scheduler

## Kontext

Background-Agents brauchen Cron-Trigger. Baut das System einen Scheduler ein?

## Alternativen

1. **Interner Scheduler** — Duplikat von Host-Bordmitteln (Cron, Messenger-Schedule, systemd-Timer) mit eigener Zuverlässigkeitslast.
2. **Trigger-API** `startRun(definitionKey, input, trigger, idempotencyKey?)`; das trigger-Feld im Frontmatter ist Seeding-Information für den Host-Scheduler.

## Entscheidung

Variante 2. Self-contained heißt: keine fremde Observability-Plattform nötig — nicht: alle Infrastruktur nachbauen.

## Konsequenzen

- Positiv: Zuverlässigkeit dort, wo sie schon gelöst ist; das System bleibt portabel.
- Negativ: Checkliste #10 muss pro Zielsystem beantwortet werden.
