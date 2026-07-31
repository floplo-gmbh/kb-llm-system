---
id: guide:modul-w6
type: guide
title: W6 — Deklarative Agents
description: Agents als Markdown-Datei mit idempotentem Seeding und CI-Validierung.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-07
- predicate: uses
  target: concept:declarative-agent-seeding
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
modul: W6
serie: LLM-System von Grund auf
voraussetzung: Schritt 7
---

# Wahlmodul W6 — Deklarative Agents

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Agent-Definitionen im Code heißt: Prompt-Änderung = Deployment, und Nicht-Entwickler können nie mitarbeiten. Payoff: Ein [Agent](../../glossary/agent.md) ist eine Markdown-Datei — reviewbar, diffbar, portabel — und die Laufzeit bleibt trotzdem DB-versioniert.

## Bauplan

Mechanik: [Deklarative Agents & Seeding](../../concepts/declarative-agent-seeding.md). Reihenfolge:

1. **Format fixieren:** Frontmatter (`key`, `name`, `model`|`tier`, `tools`, `ui`, `limits`, `thinking`, `memory`, `contextProcessors`, `trigger?`) + Prosa = [Instructions](../../glossary/instructions.md).
2. **Seeding-Command** (idempotent): Datei → Registry; Content-Hash-Änderung → neue Instructions-Version, alte RETIRED ([D-011](../../decisions/D-011-datei-db-seeding.md)).
3. **CI-Validierung** des Frontmatter-Schemas (Checkliste #14) — YAML-Tippfehler scheitern im Build, nicht zur Laufzeit.
4. Den Schritt-6/7-Bot als Datei nachziehen — der Beweis, dass beide Authoring-Modi in derselben Registry landen.

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W6.1 | Seeding ist idempotent: zweiter Lauf ohne Änderung = No-Op | Doppellauf-Test | ja |
| W6.2 | Inhaltsänderung erzeugt neue Version; alte wird RETIRED; laufende Audits referenzieren weiter die alte | Änderungs-Test + `run:show` | ja |
| W6.3 | Laufzeit liest ausschließlich DB, nie Dateien | Code-Analyse | ja |
| W6.4 | Frontmatter-Schema wird in CI validiert; ungültige Datei bricht den Build | CI-Test mit kaputter Datei | ja |
| W6.5 | Deklarative und programmatische Agents sind zur Laufzeit ununterscheidbar (eine Registry, ein Pfad) | Code-Analyse | ja |
