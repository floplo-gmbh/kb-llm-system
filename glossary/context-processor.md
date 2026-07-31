---
id: term:context-processor
type: term
title: Context Processor
term_de: Context-Prozessor
description: 'Ein Glied der Pipeline, die vor jedem LLM-Call den Message-Kontext transformiert:
  process(messages, budget, runContext) → messages.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:modul-w2
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Context Processor

Ein Glied der Pipeline, die **vor jedem LLM-Call den Message-Kontext transformiert**: `process(messages, budget, runContext) → messages`. V1-Standardbibliothek: `TokenLimiter`, `ToolResultTrimmer`, `HistoryCompactor` — siehe [Kontext-Kompaktierung](../concepts/context-compaction.md).
