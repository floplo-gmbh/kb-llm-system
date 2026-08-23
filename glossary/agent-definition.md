---
id: term:agent-definition
type: term
title: Agent-Definition
term_de: Agent-Definition
description: 'Die Konfiguration eines Agents: Instructions-Referenz, ModelRef oder
  Tier, Tool-/UI-Allowlists, Limits, Context Processors, Concurrency, optional resultSchema; ab v2.2 defaultModeKey und modeSwitch; ab v2.7 die Delegations-Parameter maxDelegationDepth und maxChildConcurrency; ab v2.8 die Routing-Policy routingPolicy.'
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

Die **Konfiguration eines [Agents](agent.md)**: Instructions-Referenz, [ModelRef](./model-ref.md) oder [Tier](./model-tier.md), Tool-/UI-Allowlists, Limits, [Context Processors](./context-processor.md), Concurrency, optional `resultSchema`; ab v2.2 zusätzlich `defaultModeKey` und die Wechsel-Politik `modeSwitch` ([Mode](./mode.md)); ab v2.7 die Delegations-Parameter `maxDelegationDepth` (Default `1`) und `maxChildConcurrency` ([D-058](../decisions/D-058-delegationstiefe.md)); ab v2.8 die Routing-Policy `routingPolicy?` (Default `none`, mit `onViolation: report | fail` für den verletzten Pin, [D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)). Ersetzt „Chatbot" im Kernvokabular — der Chat-Adapter referenziert eine Agent-Definition und ergänzt nur Chat-Spezifisches.
