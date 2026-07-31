---
id: concept:working-memory-pattern
type: concept
title: Working-Memory-Muster
description: 'Fachlicher Agent-Zustand am Thread: Lesen wird injiziert, Schreiben
  läuft auditiert über ein Tool.'
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:working-memory
- predicate: decided_in
  target: decision:D-018-injektion-beim-lesen
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:schritt-10
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Working-Memory-Muster

**Problem:** Ein [Agent](../glossary/agent.md), der zwischen Runs alles vergisst, bewertet dieselben E-Mails jede Stunde neu. [Run State](../glossary/run-state.md) hilft nicht — der gehört der Runtime und endet mit dem [Run](../glossary/run.md).

**Mechanismus:**

- **Datenmodell:** ein JSON-Dokument pro `(agentDefinition, scopeType, scopeId)`, optional schema-validiert (z. B. `{ processedMessageIds: [], lastRunAt }`).
- **Lesen implizit:** Der aktuelle Stand wird als Prompt-Sektion injiziert — kostet keinen [Step](../glossary/step.md), kann nicht vergessen werden.
- **Schreiben explizit:** über das [Tool](../glossary/tool.md) `memory_update` — jede Mutation ist ein auditierter Tool-Step ([D-018](../decisions/D-018-injektion-beim-lesen.md)).
- **Scoping als Konfiguration:** `thread` (Default) oder `user` — nur ein anderer Schlüssel, keine andere Architektur.

**Garantie:** Der Agent kennt seinen Zustand in jedem Run; jede Zustandsänderung ist nachvollziehbar.

**Grenzen:** Memory-Größe belastet jeden Prompt — Schema-Design und Scope begrenzen das. Automatische Extraktion (Observational Memory) ist V2.
