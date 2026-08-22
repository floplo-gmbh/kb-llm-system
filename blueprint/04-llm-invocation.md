---
id: blueprint:kap-04
type: blueprint
title: 'Schicht 1: LLM-Invocation'
description: 'Die eine fundamentale Funktion des Systems: Input an ein LLM, Output
  zurück — modell- und provider-abstrakt, synchron oder gestreamt, mit optionalem
  JSON-Schema.'
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:parameter-modell
- predicate: uses
  target: concept:provider-spi
- predicate: uses
  target: concept:json-schema-strategiekette
- predicate: decided_in
  target: decision:D-001-audit-im-vertrag
- predicate: decided_in
  target: decision:D-003-thinking-normalisiert
- predicate: decided_in
  target: decision:D-004-schema-strategiekette
- predicate: decided_in
  target: decision:D-014-loop-ownership
- predicate: decided_in
  target: decision:D-055-concurrency-kappe-pro-modell
- predicate: defines
  target: term:model-ref
- predicate: defines
  target: term:model-tier
- predicate: taught_in
  target: guide:schritt-01
- predicate: taught_in
  target: guide:schritt-03
- predicate: taught_in
  target: guide:schritt-04
- predicate: taught_in
  target: guide:schritt-05
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 4. Schicht 1: LLM-Invocation

### Zweck
Die eine fundamentale Funktion des Systems: Input an ein LLM, Output zurück — modell- und provider-abstrakt, synchron oder gestreamt, mit optionalem JSON-Schema.

### Festgelegt
- **Ein zentraler Einstieg, zwei Methoden:** `complete(LlmRequest): LlmResult` und `stream(LlmRequest): LlmEventStream`. Structured Output ist **keine eigene Methode**, sondern Option `responseSchema` im Request; Ergebnis als validiertes `structured`-Feld im Result.
- **Der Request erzwingt das Audit:** `LlmRequest = { modelRef | tier, messages, auditContext, options }` mit `auditContext` als **Pflichtfeld** — [Topic](../glossary/topic.md) verbindlich, [Subject](../glossary/subject.md), threadId und runId optional ([D-001](../decisions/D-001-audit-im-vertrag.md)). Unauditierte Aufrufe sind technisch unmöglich — Durchsetzung des Prinzips „Auditierbar by default" (Kap. 1), keine Konvention.
- **Ein Result-Typ statt Varianten:** `LlmResult = { finishReason, text?, structured?, toolCalls[], usage, callRefs }` mit `finishReason ∈ {stop, length, tool_calls, content_filter}`. Konsumenten prüfen `finishReason`. **Tool-Calls kommen als Result, nie als Callback** — der Client besitzt keinen Kontrollfluss (→ Kap. 7, Loop-Eigentümerschaft).
- **Dreistufiges Parametermodell:** (1) normalisierter Kern (`temperature`, `topP`, `maxTokens`, `stop`, `seed`, `thinking`), (2) Capability-Flags im Modellkatalog (`tools`, `json_schema`, `thinking`, `vision`, `audio`, `contextLength`), (3) `providerOptions`-Passthrough, vollständig geloggt.
- **Thinking normalisiert:** `thinking: { enabled, budgetTokens? }`, pro [Provider](../glossary/provider.md) gemappt (Anthropic `budget_tokens` direkt; OpenAI `reasoning_effort` per Schwellen-Heuristik; ohne Capability ignoriert). Der **gemappte** Wert wird geloggt; Exotisches via `providerOptions`.
- **Fehlertaxonomie, vier Klassen:** `TransientError` (429, 5xx, Netzwerk, Timeout), `PermanentError` (Auth, ungültiger Request, unbekanntes Modell, fehlende Capability), `ContentFilterError`, `SchemaValidationError`. Der Retry-Wrapper behandelt genau die Klasse `TransientError`. Budget- und Cancel-Abbrüche sind **keine** L1-Fehler (→ Kap. 7).
- **JSON-Schema als Strategie-Kette:** (1) natives `response_format` bei Capability, (2) Tool-Trick (erzwungener Single-Tool-Call, Schema = Parameter), (3) Prompt-Anweisung + Feedback-Retry (max. N, Konfigurationsdetail). **Lokal validiert wird immer** — der Client-Vertrag „schema-konform oder `SchemaValidationError`" hängt nicht vom Provider ab.
- **Multimodal-Vertrag (→ Kap. 9):** MessageBag akzeptiert typisierte Content-Parts (`text`, `image`, `document`, `audio`); L1 mappt ins Provider-Format oder wirft `PermanentError` bei fehlender Capability. Das Routing (nativ vs. Text-Repräsentation) passiert oberhalb von L1 — **L1 prüft, entscheidet nicht**.
- **ModelTier-Auflösung in L1:** Requests akzeptieren `modelRef | tier`; der Modellkatalog löst Tiers (`fast`, `standard`, `reasoning`) zur Laufzeit auf, pro Umgebung/Mandant konfigurierbar. System-Tasks (Kompaktierung, Attachment-Beschreibung, Titel-Generierung) defaulten auf `fast`. `LlmTierMapping` trägt **mehrere ModelRefs mit Priorität** pro Tier — V1 nutzt nur den ersten, aber die Struktur trägt den V2-Fallback.
- **Concurrency-Kappe pro Modell (`maxConcurrent`):** Der [Provider](../glossary/provider.md) deklariert in `endpointConfig` den Default, `LlmModel` optional einen Override; Auflösung: Modell-Override → Provider-Default → **1** — ein Modell ohne Deklaration parallelisiert nie. Der Limiter ist pro [ModelRef](../glossary/model-ref.md) `(providerKey, modelId)` des tatsächlich ausführenden Modells gekeyed, nicht pro umgebendem [Run](../glossary/run.md) — ein [Tool](../glossary/tool.md) darf intern ein anderes Modell aufrufen als die Loop. Die Kappe ist **ein Limiter an der Ressource, kein Scheduler:** Sie entscheidet nicht, *ob* nebenläufig gestartet wird (das tut die Runtime, → Kap. 7), sondern nur, wie viele Aufrufe gleichzeitig durch dieses Modell dürfen — wer wartet, bleibt trotzdem ein nebenläufiger Aufruf. Entschieden in [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md); das 429-Verhalten bleibt unverändert bei der `TransientError`-Retry-Kette oben.
- **Provider-SPI — der Vertrag, den jeder Provider-Adapter erfüllen muss:** (1) Request-Mapping (Messages, Content-Parts, Parameter, [Tools](../glossary/tool.md), Schema → Wire-Format), (2) Sync-Response-Parsing → LlmResult-Primitive, (3) Stream-Parsing → normalisierte Delta-Events, (4) Usage-Extraktion (auch im Streaming-Fall), (5) Fehler-Mapping auf die vier Fehlerklassen, (6) Capability-Deklaration. „Neuen Provider anbinden" = genau diese sechs Pflichten implementieren, nichts sonst. Fremd-SDKs dürfen *unterhalb* dieser Naht helfen (Wire-Protokoll), besitzen aber nie Kontrollfluss oberhalb. *(Detail-Spezifikation der SPI-Schnittstelle: eigener Arbeitsschritt.)*
- L1 emittiert `call.*`-Events (→ Kap. 3).

