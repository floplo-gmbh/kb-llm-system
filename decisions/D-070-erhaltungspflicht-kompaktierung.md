---
id: decision:D-070-erhaltungspflicht-kompaktierung
type: decision
title: Aufgabenfortschritt ist eine Erhaltungspflicht, keine Schutzzone
description: Aufgabenfortschritt ist eine Erhaltungspflicht, keine Schutzzone
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: blueprint:kap-08
- predicate: uses
  target: concept:context-compaction
- predicate: depends_on
  target: decision:D-006-kompaktierung-artefakte-persistieren
- predicate: depends_on
  target: decision:D-043-modus-als-prompt-sektion
- predicate: taught_in
  target: guide:modul-w2
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# D-070 — Aufgabenfortschritt ist eine Erhaltungspflicht, keine Schutzzone

## Kontext

Kap. 8 kennt drei Schutzzonen der Kompaktierung: [System-Prompt](../glossary/system-prompt.md), aktuelle Runde, erste User-Message. Alle drei sind **adressierbare Textstücke** — der Prozessor erkennt sie und reicht sie unverändert durch.

Seit [D-043](./D-043-modus-als-prompt-sektion.md) sind [Modi](../glossary/mode.md) zustandslos: wie weit ein Vorgang gediehen ist, steht ausschließlich im Verlauf. Genau dieser Verlauf ist das, was der `HistoryCompactor` zusammenfasst. Der Konzeptknoten `context-compaction` hat daraus bereits eine Vorgabe abgeleitet — aber nur dort. Eine Vorgabe an einen Prozessor, die nur im Erklärtext steht, wird beim Bauen nicht gefunden.

Die naheliegende Reparatur wäre gewesen, eine vierte Zeile unter „unantastbar" zu setzen. Sie geht nicht: Aufgabenfortschritt ist über den zusammengefassten Bereich verteilt und existiert nach der Kompaktierung nur noch, wenn die Zusammenfassung ihn trägt. „Nicht anfassen" ist auf ihn nicht anwendbar.

## Alternativen

1. **Vierte Schutzzone.** Kürzeste Änderung, erzeugt eine unerfüllbare Regel und einen nicht deterministisch prüfbaren Check.
2. **Beim Konzeptknoten belassen.** Status quo. Die Vorgabe bleibt für den Implementierer unsichtbar.
3. **Zwei Begriffe:** Schutzzone (wird nicht angefasst) und Erhaltungspflicht (muss in der Zusammenfassung stehen).
4. **Aufgabenfortschritt verpflichtend ins Working Memory.** Löst das Problem an der Wurzel, verlangt aber jedem Agenten einen `memory_update`-Step pro Fortschritt ab — teuer, und kleine Modelle vergessen ihn, genau das Argument aus [D-018](./D-018-injektion-beim-lesen.md).

## Entscheidung

Variante 3, ergänzt um eine Empfehlung in Richtung 4.

1. **Schutzzonen bleiben bei drei.** System-Prompt, aktuelle Runde, erste User-Message. Wortlaut und Prüfbarkeit unverändert.
2. **Der Stand der laufenden Aufgabe ist eine Erhaltungspflicht des `HistoryCompactor`.** Er muss ihn aus dem zusammengefassten Bereich herauslesen und in seiner Ausgabe führen. Das ist Teil des Compactor-Auftrags, nicht seiner Kür.
3. **Zustand, dessen Verlust einen [Run](../glossary/run.md) scheitern lässt, gehört nicht ausschließlich in die Historie.** [Working Memory](../glossary/working-memory.md) und Artefakte sind nicht Teil der komprimierten Messages; sie überleben ohne Zutun des Compactors. Die Erhaltungspflicht ist die Rückfallebene für alles, was im Verlauf steht — nicht der Ersatz für das Auslagern.
4. **Kein neues Feld, kein neuer Prozessor.** Die Regel wirkt auf den Auftrag des bestehenden `HistoryCompactor`.

## Konsequenzen

- Positiv: Die Vorgabe steht dort, wo gebaut wird. Der klassische Aussetzer im langen Vorgang hat eine adressierbare Ursache statt einer Vermutung.
- Positiv: Die Trennung macht klar, warum Auslagern die stabilere Antwort ist — eine Erhaltungspflicht hängt an der Qualität einer LLM-Zusammenfassung, ein Working-Memory-Eintrag nicht.
- Negativ: Die Erhaltungspflicht ist nicht deterministisch prüfbar. Der zugehörige Check (W2.9) ist ein Szenariotest, kein Diff — die schwächste Prüfform im Bundle.
- Negativ: Der Compactor-Prompt wird länger und damit teurer. Er läuft auf `fast`-Tier, der Effekt ist klein, aber er ist nicht null.
- Grenze: Was „Stand der laufenden Aufgabe" im Einzelfall heißt, hängt vom Vorgang ab. Der Plan fordert, dass der Compactor-Auftrag ihn benennt; welche Form das je [Agent-Definition](../glossary/agent-definition.md) annimmt, bleibt offen (Kap. 16 #53).
