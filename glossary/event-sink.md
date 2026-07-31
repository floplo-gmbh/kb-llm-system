---
id: term:event-sink
type: term
title: Event-Sink
term_de: Event-Senke
description: Ein Konsument des Event-Busses (Logging, Frontend-Stream, Monitoring).
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-11
- predicate: taught_in
  target: guide:modul-w7
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Event-Sink

Ein **Konsument des Event-Busses** (Logging, Frontend-Stream, Monitoring). Welche Events welchen Sink erreichen, entscheidet ausschließlich die deklarative [Routing-Policy](../concepts/event-routing-policy.md) — Emitter wissen nichts über Sinks.
