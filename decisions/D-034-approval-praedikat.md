---
id: decision:D-034-approval-praedikat
type: decision
title: Approval als Prädikat statt Boolean — und fail closed
description: Approval als Prädikat statt Boolean — und fail closed
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:suspend-resume
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:schritt-09
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-034 — Approval als Prädikat statt Boolean — und fail closed

## Kontext

`requiresApproval` ist ein starres Flag: entweder immer fragen oder nie. In der Praxis hängt die Konsequenz einer Operation von ihren Argumenten ab — eine interne Mail ist harmlos, eine an einen Kunden nicht; eine Buchung über 5 € ist harmlos, eine über 5.000 € nicht.

## Alternativen

1. **Boolean beibehalten** — führt dazu, dass Teams die Freigabe ganz abschalten, weil sie zu oft nervt.
2. **Prüfung ins [Tool](../glossary/tool.md) verlagern** — widerspricht [D-017](./D-017-approval-in-runtime.md) (Policy gehört in die Runtime, nicht in die Fähigkeit).
3. **Prädikat:** `requiresApproval: true | (args, ctx) => bool` — die Runtime wertet es *vor* der Ausführung aus.

## Entscheidung

Variante 3, mit einer harten Zusatzregel: **fail closed** — wirft oder scheitert die Auswertung, gilt Freigabe als erforderlich.

## Konsequenzen

- Positiv: Freigaben bleiben selten und dadurch ernst genommen; Risiko-Schwellen sind ausdrückbar, ohne die Tool-Menge zu verdoppeln.
- Negativ: Das Prädikat ist Sicherheitscode und gehört getestet; ein stiller Fehler darin wäre eine übersprungene Freigabe — genau deshalb fail closed.
- Bleibt gültig: Approval ist ein Runtime-Feature, das Tool weiß davon nichts.
