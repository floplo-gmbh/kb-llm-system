---
id: decision:D-025-events-als-querschnitt
type: decision
title: Events sind der einzige sanktionierte Querschnitt — Envelope im Shared Kernel
description: Events sind der einzige sanktionierte Querschnitt — Envelope im Shared
  Kernel
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:event-routing-policy
- predicate: specified_in
  target: blueprint:kap-03
- predicate: taught_in
  target: guide:modul-w7
status: stable
generated: { by: claude/opus-5, at: 2026-07-09 00:00:00+00:00 }
---

# D-025 — Events sind der einzige sanktionierte Querschnitt — Envelope im Shared Kernel

## Kontext

Jede Schicht muss beobachtbar sein (auch reine Task-Runs und einzelne [Tools](../glossary/tool.md)). Strikte Abwärts-Abhängigkeiten verbieten aber, dass L1 Runtime-Konzepte kennt.

## Alternativen

1. **Nur L3/L4 emittieren** — L1-Calls und Tool-Progress bleiben unsichtbar.
2. **Jede Schicht emittiert** in ihrem Namensraum (L1 call.*, L2 tool_call.*, L3 run.*/step.*, L4 message.*/ui.*); Envelope und Bus-Vertrag liegen im **Shared Kernel**, den alle nutzen dürfen.

## Entscheidung

Variante 2. Emission dezentral, Sammlung/Dispatch zentral; Transport in L4.

## Konsequenzen

- Positiv: durchgängige Beobachtbarkeit ohne Schichtverletzung; die Routing-Policy steuert Sichtbarkeit an genau einer Stelle.
- Negativ: ein weiteres Modul (SK) — bewusst minimal gehalten (Envelope, Bus-Vertrag, Basistypen).
