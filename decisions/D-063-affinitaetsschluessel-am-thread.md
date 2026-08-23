---
id: decision:D-063-affinitaetsschluessel-am-thread
type: decision
title: Cache-Affinität — thread-stabiler Schlüssel, vom Adapter übersetzt
description: Cache-Affinität — thread-stabiler Schlüssel, vom Adapter übersetzt
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:prompt-assembly-pipeline
- predicate: depends_on
  target: decision:D-044-cache-grenze
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-063 — Cache-Affinität: thread-stabiler Schlüssel, vom Adapter übersetzt

## Kontext

[D-044](./D-044-cache-grenze.md) sichert die erste Hälfte eines Cache-Treffers: *unser* Präfix
ist stabil. Die zweite Hälfte fehlt: **Dieselbe Maschine** muss das Präfix sehen. Bei Aggregatoren
entscheidet der [Provider](../glossary/provider.md) pro [Call](../glossary/call.md), welcher
[Endpoint](../glossary/endpoint.md) bedient — ohne Affinität hoppt ein [Thread](../glossary/thread.md)
zwischen Endpoints, und jeder Hop ist ein Cache-Miss bei vollem Präfix.
[Prompt Caching](../reference/prompt-caching.md) sagt das für selbst gehostete Setups längst
(„Lastverteilung ohne Affinität macht den Cache wertlos"), zieht daraus aber keine
architektonische Konsequenz. Reines Protokollieren des beobachteten Endpoints
([D-062](./D-062-served-endpoint-am-call.md)) dokumentiert das Problem, es löst es nicht.

## Alternativen

1. **Keine Affinität, nur messen** — dokumentiert das Problem (Endpoint-Hop-Rate), löst es nicht.
2. **Affinität aus dem Nachrichteninhalt ableiten lassen** (Anbieter-Default) — bricht bei
   Kompaktierung und bei Background-Agents ohne stabilen Gesprächsanfang: Die ersten Nachrichten
   ändern sich genau dann, wenn der Kontext am größten und der Cache am wertvollsten ist.
3. **Expliziter, thread-stabiler Schlüssel**, den die Runtime führt und der
   [Adapter](../glossary/adapter.md) in den Mechanismus des Providers übersetzt.

## Entscheidung

Variante 3.

- **Der Schlüssel lebt am Thread**, nicht am [Run](../glossary/run.md) — strukturgleich zum
  [Working Memory](../glossary/working-memory.md). Ein Cron-Agent, dessen Affinität pro Lauf neu
  gewürfelt wird, hat nie einen warmen Cache.
- **Die Runtime führt ihn und reicht ihn an jeden Call durch**; der Adapter übersetzt ihn in den
  Mechanismus des Providers. Kann er das nicht, ist das eine deklarierte Nicht-Fähigkeit des
  Providers, kein stiller Verzicht (→ Kap. 4).
- **Datenschutz-Regel, verbindlich:** Der ausgehende Schlüssel ist eine **abgeleitete, opake
  Ableitung** der Thread-Identität — nicht die interne Thread-ID und nichts, woraus sich Nutzer
  oder Mandant rekonstruieren lässt. Er ist stabil über die Lebensdauer des Threads und wird beim
  Löschen des Threads gegenstandslos.

## Konsequenzen

- Positiv: Ein Cache-Treffer wird vom Zufall zur Erwartung — beide Hälften der Cache-Bedingung
  sind jetzt normiert (Präfix-Stabilität durch D-044, Endpoint-Stabilität hier).
- Positiv: Anbieterneutral — der Plan normiert *dass* es den Schlüssel gibt und *wo* er lebt,
  nicht *wie* er beim einzelnen Anbieter heißt.
- Negativ: Affinität kollidiert mit harten Pins — ein Pin kann die anbieterseitige
  Affinitätslogik abschalten; wer pinnt, verliert unter Umständen den warmen Cache (→ Kap. 4,
  Routing-Policy).
- Negativ: Der Schlüssel ist ein ausgehendes Korrelationsmerkmal — er verlässt das System und
  braucht deshalb die Ableitungsregel statt einer bloßen Konvention.
- Grenze: Affinität bleibt eine Bitte, keine Garantie; ob ein Anbieter sie überhaupt anbietet
  und wie lange sie gilt, steht in [Prompt Caching](../reference/prompt-caching.md) und veraltet
  dort kontrolliert.
