---
id: guide:modul-w11
type: guide
title: W11 — Agent-Resources & Scope-Kaskade
description: Ein Resource-Entity mit Pfadkonventionen und dreistufiger Scope-Kaskade.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:modul-w10
- predicate: uses
  target: concept:agent-resource-scoping
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
modul: W11
serie: LLM-System von Grund auf
voraussetzung: Wahlmodul W10
---

# Wahlmodul W11 — Agent-Resources & Scope-Kaskade

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

[Instructions](../../glossary/instructions.md) liegen in der DB, [Skills](../../glossary/skill.md) als Dateien, Memory in einer dritten Tabelle, MCP-Konfiguration in einer vierten — vier Verwaltungswege, und kein Nutzer kann seinen Agenten anpassen, ohne dass du deployst. Payoff: **eine Oberfläche für alles**, und jeder Nutzer bekommt seinen eigenen anpassbaren Agenten, ohne Dateisystem und ohne Deployment.

## Bauplan

Mechanik: [Agent-Resources & Scope-Kaskade](../../concepts/agent-resource-scoping.md).

1. **Ein Entity:** `AgentResource { path, scope: global|organization|personal, owner?, content, updatedAt }` mit Unique-Constraint auf `(path, scope, owner)`.
2. **Pfadkonventionen festlegen und dokumentieren:** `AGENTS.md`, `instructions/*`, `skills/*/SKILL.md`, `context/*`, `agents/*` (Sub-Agent-Profile), `memory/*`, `mcp-servers/*.json`.
3. **Auflösung beim Lesen:** `global → organization → personal`, spezifischster Scope gewinnt; **nichts kopieren**. Eine „effektive Fassung"-Ansicht zeigt, woher ein Wert kommt — ohne sie debuggst du Prompt-Verhalten im Blindflug.
4. **Bestehendes migrieren:** Instructions-Versionierung bleibt ([D-011](../../decisions/D-011-datei-db-seeding.md)); Datei-Seeding befüllt künftig die globale Ebene. Skills aus W10 werden Resources.
5. **[Agent-Teams](../../glossary/agent-team.md):** Sub-Agent-Profile unter `agents/<slug>.md` (Rolle, Beschreibung, optional Tier) — nutzbar als Delegationsziel und für Menschen adressierbar.
6. **Memory zweiteilen:** geteilte Lernpunkte (organization) und persönliches Memory (personal) als zwei Pfade derselben Kaskade.
7. **Verwaltungsoberfläche:** Das Anlegen und Bearbeiten von Skills und Profilen durch Nutzer ist eine Oberflächenfunktion — Katalogzeile in [W14](./w14-chat-produktoberflaeche.md); hier zählt nur, dass Scopes und Owner-Berechtigungen sie tragen.
8. **Governance:** Änderungen an globalen Ressourcen sind ein eigener, freigabefähiger Vorgang — nicht dasselbe wie eine persönliche Notiz.

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W11.1 | Alle anpassbaren Bestandteile nutzen **ein** Entity; kein Sondertyp pro Art | Schema-Inspektion | ja |
| W11.2 | Kaskade wirkt: derselbe Pfad in zwei Scopes → der spezifischere gewinnt | Testfall mit globaler und persönlicher Fassung | ja |
| W11.3 | Nichts wird kopiert — Auflösung passiert beim Lesen | Code-Analyse; Änderung der globalen Fassung wirkt sofort ohne Sync | ja |
| W11.4 | Die effektive Fassung ist samt Herkunft anzeigbar | UI/CLI-Test | ja |
| W11.5 | Instructions bleiben versioniert; das Audit referenziert weiterhin eine stabile Version | `run:show` nach Resource-Änderung | ja |
| W11.6 | Persönliche Ressourcen sind gegen fremden Zugriff geschützt (Owner-Scoping) | AuthZ-Test mit zwei Nutzern | ja |
| W11.7 | Maximal drei Ebenen; keine vierte Vererbungsstufe eingeführt | Schema-/Code-Review | ja |
| W11.8 | Sub-Agent-Profile aus `agents/*` sind als Delegationsziele nutzbar und tragen `parentRunId` | Delegations-Testlauf — setzt **W8** voraus (dort kommt `run_agent`) | nein |
