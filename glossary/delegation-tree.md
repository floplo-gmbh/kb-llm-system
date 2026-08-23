---
id: term:delegation-tree
type: term
title: Delegation Tree
term_de: Delegationsbaum
description: Die transitive Hülle eines Wurzel-Runs und aller über parentRunId daran hängenden
  Kind-Runs — die Einheit, über die Budgets, Kosten und Limits summiert werden.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# Delegation Tree

Die **transitive Hülle eines Wurzel-[Runs](./run.md)** und aller über `parentRunId` daran
hängenden Kind-Runs. Der Baum ist keine Entity — er ist eine Abfrage über `parentRunId` —
aber er ist die **Einheit, über die summiert wird**: Budgets, Kosten, Token und Limits gelten
für den Baum, nicht für den einzelnen Run ([D-057](../decisions/D-057-delegationsbaum-budget.md)).

Der Wurzel-Run ist der einzige ohne `parentRunId`. Die **Tiefe** eines Runs ist seine Distanz
zur Wurzel; sie ist gedeckelt ([D-058](../decisions/D-058-delegationstiefe.md)).
Ein Baum hat keine Querkanten: Kind-Runs berichten nach oben und kommunizieren nicht
untereinander — das ist die Eigenschaft, aus der Kostenzuordnung und Logging-Baum überhaupt
erst folgen.
