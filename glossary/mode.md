---
id: term:mode
type: term
title: Mode
term_de: Modus
description: Die aktuell aktive Funktion eines Chats als eigene Prompt-Sektion — genau
  einer ist aktiv, der nächste ersetzt ihn.
maturity: final
tags: [begriff]
relations:
- predicate: uses
  target: concept:chat-modes
- predicate: decided_in
  target: decision:D-043-modus-als-prompt-sektion
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Mode

Die **aktuell aktive Funktion eines Chats**, abgebildet als eigene Sektion des [System-Prompts](./system-prompt.md): ein Schlüssel plus Prozesswissen („so läuft eine Rechnungserstellung"), optional mit eigenem Werkzeugumfang und zugewiesenen internen [Skills](./skill.md).

**Der Unterschied zum Skill ist die Exklusivität:**

| | Skill | Mode |
|---|---|---|
| Anzahl gleichzeitig | beliebig viele, additiv | **genau einer** |
| Nachfolger | kommt hinzu | **ersetzt den vorigen** |
| Im Prompt | nur Katalogzeile, Körper auf Abruf | Körper vollständig, solange aktiv |

**Zustandslos:** Ein Mode trägt keinen Fortschritt. Der einzige Zustand ist der aktive Schlüssel an der Sitzung; wie weit eine Aufgabe gediehen ist, geht aus der [Conversation History](./conversation-history.md) hervor ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)).

**Der Default ist ein Mode wie jeder andere** — nur mit Einstiegs-Markierung. Es gibt keinen Sonderzustand „kein Modus", keinen automatischen Rückfall und kein Modus-Ende: gewechselt wird, wenn eine Nutzeräußerung es semantisch motiviert, auch direkt von Mode zu Mode.

Abzugrenzen von den [Instructions](./instructions.md): die gelten in *jedem* Mode unverändert. Ein Mode, der Identität, Guardrails oder Berechtigungen verschiebt, verletzt die Schichtentrennung ([D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md)).
