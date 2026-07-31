---
id: decision:D-037-nutzer-modellwahl
type: decision
title: Modellwahl durch den Nutzer erlaubt — durch das LLM weiterhin nicht
description: Modellwahl durch den Nutzer erlaubt — durch das LLM weiterhin nicht
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:sub-agent-delegation
- predicate: specified_in
  target: blueprint:kap-12
- predicate: taught_in
  target: guide:modul-w13
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-037 — Modellwahl durch den Nutzer erlaubt — durch das LLM weiterhin nicht

## Kontext

[D-012](./D-012-keine-freie-modellwahl.md) verbietet freie Modellwahl. In der Diskussion zeigte sich, dass zwei verschiedene Dinge denselben Namen tragen: das *LLM*, das sich selbst hochstuft, und der *Nutzer*, der pro Chat ein Modell wählt.

## Alternativen

1. **Beides verbieten** — überdehnt D-012; Nutzer erwarten die Wahl zwischen schnell und gründlich, und sie ist bei bekannten Kosten legitim.
2. **Beides erlauben** — genau das Budget-Problem aus D-012.
3. **Trennen:** Der Nutzer (oder der aufrufende [Adapter](../glossary/adapter.md)) darf den [ModelRef](../glossary/model-ref.md)/Tier eines Runs als **Override der [Agent-Definition](../glossary/agent-definition.md)** setzen; das LLM darf es nie.

## Entscheidung

Variante 3. Der Override ist auf die in der Definition erlaubten Tiers begrenzt, und das Audit hält Tier, aufgelösten ModelRef **und** die Herkunft des Overrides fest.

## Konsequenzen

- Positiv: erwartbare Produkt-UX ohne Aufweichung der Kostenkontrolle; die Modellwahl bleibt vollständig erklärbar.
- Negativ: eine weitere Override-Ebene in der Auflösungsreihenfolge (Definition → Adapter/Session → [Run](../glossary/run.md)).
- D-012 bleibt unverändert gültig: Es gibt weiterhin **kein [Tool](../glossary/tool.md) und keinen Parameter**, mit dem das Modell sein eigenes Modell wählt.
