---
id: term:system-prompt
type: term
title: System-Prompt
term_de: System-Prompt
description: 'Das komponierte Endergebnis der Prompt-Assembly-Pipeline: Instructions
  + dynamische Sektionen (Tool-/UI-Doku, Memory-Auszug, Laufzeitkontext) + optionale
  Overrides.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# System-Prompt

Das **komponierte Endergebnis** der [Prompt-Assembly-Pipeline](../concepts/prompt-assembly-pipeline.md): [Instructions](./instructions.md), [Modus](./mode.md)-Sektion, Tool-/UI-Dokumentation, [Skill](./skill.md)-Katalog und [User Specifications](./user-specifications.md) vor der Cache-Grenze; [Working-Memory](./working-memory.md)-Auszug, Laufzeitkontext und optionale Session-/Run-Overrides dahinter ([D-044](../decisions/D-044-cache-grenze.md)). „Systemprompt vs. Instructions" ist keine Begriffsverwirrung, sondern Komposition.
