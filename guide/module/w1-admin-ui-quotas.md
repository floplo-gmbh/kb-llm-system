---
id: guide:modul-w1
type: guide
title: W1 — Admin-UI & Quotas
description: Run-Liste, Payload-Viewer, Usage-Dashboard und Tagesbudgets pro Nutzer.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-03
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
modul: W1
serie: LLM-System von Grund auf
voraussetzung: Schritt 3
---

# Wahlmodul W1 — Admin-UI & Quotas

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

`llm:run:list` im Terminal skaliert nicht — spätestens wenn andere Menschen (Team, Kunde) [Runs](../../glossary/run.md) einsehen sollen. Und Kosten *messen* (Schritt 3) verhindert keine Kostenexplosion: 500 Runs knapp unterm Einzelbudget sind trotzdem teuer. Payoff: ein Web-Blick auf alles + Tagesbudgets, die beim Run-Start greifen.

## Bauplan

1. **Run-Liste** mit Filtern (Status, [Topic](../../glossary/topic.md), Zeitraum, Kosten) — die CLI-Reader-Queries als Web-Ansicht.
2. **Run-Detail:** Step-Timeline + **Payload-Viewer** („genau wie gesendet"). Payload-Einsicht ist eine **eigene, auditierte Berechtigung** — [Payloads](../../glossary/payload.md) enthalten alles (Blueprint Kap. 5, AuthZ-Invarianten).
3. **Usage-Dashboard** auf `LlmUsageDaily` (Kosten pro Tag/Topic/Model).
4. **Warteschlange suspendierter Runs** mit Resume/Approve — die Admin-Seite des Schritt-9-Mechanismus (bei Einstieg vor Schritt 9: Platzhalter).
5. **Quotas:** Limits pro User/Company (Tag/Monat); Check beim Run-Start gegen die Tagesaggregation → Ablehnung mit klarem Fehler, auditiert als abgelehnter Start.

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W1.1 | Payload-Einsicht ist eigene Berechtigung; jeder Zugriff wird protokolliert | AuthZ-Test + Audit-Eintrag | ja |
| W1.2 | Run-Sichtbarkeit folgt Scopes (own/company/admin) | Test mit zwei Nutzern | ja |
| W1.3 | Quota-Check läuft beim Run-Start gegen die Tagesaggregation; Überschreitung → definierte Ablehnung, kein LLM-Call | Testlauf mit Mini-Quota; kein Wire-Request | ja |
| W1.4 | Dashboard-Zahlen stimmen mit `LlmUsageDaily` überein | Stichprobenvergleich | ja |
