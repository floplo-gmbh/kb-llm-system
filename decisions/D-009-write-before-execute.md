---
id: decision:D-009-write-before-execute
type: decision
title: Write-before-execute statt Transaktion um die Ausführung
description: Write-before-execute statt Transaktion um die Ausführung
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:write-before-execute
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-02
status: stable
generated: { by: claude/opus-5, at: 2026-07-09 00:00:00+00:00 }
---

# D-009 — Write-before-execute statt Transaktion

## Kontext

Steps müssen atomar nachvollziehbar sein, aber LLM-Calls und Tool-Aufrufe sind langlebige externe Vorgänge (Sekunden bis Minuten).

## Alternativen

1. **DB-Transaktion um den gesamten [Step](../glossary/step.md)** — hält Verbindungen/Locks über externe I/O offen; in jedem ernsthaften Setup ein Anti-Pattern.
2. **Nur Ergebnis persistieren** (write-after) — ein Crash während der Ausführung hinterlässt *keine* Spur; genau der Zustand, den das Audit ausschließen soll.
3. **Write-before-execute:** Vorsatz committen → ausführen → Ergebnis committen.

## Entscheidung

Variante 3. Der `RUNNING`-Marker ohne Ergebnis ist die definierte Crash-Evidenz, auf der Recovery ([D-005](./D-005-suspended-statt-auto-retry.md)) und Reaper aufsetzen.

## Konsequenzen

- Positiv: lückenlose Evidenz, Grundlage für Resume/Reaper; das Muster skaliert vom Audit-Payload (Guide Schritt 2) bis zur Step-Maschine (Schritt 8).
- Negativ: zwei Commits pro Step statt einem — vernachlässigbar gegenüber der LLM-Latenz.
