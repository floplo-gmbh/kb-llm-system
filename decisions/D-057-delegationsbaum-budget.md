---
id: decision:D-057-delegationsbaum-budget
type: decision
title: Der Delegationsbaum ist die Budget- und Limit-Einheit
description: Der Delegationsbaum ist die Budget- und Limit-Einheit
maturity: final
tags: [entscheidung]
relations:
- predicate: defines
  target: term:delegation-tree
- predicate: constrains
  target: concept:sub-agent-delegation
- predicate: depends_on
  target: decision:D-007-limits-als-failed
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-057 — Der Delegationsbaum ist die Budget- und Limit-Einheit

## Kontext

`maxSteps`, Token- und Kostenbudget hängen an der [Agent-Definition](../glossary/agent-definition.md)
und wirken pro [Run](../glossary/run.md). Mit Delegation ist ein Run aber kein abgeschlossener
Vorgang mehr: Ein Orchestrator mit zehn Delegationen, deren Delegates ihrerseits zehnmal
delegieren, verletzt **kein einziges** Limit und verbraucht das Hundertfache des Beabsichtigten.

Das ist kein Grenzfall, sondern die erwartbare Nutzung. Und es ist derselbe Defekt wie an anderen
Stellen des Plans: *Was* begrenzt wird, ist spezifiziert — *worüber summiert wird*, nicht.

## Alternativen

1. **Pro-Run-Limits belassen, Disziplin beim Autor** — verlagert eine Systemeigenschaft in die
   Sorgfalt einzelner Definitionen; die Kosten werden erst auf der Rechnung sichtbar.
2. **Tiefe deckeln und darauf vertrauen, dass das reicht** — eine Tiefenkappe begrenzt die
   Rekursion, aber nicht den Verbrauch: Fan-out auf einer einzigen Ebene genügt.
3. **Der Baum trägt ein Budget**, das die Wurzel eröffnet und alle Kind-Runs sich teilen.

## Entscheidung

Variante 3. Verbindlich:

1. **Ein Baum, ein Budget.** Die Limits eines Kind-Runs sind ein **Schnitt** mit dem verbleibenden
   Budget des Wurzel-Runs, nie additiv. Ein Delegate kann sein Budget verkleinern, nie vergrößern —
   dieselbe Monotonie wie beim Tool-Umfang ([D-052](./D-052-allowed-tools-verengt-nur.md)) und
   demselben Grund: Was nach unten aufweiten kann, ist keine Grenze.
2. **Erschöpfung ist ein Fehlschlag, kein Sonderstatus.** Der Run, der das Baum-Budget reißt,
   endet mit `FAILED(code=limit_reached)` ([D-007](./D-007-limits-als-failed.md)); der Eltern-Run
   erhält das als `FAILED`-ToolResult und kann selbst entscheiden, ob er abbricht oder abschließt.
   Kein neuer Statuscode.
3. **Was gezählt wird, ist benannt.** Mindestens [Steps](../glossary/step.md), Token und Kosten sind baumweit
   aggregierbar. Die Aggregation ist eine Abfrage über `parentRunId`, keine zweite Buchführung —
   die Werte liegen bereits pro Run vor (Kap. 5).
4. **Zeit zählt anders.** Ein Baum-Zeitbudget misst **aktive Arbeitszeit**, nicht Wandzeit;
   suspendierte Runs zählen nicht ([D-061](./D-061-suspend-propagation.md)).
5. **Die Höhe des Budgets ist Host-Sache** (Kap. 16). Der Plan legt die Einheit fest, nicht die Zahl.

## Konsequenzen

- Positiv: Kostenkontrolle wird von einer Autorendisziplin zu einer Systemeigenschaft.
  Ein Orchestrator kann kein Budget eröffnen, das er nicht selbst hat.
- Positiv: Die Kostenzuordnung, die `parentRunId` ohnehin ermöglicht, bekommt einen normativen
  Verwendungszweck statt nur einen Reporting-Zweck.
- Negativ: Das verbleibende Budget muss beim Start jedes Kind-Runs gelesen und beim Abschluss
  zurückgeschrieben werden — bei parallelen Kind-Runs unter einem Lock. Das ist derselbe
  Run-Lock, den Concurrency und Reaper ohnehin brauchen (Kap. 7).
- Negativ: Ein knapp bemessenes Baum-Budget lässt Delegationen scheitern, die einzeln
  gepasst hätten. Das ist der beabsichtigte Effekt und muss im Fehlertext erkennbar sein
  (`limit_reached` mit Angabe, dass das **Baum**-Budget griff).
- Grenze: Nebenläufigkeit regelt diese Entscheidung nicht — das tun
  [D-055](./D-055-concurrency-kappe-pro-modell.md) (pro Modell) und
  [D-058](./D-058-delegationstiefe.md) (Fan-out und Tiefe).
