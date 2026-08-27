---
id: decision:D-074-delegationskante-am-step
type: decision
title: Die Delegationskante hängt am Step, nicht am Run
description: Die Delegationskante hängt am Step, nicht am Run
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: blueprint:kap-05
- predicate: constrains
  target: concept:sub-agent-delegation
- predicate: depends_on
  target: decision:D-057-delegationsbaum-budget
- predicate: depends_on
  target: decision:D-061-suspend-propagation
- predicate: depends_on
  target: decision:D-009-write-before-execute
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# D-074 — Die Delegationskante hängt am Step, nicht am Run

## Kontext

Der [Delegationsbaum](../glossary/delegation-tree.md) ist bewusst keine Entity, sondern die transitive Hülle über `parentRunId` (Kap. 5, Modell-Entscheidung 5). Diese Kante verbindet Run mit Run.

Ein Eltern-[Run](../glossary/run.md) kann in **einer** Runde mehrfach delegieren: das Modell setzt alle `tool_calls` einer Runde ab, bevor es ein Ergebnis gesehen hat ([D-056](./D-056-parallelitaet-als-default.md)), und die Fan-out-Kappe begrenzt die Zahl gleichzeitiger Kinder, statt sie auf eins zu setzen ([D-058](./D-058-delegationstiefe.md)). Danach hängen mehrere Kind-Runs mit identischem `parentRunId` am selben Eltern-Run, und welcher zu welchem Tool-[Step](../glossary/step.md) gehört, steht nirgends.

Drei bereits normierte Verhaltensweisen setzen diese Zuordnung voraus:

1. **Suspend-Propagation** ([D-061](./D-061-suspend-propagation.md)): „der wartende Tool-Step des Eltern-Runs" geht ebenfalls nach `SUSPENDED`. Bei mehreren Delegations-Steps ist „der" nicht bestimmbar.
2. **Ergebniszustellung**: Ein Delegate liefert ein `FAILED`-ToolResult an den Eltern-Run ([D-069](./D-069-resultschema-verletzung.md), [D-057](./D-057-delegationsbaum-budget.md)). An welchen Tool-Aufruf, folgt aus dem Datenmodell nicht.
3. **[Telemetrie](../glossary/telemetrie.md)** ([D-071](./D-071-telemetrie-standardvokabular.md)): Der Kind-Span hängt unter dem `execute_tool`-Span des Eltern-Runs. Über `parentRunId` allein lässt sich nur Run unter Run hängen.

## Alternativen

1. **`childRunId` an `LlmToolExecution`.** Naheliegend, weil der Tool-Satz die Delegation ausführt. Er wird aber **vor** der Ausführung geschrieben ([D-009](./D-009-write-before-execute.md)) — zu diesem Zeitpunkt existiert der Kind-Run nicht. Das Feld wäre bei jedem Schreibvorgang leer und bräuchte einen zweiten, nachgelagerten Schreibzugriff. Genau den vermeidet Write-before-Execute.
2. **Eigene Delegations-Tabelle `(parentStepId, childRunId)`.** Vollständig und ausdrucksstark. Sie macht den Baum wieder zur Entity und stellt eine zweite Wahrheit neben `parentRunId` — mit der Konsistenzpflicht, die Modell-Entscheidung 5 gerade abgewählt hat.
3. **Zuordnung über Zeitstempel raten.** Bei parallel gestarteten Kindern nicht zuverlässig, und eine Heuristik im Audit-Pfad ist ein Widerspruch in sich.
4. **`parentStepId` am `LlmRun`.**

## Entscheidung

Variante 4.

1. **`LlmRun` erhält `parentStepId?`** — die Referenz auf den Tool-Step des Eltern-Runs, der diesen Run gestartet hat.
2. **Die Richtung ist dieselbe wie bei allen bestehenden Baumfeldern.** `parentRunId`, `rootRunId` und `depth` stehen am Kind und zeigen nach oben. `parentStepId` ist das vierte Feld auf derselben Seite, kein neuer Join in Gegenrichtung.
3. **Der Wert ist beim Anlegen des Kind-Runs bekannt.** Der delegierende Tool-Step läuft, seine `stepId` liegt vor. Kein Nachtrag, kein zweiter Schreibzugriff, kein Konflikt mit Write-before-Execute.
4. **Gesetzt, wann immer ein Runtime-Run über einen Tool-Step delegiert.** Ist `parentStepId` gesetzt, ist `parentRunId` es auch, und der referenzierte Step hat `type = tool` und gehört zu `parentRunId`.
5. **Die Umkehrung gilt ausdrücklich nicht.** `parentRunId` ohne `parentStepId` bleibt zulässig — für Erzeuger, die kein Tool-Step sind. Kap. 6 nennt bereits einen künftigen: „ein Workflow-Step startet einen Run und verwertet dessen strukturiertes Ergebnis". Ein Pflichtfeld hätte diese Tür zugemauert.
6. **Der Baum bleibt abgeleitet.** `parentStepId` ist ein Feld an einer bestehenden Entity. Baumweite Summen werden weiterhin nicht zweitgeführt.

## Konsequenzen

- Positiv: Die Suspend-Propagation ist bestimmbar statt geraten. Der wartende Step ist der, dessen `stepId` am suspendierten Kind steht.
- Positiv: Die im Telemetrie-Referenzknoten normierte Span-Verschachtelung wird umsetzbar. Bis hierher war sie eine Vorschrift ohne Datengrundlage.
- Positiv: Eine Baumansicht im [Run-Inspector](../glossary/run-inspector.md) wird möglich — bisher scheiterte sie nicht am Willen, sondern am fehlenden Bezug. Ob sie gebaut wird, bleibt Host-Sache (Kap. 16 #27).
- Negativ: Ein Feld mehr an der meistgelesenen Entity des Modells. `LlmRun` trägt danach vier Baumfelder, und keines ist selbsterklärend ohne Kap. 5.
- Negativ: Bestandsdaten haben das Feld nicht. Für Runs vor der Migration bleibt es leer, und die Zuordnung ist rückwirkend nicht rekonstruierbar. Auswertungen über den Migrationszeitpunkt hinweg müssen das aushalten.
- Grenze: Ein Kind-Run kann genau einen erzeugenden Step haben. Ein Muster, in dem zwei Steps sich denselben laufenden Kind-Run teilen, ist damit ausgeschlossen. Das ist beabsichtigt — ein solcher Run gehörte in keinen der beiden Zweige eindeutig.
