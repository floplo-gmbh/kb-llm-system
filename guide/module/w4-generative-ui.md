---
id: guide:modul-w4
type: guide
title: W4 — Generative UI
description: Buttons, Formulare und Diagramme im Chat über abgefangene Stub-Tools.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-07
- predicate: uses
  target: concept:tool-interception
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
modul: W4
serie: LLM-System von Grund auf
voraussetzung: Schritt 7
---

# Wahlmodul W4 — Generative UI

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Der Bot beschreibt in Prosa, was der Nutzer klicken soll — statt es klickbar zu machen. Payoff: Das LLM zeigt Buttons, Formulare und Charts an; Interaktionen fließen zurück ins Gespräch.

## Bauplan

Mechanik: [Tool-Interception](../../concepts/tool-interception.md). Reihenfolge:

1. **UI-Komponenten-Registry** (L4): Komponente = Key + Props-JSON-Schema + Frontend-Renderer; `uiAllowlist` pro Definition.
2. **Interceptor** in der Tool-Ausführung: `render_*`-Aufrufe abfangen, Props validieren, `ui.*`-Event streamen, synthetisches Result zurück.
3. **Frontend:** `ui`-Part + Renderer-Registry + Fallback-Renderer (unbekannte Komponente → JSON-Ansicht statt Crash).
4. **Rückkanal:** `chat.send` (Klick wird User-Message), Navigation, Host-Actions.
5. **Grundkatalog:** `actions`, `question` (Single/Multi), `form`, `chart`.

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W4.1 | Interception generisch in L2, UI-Semantik in L4 — L2 enthält kein `render_*`-/Chat-Wissen | Import-/Code-Analyse | ja |
| W4.2 | Props werden gegen das Komponenten-Schema validiert; ungültig → Fehler-Result ans LLM, kein kaputtes UI-Event | Test mit absichtlich falschen Props | ja |
| W4.3 | `ui`-Parts werden persistiert und beim Reload identisch gerendert | Reload-Test | ja |
| W4.4 | Allowlist wirkt; Fallback-Renderer fängt Unbekanntes | zwei Tests | ja |
| W4.5 | Rückkanal: Button-Klick erzeugt nachvollziehbare User-Message/[Action](../../glossary/action.md) | Interaktionstest | ja |
