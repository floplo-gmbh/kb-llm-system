---
id: concept:endpoint-affinity
type: concept
title: Cache-Affinität über einen thread-stabilen Schlüssel
description: Ein thread-stabiler, opaker Affinitätsschlüssel verhindert Endpoint-Hopping —
  die Runtime führt ihn, der Adapter übersetzt ihn in den Mechanismus des Providers.
maturity: final
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:prompt-assembly-pipeline
- predicate: decided_in
  target: decision:D-063-affinitaetsschluessel-am-thread
- predicate: specified_in
  target: blueprint:kap-07
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# Cache-Affinität über einen thread-stabilen Schlüssel

**Problem:** [D-044](../decisions/D-044-cache-grenze.md) sichert, dass *unser* Präfix stabil ist.
Es fehlt die zweite Hälfte: dass **dieselbe Maschine** dieses Präfix sieht. Routet der
[Provider](../glossary/provider.md) zwei aufeinanderfolgende [Calls](../glossary/call.md) eines
[Threads](../glossary/thread.md) an verschiedene [Endpoints](../glossary/endpoint.md), ist ein
Cache-Treffer Zufall — bei selbst gehosteten Setups ist der Prefix-Cache an den Prozess gebunden,
bei Aggregatoren an den Upstream. Ohne beide Hälften bleibt die Cache-Grenze wirkungslos.

**Mechanismus:** Die Runtime führt einen **thread-stabilen Affinitätsschlüssel** und gibt ihn bei
jedem Call mit; der [Adapter](../glossary/adapter.md) übersetzt ihn in den Mechanismus des
Providers (Sitzungsschlüssel, Sticky-Routing-Header, Prozess-Affinität — mehrere Mechanismen, ein
Konzept). Der Schlüssel hängt am **Thread**, nicht am [Run](../glossary/run.md) — strukturgleich
zum [Working Memory](../glossary/working-memory.md): Ein Cron-Agent, dessen Affinität pro Lauf neu
gewürfelt wird, hat nie einen warmen Cache. Und er ist **explizit**, nicht aus dem Nachrichteninhalt
abgeleitet: In einer Loop mit Kompaktierung ändern sich irgendwann die ersten Nachrichten — genau
dann, wenn der Kontext am größten und der Cache am wertvollsten ist.

**Garantie:** Zwei aufeinanderfolgende Calls desselben Threads erreichen denselben Endpoint,
solange der Anbieter Affinität anbietet und der Schlüssel gilt.

**Grenzen:** Affinität ist eine **Bitte, keine Garantie** — sie verfällt (Inaktivität) und
entbindet nicht von der Messung (Endpoint-Hop-Rate, → [Prompt Caching](../reference/prompt-caching.md)).
Sie **kollidiert mit harten Pins**: Ein Pin kann die anbieterseitige Affinitätslogik abschalten.
Und der Schlüssel ist ein **ausgehendes Korrelationsmerkmal** — er verlässt das System und ist
deshalb eine abgeleitete, opake Ableitung der Thread-Identität, nie die interne ID
([D-063](../decisions/D-063-affinitaetsschluessel-am-thread.md)).
