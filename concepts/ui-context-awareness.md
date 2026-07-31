---
id: concept:ui-context-awareness
type: concept
title: UI-Kontext-Awareness
description: Der Agent liest den Bildschirmzustand und navigiert darin — abgerufen
  statt injiziert.
maturity: final
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:action-parity
- predicate: specified_in
  target: blueprint:kap-12
- predicate: taught_in
  target: guide:modul-w13
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# UI-Kontext-Awareness

**Problem:** Ein [Agent](../glossary/agent.md), der neben der Anwendung sitzt, aber nicht weiß, was der Nutzer gerade ansieht, zwingt zu Erklärungen, die der Bildschirm schon enthält („ich bin in Projekt X, Rechnung 4711, Tab Positionen"). Umgekehrt kann er das Ergebnis seiner Arbeit nicht zeigen.

**Mechanismus — zwei Standard-Operationen, symmetrisch:**

1. **Lesen (`view_screen`):** liefert den aktuellen Navigationszustand plus die kontextabhängigen Daten als Momentaufnahme. Der Agent ruft sie, wenn er einen frischen Blick braucht — nicht bei jedem Turn.
2. **Schreiben (`navigate`):** schreibt einen **einmaligen** Navigationsbefehl in den Anwendungszustand; die UI führt ihn aus und löscht ihn. Einmalig, weil ein persistenter Befehl den Nutzer bei jedem Reload erneut verschieben würde.

Dazu die **Selektions-Übergabe**: markierter Text oder ein ausgewähltes Objekt wird als Kontext-Part der nächsten Nachricht mitgegeben — der kürzeste Weg von „das hier" zur präzisen Anweisung.

**Warum als Operation und nicht als Prompt-Injektion:** Der Bildschirmzustand ändert sich innerhalb eines [Runs](../glossary/run.md) (der Agent navigiert ja selbst). Ein einmalig injizierter Zustand wäre nach dem ersten Schritt veraltet; ein Aufruf liefert immer den aktuellen Stand und ist auditiert.

**Paarung:** Kontext-Awareness und Chat-Einbettung gehören zusammen — ein angedockter Agent ohne Bildschirmwissen ist blind, Bildschirmwissen ohne Einbettung ist verschenkt ([Kap. 12](../blueprint/12-adapter-chat.md)).

**Grenzen:** Der Zustands-Snapshot muss gescopt und gefiltert sein — „alles, was auf dem Bildschirm ist" kann personenbezogene Daten enthalten, die nicht in jeden Prompt gehören.
