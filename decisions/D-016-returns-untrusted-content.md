---
id: decision:D-016-returns-untrusted-content
type: decision
title: returnsUntrustedContent ist eine Tool-Eigenschaft, keine MCP-Eigenschaft
description: returnsUntrustedContent ist eine Tool-Eigenschaft, keine MCP-Eigenschaft
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:untrusted-content-envelope
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
sources:
- id: task-111
  resource: 'interne Gap-Analyse Task 111 (Nuxony): code-verifizierter Abgleich Ist-System
    gegen Blueprint'
  title: Gap-Analyse Task 111
  author: human:bjoern
  last_modified: 2026-07-11
---

# D-016 — returnsUntrustedContent ist eine Tool-Eigenschaft, keine MCP-Eigenschaft

## Kontext

Der Daten-Envelope gegen Prompt-Injection war ursprünglich an MCP-Vertrauensstufen geknüpft. Aber ein *internes* web_fetch liefert genauso fremden Inhalt — und selbst das Referenzszenario (E-Mail-Agent) liest externe Mails.

## Alternativen

1. **Envelope nur für untrusted MCP-Server** — falsche Achse: schützt den Transportweg, nicht die Datenquelle.
2. **Flag am Tool-Deskriptor:** `returnsUntrustedContent`; der Envelope greift flag-basiert; untrusted MCP-Server setzen es als Default, interne [Tools](../glossary/tool.md) (web_fetch, web_search, email_read) explizit.

## Entscheidung

Variante 2. Vertrauen ist eine Eigenschaft der Datenquelle, nicht des Transportwegs.

## Konsequenzen

- Positiv: Web-Tools sind ab Tag 1 geschützt — lange bevor MCP existiert; ein Mechanismus für alle Quellen.
- Negativ: keine perfekte Injection-Abwehr (die existiert nicht) — die etablierte Baseline.
