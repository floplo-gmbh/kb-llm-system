---
id: term:instructions
type: term
title: Instructions
term_de: Grundanweisungen
description: Der statische, versionierte Prompt-Kern einer Agent-Definition (Status
  ACTIVE/RETIRED).
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Instructions

Der **statische, versionierte Prompt-Kern** einer [Agent-Definition](./agent-definition.md) (Status ACTIVE/RETIRED). Nicht zu verwechseln mit dem [System-Prompt](./system-prompt.md): Der ist das komponierte Endergebnis, die Instructions nur seine erste Sektion. Das Audit hält fest, welche Version in einem [Run](run.md) wirkte.
