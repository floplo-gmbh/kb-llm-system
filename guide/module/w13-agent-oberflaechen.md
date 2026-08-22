---
id: guide:modul-w13
type: guide
title: W13 — UI-Kontext & Agent-Oberflächen
description: Angedockt oder Vollbild, view_screen und navigate, selektive Modellwahl.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-07
- predicate: uses
  target: concept:ui-context-awareness
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
modul: W13
serie: LLM-System von Grund auf
voraussetzung: Schritt 7
---

# Wahlmodul W13 — UI-Kontext & Agent-Oberflächen

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Dein Chat lebt auf einer eigenen Seite und weiß nichts über die Anwendung: Der Nutzer muss beschreiben, was ohnehin auf dem Bildschirm steht („ich bin in Projekt X, Rechnung 4711"), und der [Agent](../../glossary/agent.md) kann Ergebnisse nicht zeigen. Payoff: **Der Agent sitzt neben der Arbeit, sieht sie und navigiert darin** — und der Nutzer wechselt zwischen angedockt und Vollbild, ohne Kontext zu verlieren.

## Bauplan

Mechanik: [UI-Kontext-Awareness](../../concepts/ui-context-awareness.md).

1. **Zwei Oberflächen, ein [Adapter](../../glossary/adapter.md):** angedocktes Seitenpanel und Vollbildansicht teilen [Runs](../../glossary/run.md), Historie und Zustand; der Wechsel ist eine reine Darstellungsfrage.
2. **`view_screen`-Action:** liefert Navigationszustand + kontextabhängige Daten als Momentaufnahme. **Gescopt und gefiltert** — nicht alles Sichtbare gehört in einen Prompt.
3. **`navigate`-Action:** schreibt einen **einmaligen** Befehl in den Anwendungszustand; die UI führt ihn aus und verwirft ihn (sonst springt die App bei jedem Reload).
4. **Selektions-Übergabe:** markierter Text bzw. ausgewähltes Objekt wird als Kontext-Part der nächsten Nachricht mitgeschickt, mit sichtbarem Chip in der Eingabe.
5. **Selektive Modellwahl:** Modell-/Tier-Auswahl im Chat, begrenzt auf die in der Definition erlaubten Tiers; Audit hält Herkunft fest ([D-037](../../decisions/D-037-nutzer-modellwahl.md)).

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W13.1 | Angedockte und Vollbild-Oberfläche nutzen denselben Adapter und dieselbe Historie | Wechsel mitten im Gespräch ohne Verlust | ja |
| W13.2 | `view_screen` liefert den **aktuellen** Zustand bei jedem Aufruf (kein einmalig injizierter Snapshot) | Testlauf: navigieren, erneut aufrufen, Unterschied prüfen | ja |
| W13.3 | `navigate` wirkt genau einmal; ein Reload wiederholt die Navigation nicht | Reload-Test | ja |
| W13.4 | Bildschirm-Snapshot ist gescopt/gefiltert; keine ungefilterten personenbezogenen Massendaten im [Payload](../../glossary/payload.md) | Payload-Inspektion | ja |
| W13.5 | Selektion erscheint als eigener Kontext-Part und ist in der UI sichtbar | Interaktionstest | ja |
| W13.6 | Modellwahl ist auf die erlaubten Tiers begrenzt; Audit hält Tier, [ModelRef](../../glossary/model-ref.md) und Herkunft fest | Testlauf + `run:show` | ja |
| W13.7 | **Negativ:** Es existiert kein Weg, über den das *Modell* selbst ein Modell wählt | Tool-/Parameter-Review ([D-012](../../decisions/D-012-keine-freie-modellwahl.md)) | ja |
