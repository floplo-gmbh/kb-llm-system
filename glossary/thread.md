---
id: term:thread
type: term
title: Thread
term_de: Gesprächsfaden
description: 'Der langlebige, adapterübergreifende Kontext, in dem Runs stattfinden:
  im Chat-Adapter der Chat, bei Background-Agents die Agent-Instanz über Zeit.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Thread

Der **langlebige, adapterübergreifende Kontext**, in dem [Runs](./run.md) stattfinden: im Chat-Adapter der Chat, bei Background-Agents die Agent-Instanz über Zeit. [Working Memory](./working-memory.md) hängt am Thread, nicht am Run — sonst könnte sich ein Cron-Agent zwischen zwei Läufen nichts merken.
