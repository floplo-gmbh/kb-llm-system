---
id: term:working-memory
type: term
title: Working Memory
term_de: Arbeitsgedächtnis
description: 'Fachlicher, agent-sichtbarer Zustand — vom Agent les- und schreibbar,
  lebt am Thread (oder User-Scope) und überlebt Runs: „diese 3 E-Mails habe ich schon
  bewertet''.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:schritt-10
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Working Memory

**Fachlicher, agent-sichtbarer Zustand** — vom [Agent](agent.md) les- und schreibbar, lebt am [Thread](./thread.md) (oder User-Scope) und überlebt [Runs](run.md): „diese 3 E-Mails habe ich schon bewertet". Lesen wird injiziert, Schreiben läuft über das [Tool](tool.md) `memory_update` — siehe [Working-Memory-Muster](../concepts/working-memory-pattern.md).
