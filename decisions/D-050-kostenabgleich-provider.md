---
id: decision:D-050-kostenabgleich-provider
type: decision
title: Berechnete und gemeldete Kosten getrennt führen — die Abweichung ist die Kennzahl
description: Berechnete und gemeldete Kosten getrennt führen — die Abweichung ist die
  Kennzahl
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: defines
  target: term:pricing
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-03
status: stable
generated: { by: claude/opus-5, at: 2026-08-07 00:00:00+00:00 }
---

# D-050 — Berechnete und gemeldete Kosten getrennt führen

## Kontext

Kap. 5 rechnet Kosten aus dem [Pricing](../glossary/pricing.md)-Snapshot der Laufzeit. Das ist eine **Schätzung**, und sie weicht regelmäßig ab: durch Rundung auf Mikro-Währungseinheiten, Sondertarife, Batch- und Residenz-Modifikatoren, Preisänderungen vor der Katalogpflege, Anbieterfelder, die erst nachträglich vollständig sind. Mit den Cache-Klassen aus [D-049](./D-049-cache-klassen-im-call.md) steigt die Zahl der Multiplikatoren weiter — und damit die Zahl der Stellen, an denen der Katalog von der Rechnung abweichen kann.

Wer nur schätzt, optimiert gegen sein eigenes Modell statt gegen die Realität. Der Fehler ist stumm: die Zahlen wirken plausibel, weil sie aus derselben Quelle stammen wie die Erwartung.

## Alternativen

1. **Nur schätzen** — der Status quo. Funktioniert für Größenordnungen, nicht für Optimierung.
2. **Nur gemeldete Werte verwenden** — nicht jeder Anbieter meldet pro Aufruf, manche erst mit Verzögerung. Budget-Limits brauchen aber einen Wert *während* des [Runs](../glossary/run.md) und nicht am Monatsende.
3. **Beides führen; die Abweichung ist selbst eine Kennzahl.**

## Entscheidung

Variante 3.

- **`costEstimated`** — immer gesetzt, sofort, aus dem Preis-Snapshot. Sie trägt Budget-Limits und Quotas ([D-007](./D-007-limits-als-failed.md)), weil eine Durchsetzung nicht auf eine Abrechnung warten kann.
- **`costReported`** — gesetzt, sobald der Anbieter einen Wert für diesen [Call](../glossary/call.md) liefert, auch nachträglich. Bleibt `null`, wo der Anbieter nichts meldet — nicht `0`, gleiche Regel wie in D-049.
- **`costSource`** — woher der gemeldete Wert stammt (Response-Feld, Usage-API, Abrechnungsexport).
- **Der Drift ist eine überwachte Kennzahl.** Überschreitet die Abweichung einen konfigurierten Schwellwert, ist das ein Befund am **Preiskatalog**, nicht am Run: veraltete Preiszeile, fehlende TTL-Klasse, nicht abgebildeter Modifikator.

Aggregate (`LlmUsageDaily`) führen beide Werte. Berichte, die eine Zahl nennen müssen, nennen `costReported`, wo vorhanden, sonst `costEstimated` — und kennzeichnen, welche.

## Konsequenzen

- Positiv: Die Optimierung arbeitet gegen die Rechnung. Der Preiskatalog bekommt einen eingebauten Selbsttest, statt still zu verrotten.
- Negativ: zwei Kostenspalten, ein Nachtragspfad und eine Schwellwert-Entscheidung. Der Nachtragspfad ist der eigentliche Aufwand — er ist optional, solange man die Lücke als Lücke ausweist.
- Grenze: Der Plan schreibt nicht vor, *wie* gemeldete Kosten beschafft werden; das ist anbieter- und vertragsabhängig und gehört in die Umsetzungs-Checkliste.