**V2:** Streaming von Structured Output (partielles JSON). **Provider-Fallback bei Ausfall:** gleicher Tier, nächster ModelRef nach Priorität, erst nach erschöpftem Transient-Retry — bewusst getrennt von der Tier-Eskalation (Kap. 7, ebenfalls V2).

### Decision Log
- **Zwei Methoden statt `invoke(stream: bool)`:** Union-Rückgabetypen sind in PHP wie TypeScript typtechnisch unsauber; Sync vs. Stream sind fundamental verschiedene Verträge.
- **`auditContext` als Pflichtparameter:** Prinzipien, die nur Konvention sind, erodieren; die Signatur ist der Enforcement-Punkt.
- **Ein Result-Typ:** `finishReason`-Dispatch ist zwischen Sprachen portabler als Sealed-/Union-Types.
- **Thinking normalisiert trotz Lossy-Mapping:** Agent-Definitionen müssen modellwechselfest sein; reiner Passthrough würde Provider-Spezifika in jede Definition drücken. Alternative wurde erwogen und verworfen.
- **Immer lokal validieren:** Provider-„strict mode" ist Optimierung, nicht Vertragsgrundlage.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [json-schema-strategiekette](../concepts/json-schema-strategiekette.md) · [parameter-modell](../concepts/parameter-modell.md) · [provider-spi](../concepts/provider-spi.md)

**Entscheidungen (Warum so?):** [D-001](../decisions/D-001-audit-im-vertrag.md) · [D-003](../decisions/D-003-thinking-normalisiert.md) · [D-004](../decisions/D-004-schema-strategiekette.md) · [D-014](../decisions/D-014-loop-ownership.md) · [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)

**Begriffe:** [model-ref](../glossary/model-ref.md) · [model-tier](../glossary/model-tier.md)

**Im Guide:** [schritt-01](../guide/schritt-01-der-eine-call.md) · [schritt-03](../guide/schritt-03-modelle-fehler-geld.md) · [schritt-04](../guide/schritt-04-llm-als-funktion.md) · [schritt-05](../guide/schritt-05-streaming.md)
