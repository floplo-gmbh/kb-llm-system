---
id: term:tool
type: term
title: Tool
term_de: Werkzeug
description: Eine vom LLM aufrufbare Fähigkeit — intern (native Klasse/Funktion des
  Hosts) oder extern (MCP via Gateway).
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Tool

Eine **vom LLM aufrufbare Fähigkeit** — intern (native Klasse/Funktion des Hosts) oder extern (MCP via Gateway). Jedes Tool wird in der Registry auf einen einheitlichen Deskriptor normalisiert: `{ key, description, parameterSchema, flags: { idempotent, critical, requiresApproval, returnsUntrustedContent }, scope(args) → { reads, writes }, source }`. Der **Geltungsbereich** `scope` sagt nicht, ob das Tool nebenläufig darf, sondern was ein konkreter Aufruf anfasst — daraus leitet die Runtime ab, welche Aufrufe einer Runde serialisiert werden müssen. Auch Wissen (Vektorsuche, RAG) ist ein Tool.
