---
id: decision:D-054-aufloesung-statt-loeschung
type: decision
title: Meldungen werden aufgelöst, nicht gelöscht
description: Meldungen werden aufgelöst, nicht gelöscht
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:improvement-loop
- predicate: defines
  target: term:resource-feedback
- predicate: specified_in
  target: blueprint:kap-14
- predicate: taught_in
  target: guide:modul-w16
status: stable
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
---

# D-054 — Meldungen werden aufgelöst, nicht gelöscht

## Kontext

Eine Rückmeldung endet auf eine von drei Arten: sie wird umgesetzt, sie wird abgelehnt, oder ihr Gegenstand verschwindet. Der naheliegende Umgang mit den letzten beiden ist Löschen — die Liste bleibt kurz, das Team sieht nur, was noch offen ist.

Damit geht aber die wertvollste Information verloren. Eine gelöschte Meldung ist von einer nie erfassten nicht zu unterscheiden. Dieselbe Sache wird ein halbes Jahr später erneut gemeldet, erneut geprüft und erneut mit derselben Begründung abgelehnt — nur weiß niemand, dass das schon einmal passiert ist.

## Alternativen

1. **Erledigtes löschen** — kurze Liste, keine Historie, wiederkehrende Diskussionen.
2. **Alles behalten, ohne Zustand** — Historie ja, aber nicht unterscheidbar, was noch aussteht; die Liste wird unbenutzbar.
3. **Alles behalten, mit Zustand und Pflicht-Begründung.**

## Entscheidung

Variante 3.

- **Zustand und Begründung sind Pflichtfelder** — auch und gerade beim Verwerfen. „Verworfen: bewusst so gewollt, Rückfragen sind hier erwünscht" beendet eine Diskussion dauerhaft statt nur für heute.
- **Mindestens unterscheidbar:** offen · umgesetzt (mit Zielversion) · verworfen (mit Grund) · verfallen (die gemeldete Version ist nicht mehr aktiv).
- **`resolvedInVersion` verbindet Meldung und Wirkung.** Ohne dieses Feld lässt sich später nicht beantworten, ob eine Änderung geholfen hat — und genau das ist die Frage, für die man die Schleife baut.
- **Wie lange aufbewahrt wird, ist Host-Sache** (Kap. 16, #38). Der Plan legt nur fest, dass eine Meldung einen Ausgang hat und nicht verschwindet, bevor sie einen hat.

## Konsequenzen

- Positiv: Die Ablehnungsgründe werden zum eigentlichen Wert des Bestands — sie sind das institutionelle Gedächtnis darüber, was bewusst so ist.
- Positiv: „Hat es geholfen" wird beantwortbar, weil Meldung und Zielversion verbunden sind.
- Negativ: Der Bestand wächst dauerhaft und braucht Filter statt Löschung. Bei großem Volumen ist Archivierung nötig — was nicht dasselbe ist wie Löschen.
- Grenze: Eine Meldung zeigt in die Audit-Kette, die eine Aufbewahrungsfrist hat. Ab einem gewissen Alter überlebt die Meldung ihre Evidenz; welche der drei möglichen Strategien gewählt wird, ist eine Host-Entscheidung (Kap. 16, #39).
