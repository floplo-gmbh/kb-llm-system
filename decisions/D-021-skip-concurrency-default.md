---
id: decision:D-021-skip-concurrency-default
type: decision
title: Concurrency-Default skip — mit run.skipped-Event
description: Concurrency-Default skip — mit run.skipped-Event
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

# D-021 — Concurrency-Default skip — mit run.skipped-Event

## Kontext

Der stündliche [Agent](../glossary/agent.md) läuft noch, der nächste [Trigger](../glossary/trigger.md) kommt. Was passiert?

## Alternativen

1. **parallel** — ein doppelt laufender E-Mail-Agent ist gefährlich.
2. **queue** — Rückstau bei dauerhaft zu langsamen Läufen.
3. **skip** mit `run.skipped`-Event, umgesetzt über einen Run-Lock pro (definition, scope); queue/parallel als definierte Opt-ins.

## Entscheidung

Variante 3 als Default.

## Konsequenzen

- Positiv: für Cron-Szenarien ist ein übersprungener Lauf harmlos; Sichtbarkeit über das Event bleibt.
- Negativ: bei knappem Intervall können Läufe systematisch ausfallen — dann bewusst queue wählen.
