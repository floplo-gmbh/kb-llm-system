---
id: decision:D-062-served-endpoint-am-call
type: decision
title: Beobachteter Endpoint am Call — angefordert ist nicht bedient
description: Beobachteter Endpoint am Call — angefordert ist nicht bedient
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: depends_on
  target: decision:D-049-cache-klassen-im-call
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-03
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-062 — Beobachteter Endpoint am Call: angefordert ist nicht bedient

## Kontext

`LlmCall` hält mit `modelRef` fest, **was angefordert wurde**. Bei einem Aggregator
(OpenRouter, strukturgleich Bedrock-/Vertex-Regionen oder Azure-Deployments) sagt das nichts
darüber, **wer tatsächlich bedient hat** — und genau dieser [Endpoint](../glossary/endpoint.md)
entscheidet über Preis, Cache-Treffer, Capabilities, [Quantization](../glossary/quantization.md)
und Datenresidenz. Ohne den beobachteten Endpoint sind Kostenzuordnung, Cache-Analyse, Replay
und der Nachweis der Datenresidenz nicht möglich.

Die [Payloads](../glossary/payload.md) liegen zwar byte-exakt vor, aber die Antwort-Payload ist nicht abfragbar — und
genau diese Auswertbarkeit war das Argument von [D-049](./D-049-cache-klassen-im-call.md) gegen
„Anbieter-Rohfelder durchreichen". Dasselbe gilt eine Ebene tiefer: Die Antwort-Payload
*enthält* den Endpoint oft, aber eine Auswertung per Payload-Parsing ist keine Abfrage.

## Alternativen

1. **Nichts festhalten** — der Status quo. Routing-Fehler, Preis-Drift und Cache-Hopping
   bleiben unsichtbar, und der Nachweis der Datenresidenz ist nicht führbar.
2. **Rohantwort genügt, Auswertung per Payload-Parsing** — nicht abfragbar, nicht
   aggregierbar, und derselbe Defekt wie „Anbieter-Rohfelder durchreichen" in D-049: Jede
   Auswertung wird anbieterspezifisch.
3. **Normalisierte `served*`-Felder am Call** — der Adapter extrahiert, das Datenmodell kennt
   die Anbieterfelder nicht.

## Entscheidung

Variante 3 — dieselbe Arbeitsteilung wie D-049 und die [Provider-SPI](../concepts/provider-spi.md):
Der [Adapter](../glossary/adapter.md) kennt die Anbieterfelder, das Datenmodell kennt sie nicht.

**`LlmCall` erhält:**

| Feld | Bedeutung |
|---|---|
| `servedEndpoint?` | Endpoint-Slug, wie vom [Provider](../glossary/provider.md) gemeldet, opak. `null`, wenn der Provider nichts meldet. |
| `servedModelId?` | Tatsächlich antwortendes Modell, falls es von `modelRef.modelId` abweichen kann (Alias-Auflösung, Router-Modelle, Modell-Fallback). |
| `servedQuantization?` | [Quantization](../glossary/quantization.md) des bedienenden Endpoints, sofern gemeldet. |
| `providerGenerationId?` | Korrelations-ID des Providers — der Schlüssel, mit dem `costReported` nachträglich beschafft wird ([D-050](./D-050-kostenabgleich-provider.md)). |
| `routingMode` | `none` \| `sticky` \| `hard` — welche Routing-Policy für diesen [Call](../glossary/call.md) *angefordert* war (→ Kap. 4). |

**Zwei Invarianten:**

1. **Unbekannt ist `null`, nicht geraten.** Ein Provider, der den Endpoint nicht meldet, darf
   nicht mit dem angeforderten oder dem zuletzt gesehenen Endpoint aufgefüllt werden — sonst
   wird aus einer Wissenslücke stillschweigend eine Falschaussage, und zwar genau in den Daten,
   mit denen die Cache-Analyse arbeitet.
2. **Ein verletzter harter Pin ist ein Befund — und nie stumm.** `routingMode = hard` und
   `servedEndpoint` außerhalb der Pin-Liste → das System erzeugt **immer** ein Bus-Event
   (`call.routing_violation`, → Kap. 11), statt es nur zu verbuchen. Ob der [Run](../glossary/run.md)
   zusätzlich scheitert, entscheidet `onViolation` an der Routing-Policy
   ([D-064](./D-064-routing-policy-pro-einsatzzweck.md)). Deterministisch prüfbar.

## Konsequenzen

- Positiv: Kostenzuordnung, Cache-Analyse und Datenresidenz-Nachweis werden abfragbar — pro
  Endpoint, nicht nur pro Modell.
- Positiv: `providerGenerationId` macht den nachträglichen Kostenabgleich (D-050) auch bei
  Aggregatoren anschließbar.
- Negativ: fünf Felder mehr, plus Extraktionslogik je Adapter — bei Anbietern, die nichts
  melden, bleiben sie leer, und das ist korrekt so.
- Grenze: Diese Entscheidung protokolliert das Routing, sie steuert es nicht. Wie frei der
  Provider den Endpoint wählen darf, ist Sache der Routing-Policy (→ Kap. 4).
- Bewusst hier nicht entschieden: Ob `LlmUsageDaily` eine Endpoint-Dimension bekommt. Dafür
  spricht die korrekte Kostenzuordnung, dagegen die Kardinalität des Aggregats. Das ist eine
  Host-Entscheidung und steht als solche in der Umsetzungs-Checkliste (Kap. 16, #48) — sie wird
  nicht stillschweigend offengelassen.
