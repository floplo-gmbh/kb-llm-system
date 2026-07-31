---
id: term:adapter
type: term
title: Adapter
term_de: Adapter
description: 'Ein Konsument der Agent-Runtime: Chat, Background/Cron, Orchestrator,
  CLI.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-03
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Adapter

Ein **Konsument der Agent-Runtime**: Chat, Background/Cron, Orchestrator, CLI. Adapter liefern [Trigger](trigger.md), Persistenz und Transport — die Loop, [Steps](step.md) und Zustände gehören der Runtime. Chat ist ein Adapter, kein Sonderfall.
