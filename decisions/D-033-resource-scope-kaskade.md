---
id: decision:D-033-resource-scope-kaskade
type: decision
title: Agent-Resources als ein Datentyp mit Scope-Kaskade
description: Agent-Resources als ein Datentyp mit Scope-Kaskade
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:agent-resource-scoping
- predicate: defines
  target: term:agent-resource
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:modul-w11
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-033 — Agent-Resources als ein Datentyp mit Scope-Kaskade

## Kontext

[Instructions](../glossary/instructions.md), [Skills](../glossary/skill.md), Memory, Sub-Agent-Profile und MCP-Konfigurationen sind fünf Entities mit fünf Verwaltungswegen — und keiner erlaubt Per-User-Anpassung ohne Deployment.

## Alternativen

1. **Fünf getrennte Entities behalten** — fünf UIs, fünf Berechtigungsmodelle, keine gemeinsame Vererbung.
2. **Dateisystem pro Nutzer** (wie lokale Coding-Agents) — pro Mandant ein Verzeichnis oder Container: in einer mehrmandantenfähigen Anwendung wirtschaftlich absurd.
3. **Ein Datentyp `{ path, scope, owner?, content }`**, Verwendung über Pfadkonvention, Auflösung über die Kaskade global → organisation → persönlich.

## Entscheidung

Variante 3. Der spezifischste Scope gewinnt pro Pfad; nichts wird kopiert; die effektive Auflösung ist anzeigbar.

## Konsequenzen

- Positiv: Per-User-Agenten ohne Deployment und ohne Dateisystem; eine Oberfläche für alle Anpassungsarten; Governance ist möglich, weil globale Änderungen ein eigener Vorgang sind.
- Negativ: Pfadkonventionen sind implizite Verträge — sie brauchen Dokumentation und Validierung.
- Verhältnis zur Versionierung: Instructions bleiben versioniert und auditreferenziert ([D-011](./D-011-datei-db-seeding.md)); Datei-Seeding befüllt künftig die **globale** Ebene.
- Maximal drei Ebenen. Mehr macht Verhalten unerklärbar.
