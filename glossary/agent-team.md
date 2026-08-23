---
id: term:agent-team
type: term
title: Agent-Team
term_de: Agent-Team
description: Eine Menge benannter Sub-Agent-Profile (Agent-Definitionen mit Rolle,
  Beschreibung und optionalem Tier), die ein Orchestrator gezielt beauftragen kann
  und die für Menschen adressierbar sind…
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w11
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
---

# Agent-Team

Eine Menge benannter **Sub-Agent-Profile** ([Agent-Definitionen](./agent-definition.md) mit Rolle, Beschreibung und optionalem Tier), die ein Orchestrator gezielt beauftragen kann und die für Menschen adressierbar sind (z. B. per @-Erwähnung). Technisch nichts Neues — es ist die Authoring- und Bedienschicht über der [Sub-Agent-Delegation](../concepts/sub-agent-delegation.md).

Ein Agent-Team ist eine **Authoring- und Bedienschicht**, keine Laufzeitstruktur: Die Mitglieder sind Delegationsziele, keine Gleichrangigen. Kind-Runs berichten nach oben und kommunizieren nicht untereinander — genau diese Baumform trägt Kostenzuordnung, Logging-Baum und Event-Multiplexing ([D-059](../decisions/D-059-handoff-ist-modus-wechsel.md)).
