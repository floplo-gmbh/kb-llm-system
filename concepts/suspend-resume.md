---
id: concept:suspend-resume
type: concept
title: Suspend/Resume
description: 'State persistieren, Prozess beenden, später rehydrieren: ein Mechanismus
  für Approval, Rückfrage und Crash.'
tags: [mechanismus]
relations:
- predicate: defines
  target: term:step
- predicate: decided_in
  target: decision:D-010-suspend-in-v1
- predicate: decided_in
  target: decision:D-061-suspend-propagation
- predicate: decided_in
  target: decision:D-065-zeitbasis-und-suspend-frist
- predicate: decided_in
  target: decision:D-066-wartezeit-an-limitern
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-09
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# Suspend/Resume

**Problem:** [Agents](../glossary/agent.md) brauchen externen Input mitten im Lauf — menschliche Freigabe, eine Rückfrage, eine Entscheidung nach unsicherem Crash. Ein PHP-/Node-Prozess kann aber nicht tagelang „pausieren".

**Mechanismus:** Suspend heißt *State persistieren und Prozess beenden*; Resume heißt *neuer Prozess rehydriert aus der DB*:

1. Ein Tool-Step gibt statt eines Ergebnisses ein **Suspend-Signal** zurück — mit typisiertem Payload-Schema für den erwarteten Input.
2. Der [Run](../glossary/run.md) geht in `SUSPENDED(reason)`; das Event `run.suspended` transportiert das Schema.
3. Die **Resume-API** nimmt den Input entgegen; der wartende Tool-Step wird damit als Ergebnis abgeschlossen; die Loop läuft weiter — Kontext-Rekonstruktion deterministisch aus [Steps](../glossary/step.md) ([Step-Zustandsmaschine](./step-state-machine.md)).

**Vier Fälle, ein Mechanismus** ([D-010](../decisions/D-010-suspend-in-v1.md)): Tool-Approval (`requiresApproval`-Flag, [D-017](../decisions/D-017-approval-in-runtime.md) — die Runtime suspendiert *vor* der Ausführung), Rückfrage an den User, Crash-Recovery bei unsicherem Tool-Zustand ([D-005](../decisions/D-005-suspended-statt-auto-retry.md)) und **Suspend eines Kind-Runs**, das entlang des Delegationsbaums bis zur Wurzel propagiert ([D-061](../decisions/D-061-suspend-propagation.md)).

**Warten kostet keine Zeit, aber es hat eine Frist.** Solange ein Run suspendiert ist, zählt seine Zeit nicht gegen den Timeout und sein Heartbeat pausiert — der Reaper sieht einen wartenden Run nicht als verwaist. Damit daraus kein unbegrenztes Warten wird, setzt jeder Übergang nach `SUSPENDED` **mit eigener Wartequelle** zugleich einen Zeitpunkt, ab dem der Run als überfällig gilt ([D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md)); ein propagierter Suspend (`awaiting_child_input`) liest stattdessen die Frist des wartenden Runs ([D-061](../decisions/D-061-suspend-propagation.md)). In V1 wird diese Frist **gesetzt und angezeigt, aber nicht durchgesetzt**. **Nicht jedes Warten ist ein Suspend.** Ein Run, der an einer Kappe eingereiht ist, wartet ebenfalls und verbraucht ebenfalls keine Arbeitszeit — aber er bleibt `RUNNING`, sein Heartbeat läuft, und niemand muss etwas tun, damit es weitergeht ([D-066](../decisions/D-066-wartezeit-an-limitern.md)). Suspend heißt: es fehlt ein Input. Einreihen heißt: es fehlt ein Platz.

**Grenzen:** Wer den Input liefert (Approval-UI, Notification, Admin), ist Adapter-Sache — die Runtime kennt nur „warte auf [Payload](../glossary/payload.md), der Schema X erfüllt". Ein suspendierter Baum belegt Zustand, aber keinen Worker — wie lange er wartend bleiben darf, ist Host-Sache (Kap. 16).
