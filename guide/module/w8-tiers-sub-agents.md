---
id: guide:modul-w8
type: guide
title: W8 — ModelTiers & Sub-Agents
description: Semantische Modell-Tiers und Delegation an Sub-Agenten mit Kostenbaum.
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-08
- predicate: uses
  target: concept:sub-agent-delegation
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
modul: W8
serie: LLM-System von Grund auf
voraussetzung: Schritt 8 (W8.10 zusätzlich Schritt 9)
---

# Wahlmodul W8 — ModelTiers & Sub-Agents

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Alles läuft auf einem Modell — Kompaktierung und Titel auf dem teuren, komplexe Aufgaben monolithisch statt geteilt. Payoff: semantische Modellwahl (`fast`/`standard`/`reasoning`) und Orchestratoren, die an billige Spezialisten delegieren — mit Kostenbaum im Audit.

## Bauplan

Mechanik: [Sub-Agent-Delegation](../../concepts/sub-agent-delegation.md). Reihenfolge:

1. **`LlmTierMapping`** (Tier → [ModelRefs](../../glossary/model-ref.md) mit Priorität, Scope) + Auflösung in L1; Requests akzeptieren `modelRef | tier`; Audit loggt beides.
2. **System-Tasks auf `fast`** umstellen (Titel, Compactor, Attachment-Beschreibung).
3. **`run_agent`-Tool:** startet einen Kind-Run (`parentRunId`, `rootRunId`, `depth`), wartet auf Abschluss, gibt das Ergebnis als ToolResult zurück; **keine freie Modellwahl** — Delegates pinnen ihre Tiers ([D-012](../../decisions/D-012-keine-freie-modellwahl.md)). Das Tool trägt `returnsUntrustedContent` ([D-060](../../decisions/D-060-delegation-erbt-untrusted.md)).
4. **Stream-Multiplexing:** Kind-Events im Eltern-Stream, `streamChildren` default `lifecycle_only` (mit W7). `run.suspended` eines Kindes kommt auch bei `lifecycle_only` durch.
5. **Baum-Semantik:** Budget an der Wurzel eröffnen, beim Start jedes Kind-Runs schneiden, beim Abschluss zurückschreiben (unter dem Run-Lock). Tiefe prüfen und das Delegations-Tool bei Erreichen **aus der aufgelösten Allowlist entfernen** — kein Fehler ([D-057](../../decisions/D-057-delegationsbaum-budget.md), [D-058](../../decisions/D-058-delegationstiefe.md)).
6. **Suspend-Propagation:** Kind `SUSPENDED` → Eltern-Tool-Step `SUSPENDED(awaiting_child_input)` bis zur Wurzel; Uhr pausiert auf jeder Ebene; die Frist wird **nicht** mitkopiert, sondern über `waitingRunId` gelesen ([D-061](../../decisions/D-061-suspend-propagation.md)).

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W8.1 | Tier-Auflösung in L1; Audit trägt Tier **und** resolvedModelRef | `run:show` eines Tier-Runs | ja |
| W8.2 | System-Tasks laufen auf `fast` (per Konfiguration, nicht hart verdrahtet) | `run:list` + Konfig-Inspektion | ja |
| W8.3 | Kind-Runs tragen `parentRunId`; Kosten sind im Baum aggregierbar | DB-Prüfung nach Orchestrator-Lauf | ja |
| W8.4 | **Negativ:** Es existiert kein [Tool](../../glossary/tool.md)/Parameter, mit dem das LLM ein rohes Modell wählen kann | Registry- und Code-Analyse | ja |
| W8.5 | Sub-Agent-Fehler erreichen den Orchestrator als FAILED-ToolResult (Selbstkorrektur möglich) | Fehler-Test | ja |
| W8.6 | Baum-Budget wirkt: ein Delegate kann kein größeres Budget eröffnen als sein Eltern-Run übrig hat | Testlauf mit knappem Wurzelbudget; Kind endet `FAILED(code=limit_reached)`, Eltern-Run erhält FAILED-ToolResult | ja |
| W8.7 | Tiefen-Default ist 1; ein Delegate ohne ausdrückliche Erlaubnis hat **kein** Delegations-Tool in seiner aufgelösten Allowlist | Payload-Inspektion des Kind-Runs: Tool-Katalog enthält `run_agent` nicht | ja |
| W8.8 | **Negativ:** Am Tiefenlimit wird kein Fehler geworfen — das Tool fehlt schlicht | Payload-Inspektion + Prüfung, dass kein Retry-Zyklus entsteht | ja |
| W8.9 | Ergebnis des Delegations-Tools läuft durch den Daten-Envelope | Payload-Inspektion des Eltern-Runs | ja |
| W8.10 | Kind-Suspend propagiert; Eltern-Run steht auf `SUSPENDED(awaiting_child_input)`, Timeout und Heartbeat laufen nicht weiter | Testlauf mit approval-pflichtigem Tool im Delegate; nach Wartezeit > Timeout ist der Baum noch resumebar | ja |
| W8.11 | **Negativ:** Ein Eltern-[Run](../../glossary/run.md) mit `awaiting_child_input` führt **kein** eigenes `suspendDueAt`; die Frist steht nur am wartenden Run | DB-Prüfung nach propagiertem Suspend: `suspendDueAt` ist auf allen Ebenen außer der Suspend-Quelle leer, `waitingRunId` zeigt auf diese | ja |
| W8.12 | Delegate mit `resultSchema`: ungültiges Ergebnis erreicht den Eltern-Run als `FAILED`-ToolResult, nie als Text | Testlauf mit absichtlich schema-verletzendem Delegate; Payload-Inspektion des Eltern-Runs | ja |
| W8.13 | Jeder über einen Tool-Step erzeugte Kind-Run trägt `parentStepId`; der referenzierte [Step](../../glossary/step.md) hat `type = tool` und gehört zu `parentRunId` | DB-Prüfung nach einem Delegationslauf; deterministisch, gehört in die CI | ja |
| W8.14 | Bei mehrfacher Delegation in einer Runde ist jeder Kind-Run genau einem Tool-Step zugeordnet | Testlauf mit Fan-out ≥ 2; die `parentStepId` der Kinder sind paarweise verschieden | ja (bei Fan-out) |
| W8.15 | **Negativ:** Suspendiert ein Kind-Run bei Fan-out, geht **nur** der über `parentStepId` benannte Step nach `SUSPENDED` — die parallelen Delegations-Steps bleiben `RUNNING` | Testlauf mit Fan-out ≥ 2 und approval-pflichtigem Tool in genau einem Delegate; Step-Status-Inspektion am Eltern-Run | ja (bei Fan-out) |
