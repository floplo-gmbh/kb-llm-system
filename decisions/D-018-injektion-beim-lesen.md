---
id: decision:D-018-injektion-beim-lesen
type: decision
title: 'Working Memory: Lesen injiziert, Schreiben explizit per Tool'
description: 'Working Memory: Lesen injiziert, Schreiben explizit per Tool'
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:working-memory-pattern
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:schritt-10
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-018 — Working Memory: Lesen injiziert, Schreiben explizit per Tool

## Kontext

Wie greift ein [Agent](../glossary/agent.md) auf sein [Working Memory](../glossary/working-memory.md) zu?

## Alternativen

1. **Beides per [Tool](../glossary/tool.md)** (read + write) — hält den [System-Prompt](../glossary/system-prompt.md) schlank, aber der Agent verbrennt pro [Run](../glossary/run.md) einen [Step](../glossary/step.md), um seinen eigenen Zustand zu kennen; kleine Modelle vergessen den Aufruf.
2. **Beides automatisch** (Injektion + Auto-Extraktion) — Schreiben ohne Audit-Spur, unkontrolliert.
3. **Asymmetrisch:** der aktuelle Stand wird als Prompt-Sektion injiziert; Änderungen laufen über `memory_update` (auditierter Tool-Step).

## Entscheidung

Variante 3.

## Konsequenzen

- Positiv: Lesen gratis und zuverlässig; jede Mutation auditierbar.
- Negativ: die Memory-Größe belastet jeden Prompt — begrenzt durch Schema-/Scope-Design.
- V2: automatische Extraktion (Observational Memory) als Opt-in.
