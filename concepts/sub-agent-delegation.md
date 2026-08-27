---
id: concept:sub-agent-delegation
type: concept
title: Sub-Agent-Delegation
description: Modell-Heterogenität über Tiers und Sub-Agent-Tools statt über freie
  Modellwahl des LLM.
tags: [mechanismus]
relations:
- predicate: defines
  target: term:model-tier
- predicate: defines
  target: term:delegation-tree
- predicate: decided_in
  target: decision:D-012-keine-freie-modellwahl
- predicate: decided_in
  target: decision:D-057-delegationsbaum-budget
- predicate: decided_in
  target: decision:D-058-delegationstiefe
- predicate: decided_in
  target: decision:D-059-handoff-ist-modus-wechsel
- predicate: decided_in
  target: decision:D-060-delegation-erbt-untrusted
- predicate: decided_in
  target: decision:D-061-suspend-propagation
- predicate: decided_in
  target: decision:D-069-resultschema-verletzung
- predicate: decided_in
  target: decision:D-074-delegationskante-am-step
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# Sub-Agent-Delegation

**Problem:** Große Aufgaben brauchen große Modelle — ihre Teilaufgaben oft nicht. Und ein
Kontext, der alles trägt, trägt am Ende nichts mehr. Wie kommt Modell-Heterogenität und
Kontext-Isolation ins System, ohne Kostenkontrolle und Erklärbarkeit zu verlieren?

**Mechanismus:**

1. **[ModelTiers](../glossary/model-tier.md)** machen Modellwahl semantisch
   (`fast`/`standard`/`reasoning`); System-Tasks defaulten auf `fast`.
2. **Delegation als [Tool](../glossary/tool.md):** Der Orchestrator (großer Tier) hat
   Sub-Agent-Tools (`triage_email(...)`) in seiner Allowlist; deren Agent-Definitionen pinnen
   kleine Tiers. Das LLM entscheidet *dass* und *an wen* — nie das rohe Modell
   ([D-012](../decisions/D-012-keine-freie-modellwahl.md)). Der Auftrag ist Freitext: Die
   Schnittstelle zwischen Orchestrator und Delegate ist ein Prompt, kein typisierter Vertrag.
   Die Rückrichtung lässt sich härten — über das `resultSchema` der Delegate-Definition — und die Härtung hält: Ein Ergebnis, das das Schema nicht erfüllt, erreicht den Orchestrator als `FAILED`-ToolResult, nicht als Text ([D-069](../decisions/D-069-resultschema-verletzung.md)).
3. Der Sub-Agent läuft als **Kind-Run mit `parentRunId`** — Logging-Baum, Kostenzuordnung und
   Beobachtbarkeit entstehen strukturell; die Kante zum Eltern-Run ist am auslösenden Tool-Step
   verankert (`parentStepId`), nicht nur am [Run](../glossary/run.md) — bei mehrfacher Delegation in einer Runde wäre
   sie sonst mehrdeutig ([D-074](../decisions/D-074-delegationskante-am-step.md)). Events werden
   gemäß [Routing-Policy](./event-routing-policy.md) in den Eltern-Stream gemultiplext.

**Der [Delegationsbaum](../glossary/delegation-tree.md) hat fünf Eigenschaften, die nicht
verhandelbar sind:**

| Eigenschaft | Regel | Warum |
|---|---|---|
| **Budget** | Baumweit, nie additiv; ein Kind schneidet, es weitet nicht auf | Pro-Run-Limits sind mit Delegation eine Multiplikationsbasis ([D-057](../decisions/D-057-delegationsbaum-budget.md)) |
| **Tiefe** | Default 1; am Limit wird das Tool entzogen, kein Fehler | Rekursion strukturell ausschließen, ohne Turns zu verbrennen ([D-058](../decisions/D-058-delegationstiefe.md)) |
| **Vertrauen** | Delegations-Tools tragen `returnsUntrustedContent` per Default | Der Envelope endet nicht an der Delegationsgrenze ([D-060](../decisions/D-060-delegation-erbt-untrusted.md)) |
| **Warten** | Suspend eines Kindes propagiert bis zur Wurzel; im Suspend läuft keine Uhr | Sonst tötet eine Freigabe den Orchestrator ([D-061](../decisions/D-061-suspend-propagation.md)) |
| **Form** | Deklariert der Delegate ein `resultSchema`, gilt es — sonst `FAILED`-ToolResult | Eine Härtung ohne definierten Bruch ist keine ([D-069](../decisions/D-069-resultschema-verletzung.md)) |

**Kontext-Isolation ist der zweite Zweck, nicht nur ein Nebeneffekt:** Ein Kind-Run startet mit
frischem Kontext. Er erbt weder Historie noch [System-Prompt](../glossary/system-prompt.md) des
Eltern-Runs; übergeben wird ausschließlich der Auftragstext. Das ist der Grund, warum ein Delegate
eine verbose Recherche fahren kann, ohne den Orchestrator-Kontext zu belasten — und zugleich der
Grund, warum ein schlecht formulierter Auftrag nicht durch „das weiß der doch" zu retten ist.

**Garantie:** Jede Modellwahl ist aus einer Definition erklärbar; kein
[Agent](../glossary/agent.md) kann sein eigenes Budget hochstufen, seine Tiefe erweitern oder
seine Verantwortung abgeben.

**Grenzen:** Ein Delegate pro gewünschtem Profil ist gewollte Reibung. Der Baum hat keine
Querkanten — Kind-Runs kommunizieren nicht untereinander
([D-059](../decisions/D-059-handoff-ist-modus-wechsel.md)). Tier-Eskalation als Retry-Strategie
ist V2 (opt-in). Ein Kind-Run, der den Eltern-Kontext erbt (ein „Fork" mit geteiltem
Prompt-Cache), ist bewusst nicht spezifiziert — er wäre eine Optimierung, keine Fähigkeit.
