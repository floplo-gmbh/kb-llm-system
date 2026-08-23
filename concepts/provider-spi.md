---
id: concept:provider-spi
type: concept
title: Die Provider-SPI
description: Die sechs Pflichten, die ein Provider-Adapter erfüllen muss — und nichts
  darüber hinaus.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:provider
- predicate: decided_in
  target: decision:D-014-loop-ownership
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-03
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Die Provider-SPI

**Problem:** „Provider-abstrakt" bleibt eine Behauptung, solange nicht definiert ist, was ein neuer Provider-Adapter *genau* implementieren muss. Genau an dieser Stelle hakt es in der Praxis immer.

**Mechanismus — sechs Pflichten, nichts sonst:**

1. **Request-Mapping:** Messages, Content-Parts, Parameter, [Tools](../glossary/tool.md), Schema → Wire-Format.
2. **Sync-Response-Parsing** → LlmResult-Primitive.
3. **Stream-Parsing** → normalisierte Delta-Events (Text, Reasoning, Tool-Call, Usage).
4. **Usage-Extraktion** — auch im Streaming-Fall, pro [Call](../glossary/call.md). Dazu gehört die Extraktion von [Endpoint](../glossary/endpoint.md), [Quantization](../glossary/quantization.md) und Korrelations-ID (`servedEndpoint`, `servedQuantization`, `providerGenerationId`); meldet der Provider nichts, ist das Ergebnis `null`, nicht geraten ([D-062](../decisions/D-062-served-endpoint-am-call.md)).
5. **Fehler-Mapping** auf die vier Klassen der [Fehlertaxonomie](../blueprint/04-llm-invocation.md) (`Transient`/`Permanent`/`ContentFilter`/`SchemaValidation`).
6. **Capability-Deklaration** für den Modellkatalog — bei Aggregatoren **je Endpoint** (`LlmModelEndpoint`): Trifft der Provider die Endpoint-Wahl selbst und bietet keine Einschränkung auf parameterfähige Endpoints an, ist die Capability-Prüfung nur eine Vorprüfung; diese Grenze wird deklariert, nicht kaschiert.

**Garantie:** „Neuen [Provider](../glossary/provider.md) anbinden" ist eine abgeschlossene, testbare Aufgabe. Fremd-SDKs dürfen *unterhalb* dieser Naht helfen (Wire-Protokoll, HTTP) — nie Kontrollfluss oberhalb besitzen ([D-014](../decisions/D-014-loop-ownership.md)).

**Grenzen:** Die SPI abstrahiert Completion-APIs; Spezial-Endpunkte (Embeddings, Audio-Transkription) sind eigene, schmalere Verträge.
