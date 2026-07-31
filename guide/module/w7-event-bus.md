---
id: guide:modul-w7
type: guide
title: W7 — Event-Bus & Routing-Policy
description: Envelope, Sinks, Routing-Policy und der Reconnect-Mindestvertrag.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-08
- predicate: uses
  target: concept:event-routing-policy
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
modul: W7
serie: LLM-System von Grund auf
voraussetzung: Schritt 8
---

# Wahlmodul W7 — Event-Bus & Routing-Policy

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Bisher fließen Deltas im Direktdurchstich zum SSE-Endpoint; `run.orphan_detected` loggt irgendwohin; Monitoring für Background-Agents (Schritt 10) hat keinen Kanal — und beim Reconnect ist unklar, was der Client verlässlich bekommt. Payoff: ein Bus, eine Policy, ein definierter Reconnect-Vertrag — dasselbe Protokoll für Chat, Monitoring und Logging.

## Bauplan

Mechanik: [Event-Bus & Routing-Policy](../../concepts/event-routing-policy.md). Reihenfolge:

1. **Envelope + Bus-Vertrag im Shared Kernel** ([D-025](../../decisions/D-025-events-als-querschnitt.md)); `eventId` = Sequenz pro [Run](../../glossary/run.md).
2. **Emission pro Schicht** in Namensräumen (`call.*`, `tool_call.*`, `run.*`/`step.*`, `message.*`/`ui.*`) — bestehende Direktpfade auf den Bus umziehen.
3. **Sinks:** Logging, Frontend-Stream (der SSE-Endpoint wird ein Sink), Monitoring.
4. **Routing-Policy** deklarativ pro Event-Typ, überschreibbar pro Definition (`log|stream|persist|ignore`); Default: `persist` auf Lifecycle-Typen → `LlmEventLog`; **Deltas nie** ([D-015](../../decisions/D-015-deltas-nicht-persistieren.md)).
5. **Reconnect-Mindestvertrag** implementieren: Lifecycle-Replay via `Last-Event-ID` aus dem EventLog + „Run läuft" + finale Inhalte per REST; Ring-Buffer für Delta-Replay nur als Optimierung.
6. Sub-Agent-Multiplexing (`streamChildren`, Default `lifecycle_only`) — spätestens mit W8.

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W7.1 | Emitter kennen keine Sinks; Sichtbarkeit steuert ausschließlich die Policy | Code-Analyse | ja |
| W7.2 | `eventId` ist lückenlose Sequenz pro Run | EventLog-Prüfung nach Testlauf | ja |
| W7.3 | Lifecycle-Typen werden persistiert; **kein einziges Delta im EventLog** | DB-Prüfung nach Streaming-Lauf | ja |
| W7.4 | Reconnect liefert den Mindestvertrag: Lifecycle-Replay + laufender-Run-Zustand + finale Message per REST | Reconnect-Test mitten im Run | ja |
| W7.5 | Policy-Override pro Definition wirkt (z. B. Reasoning-Deltas beim Background-Agent nur `log`) | Konfigurations-Test | ja |
