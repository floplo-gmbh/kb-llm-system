---
id: decision:D-055-concurrency-kappe-pro-modell
type: decision
title: Concurrency-Kappe pro Modell statt globaler Konstante
description: Concurrency-Kappe pro Modell statt globaler Konstante
maturity: final
tags: [entscheidung]
relations:
- predicate: depends_on
  target: decision:D-056-parallelitaet-als-default
- predicate: specified_in
  target: blueprint:kap-04
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-03
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: kimi/k3, at: 2026-08-22 00:00:00+00:00 }
---

# D-055 — Concurrency-Kappe pro Modell statt globaler Konstante

## Kontext

[D-056](./D-056-parallelitaet-als-default.md) klärt, *ob* die [Calls](../glossary/call.md) einer Runde nebenläufig starten — Default parallel, serialisiert wird nur bei Schreibkonflikt. Offen bleibt, *wie viele* gleichzeitig durch eine knappe Ressource dürfen. Unbegrenzte Parallelität läuft in [Provider](../glossary/provider.md)-Rate-Limits; lokale Single-Slot-Backends (ein Modell, ein Slot) vertragen überhaupt keine Nebenläufigkeit.

## Alternativen

1. **Globale Konstante in der Runtime** — ignoriert, dass sich Provider stark unterscheiden (Konto, Tarif, Modellklasse).
2. **Feld in `LlmModel.capabilities`** — falsche Ebene: Capabilities beschreiben, was ein Modell *kann*; die Kappe ist Betriebspolitik, kontoabhängig und ohne Modellwechsel änderbar.
3. **Adaptives Herunterregeln bei 429** — reagiert auf das tatsächliche Limit, ist aber als Laufzeitverhalten schwer nachvollziehbar und schwer testbar; vertagt (siehe Konsequenzen).

## Entscheidung

Die Kappe ist deklarierte Betriebspolitik im Katalog, nicht Konstante und nicht Capability.

**Kapazität ist eine eigene Schicht.** Der Scheduler entscheidet, *ob* gleichzeitig gestartet wird (D-056). Wie viele Aufrufe eine knappe Ressource gleichzeitig durchlässt, entscheidet ein **Limiter an der Ressource** — unsichtbar für den Scheduler. Beispiel: Fünfzehn Tool-Calls starten alle; greifen zehn davon auf dasselbe lokale Modell zu, warten neun dort in der Schlange. Der Scheduler weiß davon nichts und muss nichts über das Innere eines [Tools](../glossary/tool.md) wissen. Ein Aufruf, der gar kein Modell benutzt, wird von der Kappe nie berührt.

- **`maxConcurrent` lebt in `LlmProvider.endpointConfig`** als Provider-Default.
- **Optionaler Override je Modell** (`LlmModel.maxConcurrent`) — für Fälle wie „das Flash-Modell verträgt mehr als der Provider-Default".
- **Auflösung:** Modell-Override → Provider-Default → **1**. Der Default ist 1: Ein Modell ohne Deklaration parallelisiert nie.
- **Der Limiter ist nach [ModelRef](../glossary/model-ref.md) `(providerKey, modelId)` gekeyed** — nach dem Modell, das den Call tatsächlich ausführt, nicht nach dem Modell des umgebenden Agent-[Runs](../glossary/run.md). Begründung: Ein Tool darf intern ein anderes Modell aufrufen als die Loop ([Kap. 7](../blueprint/07-agent-runtime.md)). **Bei `routingMode: hard` ist der [Endpoint](../glossary/endpoint.md) vor dem Call bekannt — dann keyt der Limiter auf `(ModelRef, Endpoint)` und ein Endpoint-Override sticht den Modellwert** ([D-064](./D-064-routing-policy-pro-einsatzzweck.md)). In allen anderen Routing-Modi bleibt es beim `ModelRef`-Keying — nicht weil das genauer wäre, sondern weil der Endpoint zum Entscheidungszeitpunkt nicht feststeht.
- **Warten ist kein Serialisieren:** Die Kappe verzögert Aufrufe, sie ordnet sie nicht. Wer wartet, weil die Schlange voll ist, bleibt trotzdem ein nebenläufiger Aufruf — die Reihenfolge der Ergebnisse ans Modell ist davon unberührt (D-056).
- **Kein Sonderfall für lokale Single-Slot-Backends:** Sie deklarieren `maxConcurrent: 1` wie jeder andere Provider — die Runtime braucht keine eigene Behandlung.

## Konsequenzen

- Positiv: Rate-Limit-Konformität ist deklarativ und pro Konto justierbar, ohne Code- oder Modellwechsel; Single-Slot-Backends sind ein Regelfall, keine Ausnahme.
- Positiv: Die beiden Schichten bleiben orthogonal prüfbar — die Geltungsbereichs-Deklaration des Tools ([D-056](./D-056-parallelitaet-als-default.md)) und die Betriebspolitik des Kontos (diese Entscheidung). Keine Schicht muss die andere kennen.
- Negativ: Ein falsch gesetzter Provider-Default gilt für alle Modelle ohne Override — die Katalogpflege (Checkliste #19) bekommt ein betriebsrelevantes Feld mehr.
- **Nicht entschieden — ausdrücklich offen:** Das 429-Verhalten bleibt bei der bestehenden `TransientError`-Retry-Kette ([Kap. 4](../blueprint/04-llm-invocation.md)). Ein **adaptives Absenken der Kappe nach 429 ist bewusst vertagt**: schwer nachvollziehbares Laufzeitverhalten, schwer testbar. Wer es braucht, baut es als eigene Entscheidung mit Beobachtbarkeit.
- **Kein Auto-Discovery** von Provider-Limits — die Kappe wird gepflegt, nicht gemessen.
- Grenze: Die Kappe wirkt pro [ModelRef](../glossary/model-ref.md) auf Modell-Calls. Ein Delegations-Tool-Call ist kein Modell-Call — er belegt einen Worker und einen Run-Lock und wird von dieser Kappe nicht erfasst; das Fan-out von Kind-Runs begrenzt eine eigene Kappe pro Eltern-Run ([D-058](./D-058-delegationstiefe.md)).
- Grenze: Bei Aggregatoren ohne Pin ist die Kappe eine **Näherung** — sie begrenzt pro Modell, während das Kontingent pro [Endpoint](../glossary/endpoint.md) gilt. Das ist eine bewusst getragene Ungenauigkeit, keine übersehene. Wer sie nicht tragen will, pinnt ([D-064](./D-064-routing-policy-pro-einsatzzweck.md)).
