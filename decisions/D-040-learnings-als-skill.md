---
id: decision:D-040-learnings-als-skill
type: decision
title: Learnings-Erfassung als Skill statt automatischer Extraktion
description: Learnings-Erfassung als Skill statt automatischer Extraktion
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:working-memory-pattern
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:modul-w11
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-040 — Learnings-Erfassung als Skill statt automatischer Extraktion

## Kontext

[D-018](./D-018-injektion-beim-lesen.md) hat automatische Memory-Extraktion abgelehnt: Schreiben ohne Audit-Spur ist unkontrolliert. In der Praxis schreiben Agenten deshalb *zu selten* — Korrekturen des Nutzers („nicht X, sondern Y") gehen verloren.

## Alternativen

1. **Bei rein manueller Auslösung bleiben** — der Nutzer müsste jedes Mal „merk dir das" sagen; Korrekturen im Gesprächsfluss gehen verloren.
2. **Automatische Extraktion nachrüsten** — kehrt D-018 um und bringt unauditierte Schreibvorgänge zurück.
3. **Ein [Skill](../glossary/skill.md), der das *Wann* regelt:** eine Anleitung, welche Situationen (Korrektur, Präferenz, Begriffsklärung) eine Memory-Änderung rechtfertigen — geschrieben wird weiterhin ausschließlich über das auditierte [Tool](../glossary/tool.md).

## Entscheidung

Variante 3. Das *Ob und Wann* wird zur Anweisung, das *Wie* bleibt der auditierte Tool-Aufruf.

## Konsequenzen

- Positiv: deutlich bessere Erfassung ohne jede Aufweichung von D-018; jede Änderung bleibt ein sichtbarer Schritt.
- Negativ: hängt an der Skill-Qualität — gehört damit in die Eval-Suite ([D-038](./D-038-eval-gate-in-ci.md)).
- Ergänzend: Trennung von geteilten Lernpunkten (Team) und persönlichem Memory (Nutzer) über die Scope-Kaskade ([D-033](./D-033-resource-scope-kaskade.md)).
