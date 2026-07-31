---
id: decision:D-007-limits-als-failed
type: decision
title: Limit-Überschreitung ist FAILED(code=limit_reached), kein eigener Status
description: Limit-Überschreitung ist FAILED(code=limit_reached), kein eigener Status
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
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-007 — Limit-Überschreitung ist FAILED(code=limit_reached), kein eigener Status

## Kontext

Ein [Agent](../glossary/agent.md) erreicht maxSteps oder sein Kostenbudget. Braucht die Statusmaschine dafür einen eigenen Terminal-Status?

## Alternativen

1. **Eigener Status** (EXHAUSTED/LIMIT_REACHED) — jede Status-Abfrage im System muss ihn kennen.
2. **FAILED mit Reason-Code** — eine Fehlerfamilie, unterscheidbar am Code.

## Entscheidung

Variante 2. Ein Agent, der sein Ziel nicht erreicht hat, ist gescheitert — auch wenn kontrolliert.

## Konsequenzen

- Positiv: kleine Statusmaschine; Monitoring-Queries bleiben einfach.
- Negativ: kontrolliert und technisch gescheitert teilen den Status — der Code differenziert.
