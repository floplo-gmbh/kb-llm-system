---
id: decision:D-068-kontextbudget-konservativer-endpoint
type: decision
title: Das Kontextbudget rechnet gegen den konservativsten zulässigen Endpoint
description: Das Kontextbudget rechnet gegen den konservativsten zulässigen Endpoint
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: blueprint:kap-08
- predicate: depends_on
  target: decision:D-064-routing-policy-pro-einsatzzweck
- predicate: depends_on
  target: decision:D-062-served-endpoint-am-call
- predicate: taught_in
  target: guide:modul-w2
status: stable
generated: { by: claude/opus-5, at: 2026-08-24 00:00:00+00:00 }
---

# D-068 — Das Kontextbudget rechnet gegen den konservativsten zulässigen Endpoint

## Kontext

Kap. 8 definiert das Budget der Prozessor-Pipeline als `contextLength − Output-Reserve`, geliefert von der Runtime aus dem Modellkatalog. Diese Formel stammt aus der Zeit vor der [Endpoint](../glossary/endpoint.md)-Ebene.

Seit [D-062](./D-062-served-endpoint-am-call.md) bis [D-064](./D-064-routing-policy-pro-einsatzzweck.md) gilt: `contextLength` ist eine Capability, Capabilities werden **Endpoint-Override → Modell-Wert → Provider-Default** aufgelöst, und bei `routingMode: none` oder `sticky` steht der bedienende Endpoint erst *nach* dem [Call](../glossary/call.md) fest. Die Pipeline rechnet also gegen einen Wert, der nicht der des bedienenden Endpoints sein muss. Bei einem Aggregator mit heterogenen Endpoints desselben Modells ist die Abweichung real — 128k beim einen, 32k beim anderen ist eine übliche Spreizung.

Die Folge ist kein Näherungsfehler, sondern ein Ausfall: Der `TokenLimiter` hält ein Budget ein, das der Endpoint nicht hat, und der Call scheitert oder wird stillschweigend beschnitten.

Kap. 8 hat bis heute keine einzige Relation zu Kap. 4. Die Endpoint-Arbeitspakete haben Kap. 4, 5, 7 und 16 angefasst — dieser Knoten ist durchgerutscht.

## Alternativen

1. **Modellwert nehmen** (heutiger Zustand, implizit). Einfach, und in genau dem Moment falsch, in dem ein kleinerer Endpoint bedient.
2. **Nach dem Call korrigieren.** Der `servedEndpoint` ist bekannt — aber der Fehler ist dann schon passiert. Beobachtung ist keine Vermeidung.
3. **Konservativ rechnen:** das Minimum über die zum Zeitpunkt der Assembly zulässige Endpoint-Menge.
4. **Immer pinnen.** Löst das Problem, kostet die Ausfallumleitung des Anbieters — eine Nebenwirkung, die D-064 ausdrücklich als teuer ausweist.

## Entscheidung

Variante 3.

1. **Das Budget rechnet gegen die kleinste `contextLength` der zulässigen Endpoints.** Zulässig heißt: bei `routingMode: hard` die Pin-Liste, bei `sticky` und `none` die im Katalog geführten aktiven Endpoints des Modells. Bei Direktanbindung ist die Endpoint-Tabelle leer und es bleibt beim Modellwert — der Regelfall ändert sich nicht.
2. **Unbekannt ist nicht unbegrenzt.** Ein Endpoint ohne eigene `contextLength` erbt den Modellwert über die bestehende Auflösungskette. Er wird nie als „beliebig groß" behandelt — dieselbe Linie wie „unbekannt ist `null`, nicht geraten" in [D-062](./D-062-served-endpoint-am-call.md).
3. **Die Output-Reserve bleibt Host-Sache** (Kap. 16 #53), ebenso die Kompaktierungsschwelle. Der Plan sagt, dass es eine Reserve und eine Schwelle gibt, nicht wie groß sie sind.
4. **Die Beobachtung schließt den Kreis.** Weicht die `contextLength` des tatsächlich bedienenden Endpoints vom Rechenwert ab, ist das ein **Katalogpflege-Befund** (Kap. 16 #48), kein Laufzeitfehler. Der Katalog war falsch, nicht der Call.

## Konsequenzen

- Positiv: Kein Overflow durch einen Endpoint, den niemand angefordert hat. Der teuerste Fehler dieser Klasse — ein langer Chat, der plötzlich nicht mehr antwortet — ist ausgeschlossen.
- Positiv: Der Host hat einen Hebel ohne neues Feld. Wer ein präzises statt eines konservativen Budgets will, pinnt (`routingMode: hard`) und bekommt es — mit der in D-064 ausgeschriebenen Nebenwirkung.
- Negativ: Bei heterogener Endpoint-Menge kompaktiert das System früher als nötig. Das ist der Preis dafür, dass es nie zu spät kompaktiert.
- Negativ: Die Katalogpflege wird wichtiger — ein fehlender Endpoint-Eintrag verschiebt jetzt auch das Budget, nicht nur den Preis. Das verstärkt Checkliste #48.
- Grenze: Ändert ein Anbieter die `contextLength` eines Endpoints still, merkt das System es erst über den Befund aus Punkt 4. Wie bei der [Quantization](../glossary/quantization.md) ist die Katalogpflege die einzige Verteidigung.
