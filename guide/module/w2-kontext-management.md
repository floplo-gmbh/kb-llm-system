---
id: guide:modul-w2
type: guide
title: W2 — Kontext-Management
description: Limiter, Trimmer und Compactor für Gespräche und Läufe beliebiger Länge.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-08
- predicate: uses
  target: concept:context-compaction
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
modul: W2
serie: LLM-System von Grund auf
voraussetzung: Schritt 8 (dringend empfohlen vor Schritt 10)
---

# Wahlmodul W2 — Kontext-Management

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Der Schritt-6-Schmerz mit Ansage ist eingetreten: Lange Chats werden teuer, und irgendwann fliegt der Kontext übers Limit — der Bot antwortet mit einem Fehler. Bei langen Agent-Läufen (ab Schritt 8) gilt dasselbe mit Tool-Results als größtem Fresser. Payoff: Gespräche und Läufe beliebiger Länge, mit kontrollierter Kostenkurve.

## Bauplan

Alles Nötige steht in [Kontext-Kompaktierung](../../concepts/context-compaction.md) — die Baureihenfolge:

1. **Prozessor-Vertrag** `process(messages, budget, runContext) → messages` + Pipeline pro [Agent-Definition](../../glossary/agent-definition.md); das Budget (contextLength − Output-Reserve) liefert die Runtime aus dem Modellkatalog.
2. **`TokenLimiter`** (läuft immer als letzter) — ab jetzt gibt es keinen Context-Length-Crash mehr, nur noch Qualitätsverlust.
3. **`ToolResultTrimmer`** — kürzt Tool-Results älterer Runden.
4. **`HistoryCompactor`** — Summarization als [Run](../../glossary/run.md) auf `fast`-Tier; Artefakte persistiert ([D-006](../../decisions/D-006-kompaktierung-artefakte-persistieren.md)); **Schutzzonen** beachten: [System-Prompt](../../glossary/system-prompt.md), aktuelle Runde, erste User-Message.
5. Chat-Definitionen bekommen den Compactor per Default in die Pipeline.

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W2.1 | Pipeline konfigurierbar pro Definition; TokenLimiter immer letzter | Konfig-Inspektion + Test mit Mini-Budget | ja |
| W2.2 | Kein Request überschreitet das Budget (Limiter-Beweis) | Langer Test-Chat; Payload-Token-Messung | ja |
| W2.3 | Kompaktierung erzeugt persistierte Artefakte mit Step-/Message-Range; Original-Payloads bleiben im Audit | DB + `run:show` | ja |
| W2.4 | Schutzzonen: System-Prompt, aktuelle Runde und erste User-Message werden nie kompaktiert | Payload-Inspektion nach Kompaktierung | ja |
| W2.5 | Compactor-Läufe sind eigene Runs ([Topic](../../glossary/topic.md), `fast`-Tier) — kein unauditierter Verbrauch | `run:list` | ja |
| W2.6 | Resume berechnet Kompaktierung nie neu (deterministisch aus Artefakten) | Code-Inspektion + Resume-Test | ja |
