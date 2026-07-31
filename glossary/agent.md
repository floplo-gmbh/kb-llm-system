---
id: term:agent
type: term
title: Agent
term_de: Agent
description: 'Ausführungsform, bei der das LLM den Kontrollfluss entscheidet: Tool-Wahl
  und Iteration bis zu einer Stop-Bedingung.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Agent

Ausführungsform, bei der **das LLM den Kontrollfluss entscheidet**: Tool-Wahl und Iteration bis zu einer Stop-Bedingung. Gegenstück: [Workflow](./workflow.md), bei dem Code den Kontrollfluss besitzt. Ein Chatbot ist architektonisch ein Agent mit HTTP-[Trigger](./trigger.md).
