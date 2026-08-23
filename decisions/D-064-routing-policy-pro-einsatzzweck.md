---
id: decision:D-064-routing-policy-pro-einsatzzweck
type: decision
title: Routing-Policy pro Einsatzzweck — minimaler Vertrag, Rest Passthrough
description: Routing-Policy pro Einsatzzweck — minimaler Vertrag, Rest Passthrough
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:parameter-modell
- predicate: depends_on
  target: decision:D-062-served-endpoint-am-call
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-03
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-064 — Routing-Policy pro Einsatzzweck: minimaler Vertrag, Rest Passthrough

## Kontext

Bei Aggregatoren wählt der [Provider](../glossary/provider.md) den [Endpoint](../glossary/endpoint.md)
pro [Call](../glossary/call.md) — und wie frei er das darf, ist eine Vorgabe mit direkten Folgen
für Kosten, Cache und Reproduzierbarkeit. Drei Einsatzzwecke wollen drei verschiedene Antworten:
Ein Chat-Turn will **Verfügbarkeit** (Reroute bei Ausfall). Ein Eval-Lauf will **Determinismus**
(derselbe Endpoint, dieselbe [Quantization](../glossary/quantization.md)). Ein langer Agent-Lauf
mit großem Präfix will den **warmen Cache** (Sticky Routing,
[D-063](./D-063-affinitaetsschluessel-am-thread.md)). Eine globale Konstante kann nicht alle drei
bedienen.

Die Interaktion mit der Fehlertaxonomie steht dabei nirgends: Ein harter Pin macht aus einem
Ausfall, der sich heute selbst heilt (Reroute beim Aggregator), einen Fehler, der bis in die
`TransientError`-Retry-Kette durchschlägt und bei erschöpften Versuchen den [Run](../glossary/run.md)
kippt. Und der für V2 geplante Provider-Fallback (Kap. 4) existiert bei Aggregatoren bereits eine
Ebene tiefer — ein Pin schaltet ihn ab.

## Alternativen

1. **Globale Konstante** — ignoriert, dass Chat, Eval und Langläufer verschiedene Antworten brauchen.
2. **Pinning als reine `providerOptions`-Passthrough-Angelegenheit** — opak, nicht abfragbar,
   nicht prüfbar, obwohl es Kosten, Cache und Reproduzierbarkeit bestimmt.
3. **Minimaler normierter Vertrag plus Passthrough für den Rest.**

## Entscheidung

Variante 3. Normiert wird **ausschließlich**:

- `routingMode: none | sticky | hard`
- bei `hard`: eine geordnete Liste erlaubter Endpoint-Slugs (opak)
- optional: eine erlaubte Quantisierungsmenge (opak)

Alles Weitere — Sortierung, Preisdeckel, Latenzschwellen, Datenrichtlinien-Filter — bleibt Stufe 3
des [dreistufigen Parametermodells](../concepts/parameter-modell.md). Der minimale Vertrag steht
auf Stufe 1, **weil er kostenrelevant und auditierbar sein muss**, nicht weil er häufig ist.

Verbindlich:

1. **Die Policy hängt am Einsatzzweck**, nicht am System: Sie ist Feld der
   [Agent-Definition](../glossary/agent-definition.md) (`routingPolicy?`), Default `none`.
2. **Die Nebenwirkung ist ausgeschrieben:** `hard` deaktiviert die anbieterseitige
   Ausfallumleitung und typischerweise auch die anbieterseitige Cache-Affinität. Wer hart pinnt,
   übernimmt die Verfügbarkeit selbst.
3. **Ein Pin ohne verfügbaren Endpoint ist kein `TransientError`** — die Wiederholung kann das
   Ergebnis nicht ändern. Klassifikation: `PermanentError`; die Retry-Kette wird nicht durchlaufen.
4. **Angefordert und beobachtet getrennt:** Der Call trägt die angeforderte Policy (`routingMode`)
   und den beobachteten Endpoint (`servedEndpoint`); ein verletzter harter Pin ist ein Befund,
   kein Normalfall ([D-062](./D-062-served-endpoint-am-call.md)).

## Konsequenzen

- Positiv: Pinning wird eine bewusste, pro Einsatzzweck getroffene Entscheidung — abfragbar,
  prüfbar, im Audit sichtbar.
- Positiv: Die V2-Eskalation über Tiers bleibt davon bewusst getrennt — sie ersetzt den Provider,
  nicht den Endpoint.
- Negativ: Wer `hard` pinnt, baut sich einen Ausfallmodus, den der Aggregator kostenlos
  weggefangen hätte — diese Entscheidung macht daraus eine dokumentierte Wahl statt eines Unfalls.
- Grenze: Eine eigene Router-Logik oberhalb des Providers (automatische Endpoint-Auswahl durch
  das System) wird **nicht** eingeführt — sie kollidierte mit
  [D-012](./D-012-keine-freie-modellwahl.md) und dem V2-Provider-Fallback.
