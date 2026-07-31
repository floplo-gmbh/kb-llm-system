---
id: term:agent-resource
type: term
title: Agent-Resource
term_de: Agent-Ressource
description: 'Der gemeinsame Datentyp aller anpassbaren Agent-Bestandteile: { path,
  scope, owner?, content }.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:modul-w11
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
---

# Agent-Resource

Der **gemeinsame Datentyp aller anpassbaren Agent-Bestandteile**: `{ path, scope, owner?, content }`. [Instructions](instructions.md), [Skills](./skill.md), Memory, Sub-Agent-Profile und MCP-Konfigurationen sind dieselbe Form, unterschieden nur durch den Pfad. Aufgelöst über eine Scope-Kaskade (global → organisation → persönlich), siehe [Resource-Scoping](../concepts/agent-resource-scoping.md).
