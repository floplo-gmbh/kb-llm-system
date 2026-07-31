---
id: decision:D-024-kette-im-llm-modul
type: decision
title: Modul-Prefixe — und die gesamte Ausführungskette im Llm-Modul
description: Modul-Prefixe — und die gesamte Ausführungskette im Llm-Modul
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-02
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-024 — Modul-Prefixe — und die gesamte Ausführungskette im Llm-Modul

## Kontext

Entities brauchen Modulgrenzen (kein Fremd-Prefix-Zugriff, deterministisch prüfbar). Wo liegt die Ausführungskette, wenn Steps ein Runtime-Konzept sind?

## Alternativen

1. **[Step](../glossary/step.md) im Agent-Modul (L3)** — dann müsste LlmCall (L1) nach oben auf AgentStep referenzieren: verbotene Abhängigkeitsrichtung.
2. **Gesamte Kette ([Run](../glossary/run.md)/Step/[Call](../glossary/call.md)/ToolExecution/Artefakte/EventLog) im Llm-Modul:** Schema unten, Schreiber oben — die Runtime schreibt Steps, das Schema gehört L1.

## Entscheidung

Variante 2, plus die Konvention: jede Entity trägt ihr Modul-Prefix (Llm*, [Agent](../glossary/agent.md)*, [Attachment](../glossary/attachment.md)*, Chat*), Tabellen snake_case.

## Konsequenzen

- Positiv: keine modulübergreifenden FKs in der heißen Kette; Grenzen per Deptrac/Lint prüfbar.
- Negativ: das Llm-Modul trägt Runtime-nahe Entities — bewusster Kompromiss zugunsten der Abhängigkeitsrichtung.
