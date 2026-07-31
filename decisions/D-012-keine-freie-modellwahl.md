---
id: decision:D-012-keine-freie-modellwahl
type: decision
title: Modell-Heterogenität über Delegation — nie freie Modellwahl des LLM
description: Modell-Heterogenität über Delegation — nie freie Modellwahl des LLM
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:sub-agent-delegation
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-012 — Modell-Heterogenität über Delegation — nie freie Modellwahl des LLM

## Kontext

Wunsch: kleinere Modelle für Teilaufgaben. Naiv: das LLM wählt pro Schritt selbst ein Modell.

## Alternativen

1. **LLM wählt frei** — ein [Agent](../glossary/agent.md), der sich selbst hochstufen kann, sprengt sein eigenes Budget; die Modellwahl ist nicht mehr aus der Definition erklärbar.
2. **Delegation:** Der Orchestrator ruft Sub-Agent-Tools, deren Definitionen kleine Tiers pinnen — das LLM entscheidet, *dass* und *an wen* delegiert wird, nie das rohe Modell.

## Entscheidung

Variante 2, plus konfigurationsgesteuerte Wahl für System-Tasks (Default `fast`) und Tiers als semantische Aliasse.

## Konsequenzen

- Positiv: Kostenkontrolle, erklärbares Audit, Logging-Baum via `parentRunId` gratis.
- Negativ: für jedes gewünschte Modellprofil muss ein Delegate definiert werden — gewollte Reibung.
- V2: Tier-Eskalation als Retry-Strategie, opt-in.
