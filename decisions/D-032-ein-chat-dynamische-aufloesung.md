---
id: decision:D-032-ein-chat-dynamische-aufloesung
type: decision
title: Ein Chat statt vieler Bots — dynamische Auflösung pro Turn
description: Ein Chat statt vieler Bots — dynamische Auflösung pro Turn
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:progressive-disclosure
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w10
- predicate: constrains
  target: concept:chat-modes
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-032 — Ein Chat statt vieler Bots — dynamische Auflösung pro Turn

## Kontext

Der Blueprint legt [Instructions](../glossary/instructions.md) und Tool-Allowlist **statisch pro [Agent-Definition](../glossary/agent-definition.md)** fest. Das führt zwangsläufig zu einem Bot je Anwendungsfall — und der Nutzer muss wissen, welchen er ansprechen soll, statt einfach zu fragen.

## Alternativen

1. **Bot-Auswahl durch den Nutzer beibehalten** — ehrlich und einfach, aber schlechtes Produkt: Kontextwechsel bei jedem Themenwechsel, keine übergreifenden Aufgaben.
2. **Automatisches Routing zu einem passenden Bot** — verlagert das Problem in einen Klassifikator, verliert die Historie beim Wechsel und verwirrt bei gemischten Anfragen.
3. **Ein Chat, dynamische Auflösung:** [Skills](../glossary/skill.md) werden pro Turn situativ geladen, Sub-Aufgaben per [Delegation](../concepts/sub-agent-delegation.md) an Profile abgegeben; die Agent-Definition beschreibt den *Rahmen*, nicht mehr den *Anwendungsfall*.

## Entscheidung

Variante 3 als Zielbild — mit Variante 1 als weiterhin legitimer Einstiegsstufe für abgegrenzte Spezialagenten (Background-Agents bleiben ohnehin definitionsgebunden).

## Konsequenzen

- Positiv: ein Einstiegspunkt für den Nutzer; durchgehende Historie; neue Fähigkeiten werden hinzugefügt statt in einem neuen Bot versteckt.
- Negativ: höhere Anforderungen an Skill-Beschreibungen und Tool-Katalog-Hygiene; ohne beides sinkt die Auswahlqualität spürbar.
- Grenze: Guardrails, Identität und Limits bleiben **statisch** in der Definition. Dynamisch ist nur, was der [Agent](../glossary/agent.md) *weiß* und *tun kann* — nie, wer er ist oder was er darf.
- **Präzisiert in v2.2:** Die dynamische Auflösung bekommt eine gröbere Körnung — den [Modus](../glossary/mode.md), exklusiv statt additiv ([D-043](./D-043-modus-als-prompt-sektion.md)). Das ist kein Rückfall in Variante 1 oder 2: der Wechsel findet **innerhalb** derselben Konversation statt, weshalb die beiden Ausschlussgründe (Verlaufsverlust, Kontextwechsel) nicht greifen. Variante 1 bleibt als Sonderfall abgebildet — ein Agent mit fest verdrahtetem Modus (`modeSwitch: fixed`).
