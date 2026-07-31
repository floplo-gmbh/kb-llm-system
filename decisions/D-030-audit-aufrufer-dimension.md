---
id: decision:D-030-audit-aufrufer-dimension
type: decision
title: Audit mit Caller-Dimension — wer hat gehandelt, Mensch oder Agent?
description: Audit mit Caller-Dimension — wer hat gehandelt, Mensch oder Agent?
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: defines
  target: term:caller
- predicate: specified_in
  target: blueprint:kap-05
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

# D-030 — Audit mit Caller-Dimension — wer hat gehandelt, Mensch oder Agent?

## Kontext

Unsere Audit-Kette zeichnet lückenlos auf, was das **LLM** tat. Sobald Mensch und [Agent](../glossary/agent.md) dieselben Operationen ausführen ([D-028](./D-028-action-paritaet.md)), beantwortet sie die wichtigste Betriebsfrage nicht mehr: Kam diese Änderung von einem Menschen oder von einem Agenten?

## Alternativen

1. **Beim LLM-Audit bleiben** — die Herkunft von Änderungen wird unauffindbar; für ein System, dessen erstes Prinzip Auditierbarkeit ist, inakzeptabel.
2. **Separates Anwendungs-Audit danebenstellen** — zwei Spuren, die man beim Debuggen manuell korreliert.
3. **Die Ausführungsschicht auditieren, mit [Caller](../glossary/caller.md) als Pflichtfeld:** jede mutierende Operation erzeugt einen Satz mit Caller (`frontend|tool|http|cli|mcp|a2a|system`), Identität, Zeitpunkt, Argumenten und — bei Agent-Aufrufen — Run-/Step-Bezug in die bestehende Kette.

## Entscheidung

Variante 3. Read-only-Operationen werden per Default nicht auditiert (Rauschen), sensible Lesezugriffe per Deklaration doch. Argumente werden mit Redaktion von Zugangsdaten erfasst.

## Konsequenzen

- Positiv: eine durchgehende Spur „wer hat was wann über welchen [Channel](../glossary/channel.md) geändert"; die Agent-Spur ist ein Spezialfall davon statt ein Parallelsystem.
- Negativ: mehr Schreiblast und ein zweiter Retention-/Berechtigungsbereich neben den [Payloads](../glossary/payload.md).
- Nebeneffekt: Das Audit wird erstmals auch für Nicht-KI-Betrieb wertvoll — Compliance-Argument ohne Zusatzaufwand.
