---
id: guide:modul-w8
type: guide
title: W8 — ModelTiers & Sub-Agents
description: Semantische Modell-Tiers und Delegation an Sub-Agenten mit Kostenbaum.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-08
- predicate: uses
  target: concept:sub-agent-delegation
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
modul: W8
serie: LLM-System von Grund auf
voraussetzung: Schritt 8
---

# Wahlmodul W8 — ModelTiers & Sub-Agents

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Alles läuft auf einem Modell — Kompaktierung und Titel auf dem teuren, komplexe Aufgaben monolithisch statt geteilt. Payoff: semantische Modellwahl (`fast`/`standard`/`reasoning`) und Orchestratoren, die an billige Spezialisten delegieren — mit Kostenbaum im Audit.

## Bauplan

Mechanik: [Sub-Agent-Delegation](../../concepts/sub-agent-delegation.md). Reihenfolge:

1. **`LlmTierMapping`** (Tier → [ModelRefs](../../glossary/model-ref.md) mit Priorität, Scope) + Auflösung in L1; Requests akzeptieren `modelRef | tier`; Audit loggt beides.
2. **System-Tasks auf `fast`** umstellen (Titel, Compactor, Attachment-Beschreibung).
3. **`run_agent`-Tool:** startet einen Kind-Run (`parentRunId`), wartet auf Abschluss, gibt das Ergebnis als ToolResult zurück; **keine freie Modellwahl** — Delegates pinnen ihre Tiers ([D-012](../../decisions/D-012-keine-freie-modellwahl.md)).
4. **Stream-Multiplexing:** Kind-Events im Eltern-Stream, `streamChildren` default `lifecycle_only` (mit W7).

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W8.1 | Tier-Auflösung in L1; Audit trägt Tier **und** resolvedModelRef | `run:show` eines Tier-Runs | ja |
| W8.2 | System-Tasks laufen auf `fast` (per Konfiguration, nicht hart verdrahtet) | `run:list` + Konfig-Inspektion | ja |
| W8.3 | Kind-Runs tragen `parentRunId`; Kosten sind im Baum aggregierbar | DB-Prüfung nach Orchestrator-Lauf | ja |
| W8.4 | **Negativ:** Es existiert kein [Tool](../../glossary/tool.md)/Parameter, mit dem das LLM ein rohes Modell wählen kann | Registry- und Code-Analyse | ja |
| W8.5 | Sub-Agent-Fehler erreichen den Orchestrator als FAILED-ToolResult (Selbstkorrektur möglich) | Fehler-Test | ja |
