---
id: term:action
type: term
title: Action
term_de: Operation
description: 'Eine Operation der Host-Anwendung mit Namen, Eingabe-Schema und einer
  Implementierung — definiert einmal, konsumiert von mehreren Channels: UI, Agent
  (als Tool), HTTP, MCP, CLI.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w9
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
---

# Action

Eine **Operation der Host-Anwendung** mit Namen, Eingabe-Schema und einer Implementierung — definiert **einmal**, konsumiert von mehreren [Channels](./channel.md): UI, [Agent](agent.md) (als [Tool](./tool.md)), HTTP, MCP, CLI. Die Action ist die Quelle, das Tool ist eine Projektion ([Action-Parität](../concepts/action-parity.md)).
