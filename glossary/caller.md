---
id: term:caller
type: term
title: Caller
term_de: Aufrufer
description: 'Der Channel, über den eine Operation tatsächlich ausgelöst wurde — als
  Pflichtfeld am Ausführungssatz: frontend, tool, http, cli, mcp, a2a, system.'
maturity: final
tags: [begriff]
relations:
- predicate: uses
  target: term:channel
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:modul-w9
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Caller

Der **[Channel](./channel.md), über den eine Operation tatsächlich ausgelöst wurde** — festgehalten als Pflichtfeld jedes Ausführungssatzes: `frontend` (Mensch in der UI), `tool` (Agent-Loop), `http`, `cli`, `mcp`, `a2a`, `system`. Ohne dieses Feld ist nicht mehr rekonstruierbar, wer eine Änderung verursacht hat, sobald Mensch und [Agent](agent.md) dieselben Operationen nutzen ([D-030](../decisions/D-030-audit-aufrufer-dimension.md)).

**Verhältnis zum Channel — eine Achse, zwei Rollen:** Der Channel ist der architektonische Begriff („an welchen Wegen wird diese Operation angeboten?"), der Caller derselbe Wert als Beobachtung im Audit („über welchen Weg kam dieser Aufruf?"). Es sind keine zwei Konzepte, und die Wertemenge ist dieselbe.
