---
id: concept:reaper-pattern
type: concept
title: Watchdog/Reaper
description: Heartbeat und Scan finden verwaiste Runs aktiv; der Reaper diagnostiziert
  und delegiert, führt aber nie selbst aus.
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:step-state-machine
- predicate: decided_in
  target: decision:D-013-reaper-diagnostiziert
- predicate: decided_in
  target: decision:D-066-wartezeit-an-limitern
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# Watchdog/Reaper

**Problem:** Die Step-Zustandsmaschine kann Recovery — aber niemand *löst sie aus*. Nach Prozess-Crash oder Deployment steht ein [Run](../glossary/run.md) ewig auf `RUNNING`, und nichts schaut hin. Resumability ohne Reaper ist ein Feature, das nie ausgelöst wird.

**Mechanismus:**

1. **Heartbeat:** Der ausführende Worker schreibt periodisch `heartbeatAt` + `workerId` an den Run (an jeder Step-Grenze plus Intervall während langer [Calls](../glossary/call.md)).
2. **Scan:** Ein host-gescheduleter Reaper sucht `RUNNING`-Runs mit überfälligem Heartbeat, emittiert `run.orphan_detected` und nimmt einen **Lock pro Run** (gegen Doppel-Recovery und noch lebende Worker).
3. **Delegation statt Ausführung** ([D-013](../decisions/D-013-reaper-diagnostiziert.md)): LLM-Step → Re-Enqueue in die normale Worker-Queue; nicht-idempotenter Tool-Step → `SUSPENDED(uncertain_tool_state)`.

**Vorstufe (v1):** Ohne Heartbeat/Steps kann ein Cleanup nur zeitbasiert raten — dann ausschließlich `FAILED(code=orphaned)` markieren, konservativer TTL, nie Recovery versuchen. Bewusster Wegwerf-Code Richtung v2.

**Wartend ist nicht verwaist.** Der Reaper sucht `RUNNING`-Runs mit überfälligem Heartbeat; ein suspendierter Run hat keinen laufenden Heartbeat und ist kein Kandidat. Überfällige *wartende* Runs sind eine zweite, davon unabhängige Frage ([D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md)) — ob derselbe Prozess sie beantwortet, ist Host-Sache. **Einreihend ist erst recht nicht verwaist.** Ein Run, der an einer Kappe wartet, hält seinen Worker und schreibt weiter Heartbeats — er sieht für den Reaper aus wie ein arbeitender Run und soll das auch. Nur seine Uhr steht ([D-066](../decisions/D-066-wartezeit-an-limitern.md)).

**Grenzen:** Recovery-Latenz = Scan-Intervall + Queue; Heartbeat-Timeout muss deutlich über dem längsten legitimen [Step](../glossary/step.md) liegen.
