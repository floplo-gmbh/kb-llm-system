---
id: guide:modul-w12
type: guide
title: W12 — Outbound-Interop — MCP-Server & A2A
description: MCP-Server-Endpunkt und A2A-Eingang auf Basis der Action-Parität.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:modul-w9
- predicate: uses
  target: concept:outbound-interop
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
modul: W12
serie: LLM-System von Grund auf
voraussetzung: Wahlmodul W9
---

# Wahlmodul W12 — Outbound-Interop — MCP-Server & A2A

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Du konsumierst fremde [Tools](../../glossary/tool.md) (W5), aber niemand kann *dich* aufrufen: Der Coding-Agent im Editor, der Desktop-Client des Nutzers und Partnersysteme bleiben ausgesperrt — jede Automatisierung endet an deiner Systemgrenze. Payoff: **Dein System wird Teil fremder Agenten-Workflows**, ohne eine einzige Fähigkeit neu zu implementieren.

## Bauplan

Mechanik: [Outbound-Interop](../../concepts/outbound-interop.md). Voraussetzung ist W9 — ohne Action-Parität wäre das eine zweite API.

1. **MCP-Server-Endpunkt:** exponiert die freigegebenen [Actions](../../glossary/action.md) als MCP-Tools; Authentifizierung mit den Rechten des aufrufenden Nutzers.
2. **Katalog-Stufen:** kompakter Standardkatalog + `tool_search`; vollständiger Katalog nur auf explizite Anforderung.
3. **Freigabe ausschließlich per `publicAgent`-Flag** — konservative Defaults, Review-Pflicht beim Setzen ([D-029](../../decisions/D-029-expositions-flags.md)).
4. **A2A-Eingang:** ein fremder [Agent](../../glossary/agent.md) beauftragt die Runtime in natürlicher Sprache; normaler [Run](../../glossary/run.md) mit `caller: a2a`, Audit, Limits und Approval. **A2A trifft die Runtime, MCP die Tool-Ebene** — dieser Unterschied ist der Kern des Moduls.
5. **Envelope für eingehende Aufträge:** A2A-Text ist untrusted Input ([D-016](../../decisions/D-016-returns-untrusted-content.md)).
6. **Vertragsdisziplin:** Nach außen exponierte Operationsnamen sind stabil zu halten — Umbenennungen brechen fremde Integrationen.

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W12.1 | MCP-Server exponiert **dieselben** Actions wie UI und Agent, keine Parallelimplementierung | Code-Analyse + Katalogvergleich | ja |
| W12.2 | Nur `publicAgent`-freigegebene Operationen erscheinen außen | Katalog-Dump gegen Flags | ja |
| W12.3 | Externe Aufrufe laufen mit den Rechten des authentifizierten Nutzers, nicht mit Systemrechten | AuthZ-Testlauf | ja |
| W12.4 | Externe Aufrufe erzeugen Audit-Sätze mit `caller: mcp` bzw. `a2a` | Testlauf + Audit-Abfrage | ja |
| W12.5 | A2A-Aufträge starten einen normalen Run inkl. Limits und Approval | Testlauf mit approval-pflichtiger Operation | ja |
| W12.6 | A2A-Eingabetext läuft durch den Untrusted-Envelope | Payload-Inspektion | ja |
| W12.7 | Katalog-Stufen wirken: Standardkatalog kompakt, `tool_search` erreichbar | MCP-Client-Test | nein |
| W12.8 | **Negativ:** Öffentliche Web-Routen exponieren keine Tools | Konfigurations-Review | ja |
