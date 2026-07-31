---
id: term:workflow
type: term
title: Workflow
term_de: Workflow
description: Ausführungsform, bei der Code den Kontrollfluss entscheidet — das LLM
  ist ein Step darin.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-03
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Workflow

Ausführungsform, bei der **Code den Kontrollfluss entscheidet** — das LLM ist ein [Step](step.md) darin. Im Blueprint bewusst V2; die V1-Schnittstelle existiert bereits: Ein Workflow-Step kann einen [Agent](./agent.md)-Run starten, auf `run.completed` warten und dessen strukturiertes Ergebnis (`resultSchema`) verwerten.
