---
id: decision:D-036-output-schema-tool-ebene
type: decision
title: Output-Schema auf Tool-Ebene mit Fehlerstrategie
description: Output-Schema auf Tool-Ebene mit Fehlerstrategie
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:json-schema-strategiekette
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w9
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-036 — Output-Schema auf Tool-Ebene mit Fehlerstrategie

## Kontext

Wir validieren Eingaben von Tools und das Endergebnis eines [Runs](../glossary/run.md) (`resultSchema`), aber nicht das, was ein einzelnes [Tool](../glossary/tool.md) *zurückgibt*. Ein Tool, das stillschweigend eine veränderte Struktur liefert, vergiftet den Kontext des Modells — und der Fehler zeigt sich erst Schritte später.

## Alternativen

1. **Nichts validieren** — Fehler wandern in den Modellkontext und äußern sich als scheinbare Modellfehler.
2. **Immer hart scheitern** — bricht bestehende Tools bei jeder harmlosen Feldergänzung.
3. **Optionales `outputSchema` mit wählbarer Strategie:** warnen (Default, Ergebnis unverändert), hart scheitern, oder auf einen Ersatzwert zurückfallen.

## Entscheidung

Variante 3. Validierung nach der Ausführung, symmetrisch zur Eingabevalidierung davor; bei Erfolg wird der **validierte** Wert weitergereicht (Defaults und Koerzierungen wirken).

## Konsequenzen

- Positiv: Tool-Fehler werden dort sichtbar, wo sie entstehen; die Warn-Strategie erlaubt schrittweise Einführung ohne Bruch.
- Negativ: zusätzliche Schemapflege — deshalb optional und nur dort sinnvoll, wo die Struktur wirklich Vertrag ist.
