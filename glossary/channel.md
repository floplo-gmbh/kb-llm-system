---
id: term:channel
type: term
title: Channel
term_de: Kanal
description: Der Weg, über den eine Action ausgelöst wird — frontend, tool, http,
  cli, mcp, a2a, system.
maturity: final
tags: [begriff]
relations:
- predicate: uses
  target: concept:action-parity
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w9
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Channel

Der **Weg, über den eine [Action](./action.md) ausgelöst wird**: `frontend` (Mensch in der UI), `tool` (Agent-Loop), `http`, `cli`, `mcp`, `a2a`, `system`. [Action-Parität](../concepts/action-parity.md) heißt: eine Operation, viele Channels — dieselbe `run()`-Implementierung, verschiedene Zugänge.

**Begriffliche Abgrenzung, bewusst gesetzt:** Die UI ist *ein* Channel unter mehreren, nicht das Gegenstück zu ihnen. Wo dieses Bundle „Oberfläche" schreibt und das Frontend meint (etwa in [W13](../guide/module/w13-agent-oberflaechen.md) und [W14](../guide/module/w14-chat-produktoberflaeche.md)), ist die UI gemeint — nicht diese Achse.

Drei Dinge hängen am Channel und werden regelmäßig verwechselt:

| Frage | Mechanismus |
|---|---|
| An welchen Channels wird die Operation **angeboten**? | [Exposure Flags](./exposure-flag.md) — Kuratierung |
| Darf dieser Aktor sie **ausführen**? | Autorisierung in der Operation — identisch an allen Channels |
| Über welchen Channel wurde sie **tatsächlich ausgelöst**? | [Caller](./caller.md) — Pflichtfeld im Audit ([D-030](../decisions/D-030-audit-aufrufer-dimension.md)) |
