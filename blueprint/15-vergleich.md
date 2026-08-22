---
id: blueprint:kap-15
type: blueprint
title: Vergleich mit dem Feld
description: 'Einordnung gegen Mastra, Vercel AI SDK, Symfony AI und Pydantic AI:
  was übernommen wird, was bewusst anders gemacht wird — mit Begründung.'
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:action-parity
- predicate: decided_in
  target: decision:D-028-action-paritaet
- predicate: uses
  target: concept:action-parity
- predicate: decided_in
  target: decision:D-028-action-paritaet
- predicate: decided_in
  target: decision:D-014-loop-ownership
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
stale_after: 2027-01-31
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 15. Vergleich mit dem Feld

### Zweck
Einordnung gegen Mastra, Vercel AI SDK, Symfony AI und Pydantic AI: was übernommen wird, was bewusst anders gemacht wird — mit Begründung.

### Festgelegt
- Übernommene Konzepte: [Agent](../glossary/agent.md)/Workflow-Trennung, Stop-Bedingungen, Memory-/[Context Processors](../glossary/context-processor.md), Durable Execution (Suspend/Resume), MCP als Standard für externe [Tools](../glossary/tool.md).
- Bewusste Abweichungen: eigenes Audit-System statt externer Observability-Plattform; DB-versionierte [Instructions](../glossary/instructions.md) statt Prompts im Code; self-contained statt Framework-Lock-in; **eigene Loop statt SDK-Loop** (Kap. 7 — SDKs nur unterhalb der L1-Naht).
- **Format:** Fähigkeits-Tabelle (Zeilen = Kapitel-Konzepte dieses Plans, Spalten = Frameworks) + je ein kurzer Prosa-Absatz pro Framework.
- **Kandidaten:** Mastra, Vercel AI SDK, Symfony AI, **Pydantic AI** (Structured-Output-First-Philosophie, dem Kap.-4-Vertrag am nächsten). OpenAI Agents SDK bewusst ausgeschlossen (vendor-gebunden — als Vergleichsmaßstab ungeeignet für einen self-contained Plan).


**agent-native als Vergleichskandidat**

- **Neuer Kandidat: agent-native** (BuilderIO, MIT, TypeScript/Nitro/Drizzle). Der einzige Vergleichskandidat, der nicht nur ein Agent-SDK ist, sondern ein **agent-natives Anwendungs-Framework**: eine Operationsdefinition bedient UI, Agent, HTTP, MCP, A2A und CLI.
- **Übernommen:** Action-Parität, [Exposure Flags](../glossary/exposure-flag.md), progressive Offenlegung über [Skills](../glossary/skill.md), Resource-Scope-Kaskade, Caller-Attribution im Audit, Tool-Katalog-Skalierung, Approval-Prädikat, Output-Schema auf Tool-Ebene, Eval-Gate in CI — und der Anstoß, Parallelität nicht pauschal zu vertagen (dort ein Flag am Tool; hier inzwischen Default parallel mit Serialisierung über den Geltungsbereich, [D-056](../decisions/D-056-parallelitaet-als-default.md)).
- **Bewusst nicht übernommen:** Multiplayer-Kollaboration mit dem Agenten als Editor-Peer, die selbstmodifizierende Anwendung, Template-/Marketplace-Ökosystem, Multi-Tenancy und Billing, Sandbox-Extensions — Anwendungs-Framework-Themen, an denen ein system-agnostischer Blueprint zerfasern würde.
- **Unabhängig bestätigt:** In-Loop-Prozessoren, Durable Resume/Suspend, Human-in-the-Loop-Approval, durable Background-Runs und deterministische Code-Checks existieren dort unter anderen Namen — eine externe Bestätigung der Kapitel 7, 8 und 13.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [action-parity](../concepts/action-parity.md)

**Entscheidungen (Warum so?):** [D-014](../decisions/D-014-loop-ownership.md) · [D-028](../decisions/D-028-action-paritaet.md)
