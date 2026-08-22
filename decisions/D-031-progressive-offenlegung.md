---
id: decision:D-031-progressive-offenlegung
type: decision
title: Skills mit progressiver Offenlegung statt großem System-Prompt
description: Skills mit progressiver Offenlegung statt großem System-Prompt
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:progressive-disclosure
- predicate: defines
  target: term:skill
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-031 — Skills mit progressiver Offenlegung statt großem System-Prompt

## Kontext

Domänenwissen muss dem Agenten verfügbar sein, ohne in jedem Turn Tokens und Aufmerksamkeit zu kosten. Der Blueprint kannte bisher nur Kontext-*Reduktion* (Kompaktierung), keine Kontext-*Expansion*.

## Alternativen

1. **Alles in die [Instructions](../glossary/instructions.md)** — teuer pro Turn, verwässert die Aufmerksamkeit, erzwingt einen Bot pro Anwendungsfall.
2. **Alles per Retrieval** (semantische Suche über eine Wissensbasis) — unzuverlässiges Trefferverhalten für *prozedurales* Wissen; Anleitungen sind keine Fakten.
3. **Zweistufige Skills:** Katalog aus Name + Beschreibung dauerhaft im Prompt, Körper auf Anforderung nachgeladen.

## Entscheidung

Variante 3. Die Beschreibung benennt die **Auslösesituation**, nicht den Inhalt. *(Präzisiert durch [D-051](./D-051-skill-format-offener-standard.md): Mit dem Verzeichnisformat hat das Laden **drei** Stufen statt zwei — Metadaten immer, Körper bei Aktivierung, Beidateien auf Abruf. Am Prinzip der progressiven Offenlegung ändert das nichts.)* Das Nachladen ist ein normaler, auditierter Schritt. Retrieval bleibt als [Tool](../glossary/tool.md) für Faktenwissen daneben bestehen (Kap. 6).

## Konsequenzen

- Positiv: viel Wissen bei kleinem Grundkontext; Skills sind einzeln versionierbar, testbar und teilbar; ermöglicht das Ein-Chat-Produktmodell ([D-032](./D-032-ein-chat-dynamische-aufloesung.md)).
- Negativ: Ein [Skill](../glossary/skill.md), den das Modell nie lädt, ist wirkungslos — Beschreibungen sind eine eigene Pflegedisziplin und gehören in die Eval-Suite ([D-038](./D-038-eval-gate-in-ci.md)).
