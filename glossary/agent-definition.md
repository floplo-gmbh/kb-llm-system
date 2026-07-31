---
id: term:agent-definition
type: term
title: Agent-Definition
term_de: Agent-Definition
description: 'Die Konfiguration eines Agents: Instructions-Referenz, ModelRef oder
  Tier, Tool-/UI-Allowlists, Limits, Context Processors, Concurrency, optional resultSchema; ab v2.2 defaultModeKey und modeSwitch.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Agent-Definition

Die **Konfiguration eines [Agents](agent.md)**: Instructions-Referenz, [ModelRef](./model-ref.md) oder [Tier](./model-tier.md), Tool-/UI-Allowlists, Limits, [Context Processors](./context-processor.md), Concurrency, optional `resultSchema`; ab v2.2 zusätzlich `defaultModeKey` und die Wechsel-Politik `modeSwitch` ([Mode](./mode.md)). Ersetzt „Chatbot" im Kernvokabular — der Chat-Adapter referenziert eine Agent-Definition und ergänzt nur Chat-Spezifisches.
