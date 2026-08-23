---
id: concept:cooperative-cancellation
type: concept
title: Kooperative Cancellation
description: Cancel als DB-Flag mit garantierter Wirkung an der nächsten Step-Grenze
  statt als Prozess-Kill.
maturity: final
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:step-state-machine
- predicate: decided_in
  target: decision:D-008-cancellation-kooperativ
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Kooperative Cancellation

**Problem:** Ein Stop-Button, der nur die HTTP-Verbindung kappt, ist ein Placebo — der [Run](../glossary/run.md) läuft serverseitig weiter. Ein Kill mitten im [Tool](../glossary/tool.md) erzeugt inkonsistente Zustände.

**Mechanismus:**

1. Cancel setzt ein **Flag am Run** (DB — funktioniert damit in Sync- wie Worker-Ausführung).
2. Die Loop **pollt an jeder Step-Grenze**; zusätzlich wird der laufende HTTP-Call abgebrochen, wo der Client das kann.
3. Laufende **nicht-idempotente Tools werden zu Ende geführt**, nie abgewürgt.

**Garantie:** Wirkung **spätestens an der nächsten Step-Grenze** ([D-008](../decisions/D-008-cancellation-kooperativ.md)). Der [Endpoint](../glossary/endpoint.md) setzt das Flag; die Runtime garantiert die Wirkung — damit ist Cancel ehrlich statt kosmetisch.

**Grenzen:** Vor Existenz des Step-Modells pollt man an den vorhandenen Runden-Grenzen — mit entsprechend schwächerer, aber dokumentierter Garantie.
