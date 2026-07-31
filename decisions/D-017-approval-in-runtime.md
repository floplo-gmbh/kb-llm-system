---
id: decision:D-017-approval-in-runtime
type: decision
title: Tool-Approval ist ein Runtime-Feature, kein Tool-Feature
description: Tool-Approval ist ein Runtime-Feature, kein Tool-Feature
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:suspend-resume
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:schritt-09
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-017 — Tool-Approval ist ein Runtime-Feature, kein Tool-Feature

## Kontext

Bestimmte Tools (E-Mail senden, Buchung anlegen) sollen menschliche Freigabe erfordern.

## Alternativen

1. **[Tool](../glossary/tool.md) implementiert Approval selbst** — jedes Tool erfindet den Mechanismus neu; MCP-Tools können es gar nicht.
2. **Flag `requiresApproval` am Deskriptor:** Die Runtime geht *vor* der Ausführung in `SUSPENDED(awaiting_approval)` mit den Argumenten als [Payload](../glossary/payload.md) — generischer Suspend (D-010).

## Entscheidung

Variante 2. Das Tool weiß nichts davon.

## Konsequenzen

- Positiv: Approval ist nachträglich auf jedes Tool legbar, inkl. MCP, ohne eine Zeile Tool-Code; Policy und Fähigkeit sind getrennt.
- Negativ: [Adapter](../glossary/adapter.md) brauchen eine Standarddarstellung für die Freigabe — definiert in Blueprint Kap. 12.
