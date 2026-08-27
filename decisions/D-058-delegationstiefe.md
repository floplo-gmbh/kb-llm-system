---
id: decision:D-058-delegationstiefe
type: decision
title: Delegationstiefe — Default 1, und am Limit wird das Tool entzogen
description: Delegationstiefe — Default 1, und am Limit wird das Tool entzogen
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:sub-agent-delegation
- predicate: depends_on
  target: decision:D-057-delegationsbaum-budget
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-058 — Delegationstiefe: Default 1, und am Limit wird das Tool entzogen

## Kontext

Ein Baum-Budget ([D-057](./D-057-delegationsbaum-budget.md)) beendet eine Endlosrekursion,
aber erst nachdem sie das gesamte Budget verbrannt hat. `agent_a` → `agent_b` → `agent_a`
ist mit den heutigen Regeln zulässig. Zusätzlich ist offen, **wie viele** Kind-Runs ein
Eltern-Run gleichzeitig eröffnen darf; die Concurrency-Kappe aus
[D-055](./D-055-concurrency-kappe-pro-modell.md) greift hier nicht, weil sie pro
[ModelRef](../glossary/model-ref.md) gekeyed ist — ein Delegations-Tool-Call ist kein Modell-Call,
er belegt einen Worker und einen Run-Lock.

## Alternativen

1. **Keine Tiefenkappe, nur Budget** — die Rekursion terminiert, aber teuer und mit Müll als Ergebnis.
2. **Zyklen erkennen statt Tiefe deckeln** — erkennt `a → b → a`, nicht aber `a → b → c → d → …`;
   und der Zyklus über *Definitionen* ist nicht derselbe wie der über *Aufgaben*.
3. **Tiefe deckeln, Default konservativ, Fan-out separat begrenzen.**

## Entscheidung

Variante 3.

1. **Default ist Tiefe 1: ein Delegate delegiert nicht weiter.** Weiterdelegation ist opt-in an der
   [Agent-Definition](../glossary/agent-definition.md). Das ist derselbe Fail-safe-Reflex wie
   „ein Modell ohne Deklaration parallelisiert nie" ([D-055](./D-055-concurrency-kappe-pro-modell.md))
   und Concurrency-Default `skip` ([D-021](./D-021-skip-concurrency-default.md)).
2. **Am Tiefenlimit wird das Delegations-[Tool](../glossary/tool.md) aus der aufgelösten Allowlist
   entfernt — es wirft keinen Fehler.** Ein fehlendes Tool erzeugt eine Zusammenfassung; ein Fehler
   erzeugt Retries. Das ist keine neue Mechanik, sondern die bestehende dynamische Auflösung pro
   Turn ([D-032](./D-032-ein-chat-dynamische-aufloesung.md)): Sichtbarkeit wird aufgelöst,
   nicht erzwungen.
3. **Fan-out ist eine eigene Kappe**, gekeyed pro Eltern-Run: maximale Zahl gleichzeitig laufender
   direkter Kind-Runs. Sie ist unabhängig von der Modell-Kappe und wirkt zusätzlich zu ihr.
   Konsumiert wird sie wie jene von einem **Limiter an der Ressource** — hier dem Eltern-Run —,
   nicht vom Scheduler der Loop: Die Loop startet weiterhin alle Tool-Calls einer Runde
   gleichzeitig und serialisiert nur bei Schreibkonflikt im Geltungsbereich
   ([D-056](./D-056-parallelitaet-als-default.md)); mehrere Delegations-Calls einer Runde
   werden am Limiter eingereiht, nicht in der Loop sortiert
   ([D-055](./D-055-concurrency-kappe-pro-modell.md)).
4. **Die Zahlen sind Host-Sache** (Kap. 16); der Plan legt die Mechanik fest und für die Tiefe einen Default. **Für den Fan-out gibt es bewusst keinen** — ohne Deklaration ist er nur durch die Zahl der `tool_calls` einer Runde und das Baum-Budget begrenzt. Die Asymmetrie ist beabsichtigt: Tiefe wächst in der Art, Fan-out im Grad.

## Konsequenzen

- Positiv: Rekursion ist strukturell ausgeschlossen, nicht nur teuer. Der konservative Default
  bedeutet, dass ein unbedacht gebauter Delegate keinen Baum aufspannen kann.
- Positiv: Der Tool-Entzug kostet keine Turns und braucht keinen Sonderpfad in der Loop.
- Negativ: Dieselbe Definition hat auf verschiedenen Tiefen verschiedene Tool-Listen und damit
  verschiedene [System-Prompt](../glossary/system-prompt.md)-Präfixe. Für den Cache ist das
  unkritisch (jeder Kind-Run hat ohnehin ein eigenes Präfix), für die Erklärbarkeit nicht:
  Der [Run-Inspector](../glossary/run-inspector.md) muss die **aufgelöste** Tiefe anzeigen,
  sonst wirkt ein fehlendes Tool wie ein Konfigurationsfehler.
- Negativ: Ein Autor, der bewusst dreistufig baut, muss das an zwei Stellen erlauben.
  Gewollte Reibung, dieselbe wie bei „ein Delegate pro Profil"
  ([D-012](./D-012-keine-freie-modellwahl.md)).
- Grenze: Zyklenerkennung wird **nicht** eingeführt. Die Tiefenkappe deckt den praktischen Fall ab;
  eine Erkennung über Definitions-Identität würde legitime Muster (ein Reviewer, der einen
  Reviewer beauftragt) fälschlich blockieren.
