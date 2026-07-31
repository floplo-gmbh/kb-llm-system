---
id: decision:D-011-datei-db-seeding
type: decision
title: 'Deklarative Agents: Datei ist Quelle, DB ist Laufzeitwahrheit'
description: 'Deklarative Agents: Datei ist Quelle, DB ist Laufzeitwahrheit'
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:declarative-agent-seeding
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w6
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-011 — Deklarative Agents: Datei ist Quelle, DB ist Laufzeitwahrheit

## Kontext

Deklarative Agent-Definitionen (Markdown + Frontmatter) leben in Git; [Instructions](../glossary/instructions.md) sind aber DB-versioniert, weil das Audit Versionen referenziert. Zwei Wahrheiten drohen.

## Alternativen

1. **Nur Datei** — das Audit kann keine stabile Version referenzieren; die Laufzeit liest Dateisystem.
2. **Nur DB** — verliert Git-Diffs und Review-Workflow für Prompts.
3. **Seeding:** ein idempotenter Sync lädt Dateien in die Registry; ein geänderter Content-Hash erzeugt eine neue Instructions-Version (alte → RETIRED).

## Entscheidung

Variante 3. Programmatische und deklarative [Agents](../glossary/agent.md) landen in derselben Registry; der deklarative [Modus](../glossary/mode.md) ist eine Ladeschicht, keine zweite Runtime.

## Konsequenzen

- Positiv: Git-Diffs für Prompts + genau eine Runtime-Wahrheit + Audit-Referenzierbarkeit.
- Negativ: der Sync-Command ist Pflicht-Infrastruktur (CI-Validierung des Frontmatter-Schemas empfohlen).
