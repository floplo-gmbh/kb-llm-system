---
id: decision:D-013-reaper-diagnostiziert
type: decision
title: Der Reaper diagnostiziert und delegiert — er führt nie selbst aus
description: Der Reaper diagnostiziert und delegiert — er führt nie selbst aus
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:reaper-pattern
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# D-013 — Der Reaper diagnostiziert und delegiert — er führt nie selbst aus

## Kontext

Verwaiste Runs müssen aktiv gefunden werden (Heartbeat-Scan). Naheliegend wäre, dass der Reaper die Recovery gleich selbst ausführt.

## Alternativen

1. **Reaper führt Recovery aus** — er wird zum zweiten, schlechteren Worker: eigene Nebenläufigkeit, eigene Locks, eigenes Monitoring.
2. **Reaper markiert nur** (`run.orphan_detected`, Lock, Statusübergang) und stößt die normale Worker-Infrastruktur an (Re-Enqueue bzw. SUSPENDED).

## Entscheidung

Variante 2. Der Lock pro [Run](../glossary/run.md) schützt gegen Doppel-Recovery und gegen noch lebende Worker.

## Konsequenzen

- Positiv: eine Ausführungs-Infrastruktur; der Reaper bleibt trivial und crash-sicher.
- Negativ: Recovery-Latenz = Scan-Intervall + Queue — für verwaiste Runs irrelevant.
