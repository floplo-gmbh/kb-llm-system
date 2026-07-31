---
id: concept:step-state-machine
type: concept
title: Step-Zustandsmaschine
description: Zustände und typabhängige Crash-Recovery der Agent-Loop; Resume ist ein
  Zustands-, kein Logging-Feature.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:step
- predicate: uses
  target: concept:write-before-execute
- predicate: decided_in
  target: decision:D-005-suspended-statt-auto-retry
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Step-Zustandsmaschine

**Problem:** Ein Agent-Run über viele LLM- und Tool-Aufrufe muss unterbrechbar, wiederaufnehmbar und abbrechbar sein — Resumability ist ein *Zustands*-Feature, kein Logging-Feature. Logs beobachten; Zustand trägt.

**Mechanismus:** Jeder [Step](../glossary/step.md) durchläuft `RUNNING → COMPLETED | FAILED` nach [write-before-execute](./write-before-execute.md). Der [Run](../glossary/run.md) selbst kennt `RUNNING → COMPLETED | FAILED(code) | CANCELLED | SUSPENDED`. Resume rekonstruiert den Message-Kontext deterministisch: `MessageBag = f(Input, Steps[], persistierte Kompaktierungs-Artefakte)` — nichts wird beim Wiederaufnehmen neu berechnet.

**Crash-Recovery ist typabhängig** — der Kern des Musters:

| Fund beim Resume | Verhalten | Warum |
|---|---|---|
| `RUNNING`-LLM-Step ohne Ergebnis | neu ausführen | Completions haben keine Seiteneffekte; kostet nur Geld |
| `RUNNING`-Tool-Step, [Tool](../glossary/tool.md) `idempotent: true` | wiederholen | per Deklaration gefahrlos |
| `RUNNING`-Tool-Step, nicht idempotent | `SUSPENDED(uncertain_tool_state)` | niemand kann von außen wissen, ob die E-Mail schon raus ist → [D-005](../decisions/D-005-suspended-statt-auto-retry.md) |

**Grenzen:** Die Maschine setzt voraus, dass jemand verwaiste Runs *findet* (Reaper/Heartbeat, siehe Blueprint Kap. 7) und dass die Loop dem eigenen Code gehört — eine geliehene SDK-Schleife kann Step-Grenzen nicht garantieren ([D-014](../decisions/D-014-loop-ownership.md)).
