---
id: blueprint:index
type: blueprint
title: Blueprint — Kapitelübersicht
description: Blueprint — Kapitelübersicht
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Architektur-Blueprint: LLM-System (v2.6)

Der normative Plan, pro Kapitel geteilt. Jedes Kapitel ist **konsolidiert**: der Abschnitt `Festgelegt` ist die einzige gültige Fassung, nicht ein Grundtext mit Anbauten. Die zeitliche Entwicklung steht in [`log.md`](../log.md), die Begründungen in [`decisions/`](../decisions/). Kapitel legen fest und verlinken; Erklärungen leben in [`concepts/`](../concepts/), Begründungen in [`decisions/`](../decisions/), Begriffe in [`glossary/`](../glossary/).

Empfohlene Lesereihenfolge = Kapitelreihenfolge; Kap. 2 (Glossar) und 3 (Schichtenmodell) sind das Fundament für alles Weitere.

| Kap. | Titel |
|---|---|
| 1 | [Zielbild & Prinzipien](./01-zielbild.md) |
| 2 | [Glossar](./02-glossar.md) |
| 3 | [Schichtenmodell & Modulschnitt](./03-schichtenmodell.md) |
| 4 | [Schicht 1: LLM-Invocation](./04-llm-invocation.md) |
| 5 | [Schicht 1b: Audit, Logging, Token & Kosten](./05-audit-datenmodell.md) |
| 6 | [Schicht 2: Tools](./06-tools.md) |
| 7 | [Schicht 3: Agent-Runtime](./07-agent-runtime.md) |
| 8 | [Context Processors & Memory](./08-context-memory.md) |
| 9 | [Input-Pipeline: Attachments & Multimodalität](./09-attachments.md) |
| 10 | [Prompt Assembly](./10-prompt-assembly.md) |
| 11 | [Streaming & Event-Protokoll](./11-events-streaming.md) |
| 12 | [Adapter A: Chat & Generative UI](./12-adapter-chat.md) |
| 13 | [Adapter B: Background-Agents & Orchestrierung](./13-adapter-background.md) |
| 14 | [Verbesserungsschleife: Rückmeldung, Triage, Beleg](./14-verbesserungsschleife.md) |
| 15 | [Vergleich mit dem Feld](./15-vergleich.md) |
| 16 | [Umsetzungs-Checkliste: Technikentscheidungen pro Zielsystem](./16-umsetzungs-checkliste.md) |
| 17 | [Gap-Analyse & Migrations-Roadmap (Nuxony)](./17-gap-analyse.md) |
