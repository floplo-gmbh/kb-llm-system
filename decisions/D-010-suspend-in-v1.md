---
id: decision:D-010-suspend-in-v1
type: decision
title: Generisches Suspend/Resume in V1 statt V2
description: Generisches Suspend/Resume in V1 statt V2
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:suspend-resume
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-09
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-010 — Generisches Suspend/Resume in V1 statt V2

> **Erweitert durch [D-061](./D-061-suspend-propagation.md)** (2026-08-23): Aus den drei Fällen werden vier — ein suspendierter Kind-Run propagiert entlang des Delegationsbaums bis zur Wurzel. Mechanismus und Statusmaschine bleiben unverändert; dieser Knoten bleibt die Grundsatzentscheidung für Suspend in V1.

## Kontext

Human-in-the-loop (Tool-Approval, Rückfragen) ließe sich auf V2 verschieben. Aber SUSPENDED existiert wegen Crash-Recovery (D-005) ohnehin.

## Alternativen

1. **Suspend komplett V2** — Statusmaschine müsste später erweitert werden; E-Mail-sendende [Agents](../glossary/agent.md) ohne Approval wären fahrlässig.
2. **Statusmaschine V1, Resume-API V2** — halbe Sache: suspendierte [Runs](../glossary/run.md) ohne Weg zurück.
3. **Generischer Mechanismus in V1:** Tool-Step gibt Suspend-Signal mit typisiertem Payload-Schema zurück; die Resume-API schließt den wartenden [Step](../glossary/step.md) mit dem Input ab.

## Entscheidung

Variante 3. Ein Mechanismus für die drei Fälle Tool-Approval, Rückfrage an den User und Crash-Recovery-Suspension. (Zum Zeitpunkt dieser Entscheidung drei; der vierte Fall — Delegation — kommt mit [D-061](./D-061-suspend-propagation.md) dazu.)

## Konsequenzen

- Positiv: Tool-Approval ist Grundausstattung für seiteneffekt-behaftete Agents; auf der Step-Maschine fast gratis.
- Negativ: `run.suspended`-Event und Adapter-Darstellung ziehen in V1 mit ein — bewusst akzeptierter Rattenschwanz.
