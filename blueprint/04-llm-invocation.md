---
id: blueprint:kap-04
type: blueprint
title: 'Schicht 1: LLM-Invocation'
description: 'Die eine fundamentale Funktion des Systems: Input an ein LLM, Output
  zurück — modell- und provider-abstrakt, synchron oder gestreamt, mit optionalem
  JSON-Schema.'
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
- predicate: decided_in
  target: decision:D-062-served-endpoint-am-call
- predicate: decided_in
  target: decision:D-063-affinitaetsschluessel-am-thread
- predicate: decided_in
  target: decision:D-064-routing-policy-pro-einsatzzweck
- predicate: decided_in
  target: decision:D-066-wartezeit-an-limitern
- predicate: decided_in
  target: decision:D-067-retry-kette-beschraenkt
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
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
source: llm-blueprint.md v2.9.0 (konsolidiert)
---

## 4. Schicht 1: LLM-Invocation

### Zweck
Die eine fundamentale Funktion des Systems: Input an ein LLM, Output zurück — modell- und provider-abstrakt, synchron oder gestreamt, mit optionalem JSON-Schema.

### Festgelegt
- **Ein zentraler Einstieg, zwei Methoden:** `complete(LlmRequest): LlmResult` und `stream(LlmRequest): LlmEventStream`. Structured Output ist **keine eigene Methode**, sondern Option `responseSchema` im Request; Ergebnis als validiertes `structured`-Feld im Result.
- **Der Request erzwingt das Audit:** `LlmRequest = { modelRef | tier, messages, auditContext, options }` mit `auditContext` als **Pflichtfeld** — [Topic](../glossary/topic.md) verbindlich, [Subject](../glossary/subject.md), threadId und runId optional ([D-001](../decisions/D-001-audit-im-vertrag.md)). Unauditierte Aufrufe sind technisch unmöglich — Durchsetzung des Prinzips „Auditierbar by default" (Kap. 1), keine Konvention.
- **Ein Result-Typ statt Varianten:** `LlmResult = { finishReason, text?, structured?, toolCalls[], usage, callRefs }` mit `finishReason ∈ {stop, length, tool_calls, content_filter}`. Konsumenten prüfen `finishReason`. **Tool-Calls kommen als Result, nie als Callback** — der Client besitzt keinen Kontrollfluss (→ Kap. 7, Loop-Eigentümerschaft).
- **Dreistufiges Parametermodell:** (1) normalisierter Kern (`temperature`, `topP`, `maxTokens`, `stop`, `seed`, `thinking`), (2) Capability-Flags im Modellkatalog (`tools`, `json_schema`, `thinking`, `vision`, `audio`, `contextLength`) — bei Aggregatoren endpoint-abhängig, aufgelöst nach **Endpoint-Override → Modell-Wert → Provider-Default**, (3) `providerOptions`-Passthrough, vollständig geloggt.
- **Capability-Prüfung bei Aggregatoren:** Prüfgrundlage ist die **aufgelöste** Capability-Menge. Steht der [Endpoint](../glossary/endpoint.md) erst zur Laufzeit fest, ist die Prüfung vor dem [Call](../glossary/call.md) nur eine Vorprüfung — ein [Provider](../glossary/provider.md), der die Endpoint-Wahl selbst trifft, muss entweder anbieten, die Wahl auf parameterfähige Endpoints einzuschränken, oder diese Grenze in seiner Capability-Deklaration ausweisen. Nichts davon wird stillschweigend als „kann alles" behandelt.
- **Cache-Affinität:** Die Runtime gibt einen thread-stabilen Affinitätsschlüssel mit (→ Kap. 7); der [Adapter](../glossary/adapter.md) übersetzt ihn in den Mechanismus des Providers (Sitzungsschlüssel, Sticky-Routing, Prozess-Affinität). Kann ein Provider das nicht, ist das eine **deklarierte Nicht-Fähigkeit**, kein stiller Verzicht ([D-063](../decisions/D-063-affinitaetsschluessel-am-thread.md)).
- **Thinking normalisiert:** `thinking: { enabled, budgetTokens? }`, pro [Provider](../glossary/provider.md) gemappt (Anthropic `budget_tokens` direkt; OpenAI `reasoning_effort` per Schwellen-Heuristik; ohne Capability ignoriert). Der **gemappte** Wert wird geloggt; Exotisches via `providerOptions`.
- **Fehlertaxonomie, vier Klassen:** `TransientError` (429, 5xx, Netzwerk, Timeout), `PermanentError` (Auth, ungültiger Request, unbekanntes Modell, fehlende Capability), `ContentFilterError`, `SchemaValidationError`. Der Retry-Wrapper behandelt genau die Klasse `TransientError`. **Die Kette ist beschränkt:** Ein `TransientError` wird eine endliche, konfigurierte Zahl von Malen wiederholt; jeder Versuch ist ein eigener [Call](../glossary/call.md) mit inkrementiertem `attempt`, ein `Retry-After` des [Providers](../glossary/provider.md) wird respektiert (der Host darf ihn deckeln, nicht unterbieten), und die Backoff-Pause zählt als Wartezeit, nicht als Arbeitszeit ([D-066](../decisions/D-066-wartezeit-an-limitern.md)). Verbrauchte Tokens eines abgebrochenen Versuchs zählen normal gegen das Baum-Budget. **`maxSteps` begrenzt die Zahl der Calls nicht** — die Kettenlänge tut es. Zahlen und Kurve sind Host-Sache (Kap. 16 #51, [D-067](../decisions/D-067-retry-kette-beschraenkt.md)). Budget- und Cancel-Abbrüche sind **keine** L1-Fehler (→ Kap. 7). Ein harter Pin, für den kein [Endpoint](../glossary/endpoint.md) verfügbar ist, ist **kein** `TransientError`, sondern `PermanentError` — die Wiederholung kann das Ergebnis nicht ändern, die Retry-Kette wird nicht durchlaufen ([D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)). Davon zu unterscheiden ist der Pin, der **bedient** wurde, aber vom falschen Endpoint: Das ist **kein** L1-Fehler, sondern ein Audit-Befund — der Call war erfolgreich, nur von woanders. Er erzeugt immer ein Bus-Event (`call.routing_violation`, → Kap. 11); ob der [Run](../glossary/run.md) zusätzlich scheitert, entscheidet `onViolation` an der Policy — bei `fail` bricht der Run über den regulären Abbruchweg ab (analog Budget-Abbruch, → Kap. 7), nicht über die Fehlertaxonomie.
- **Endpoint-Routing-Policy pro Einsatzzweck:** Normiert ist nur der minimale Vertrag — `routingMode: none | sticky | hard`, bei `hard` eine geordnete Liste erlaubter Endpoint-Slugs, optional eine erlaubte Quantisierungsmenge, und `onViolation: report | fail` (Default `report`) für den verletzten Pin; alles Weitere bleibt `providerOptions`-Passthrough. Die Policy hängt an der [Agent-Definition](../glossary/agent-definition.md) (`routingPolicy?`, Default `none`). **Nebenwirkung ausgeschrieben:** `hard` deaktiviert die anbieterseitige Ausfallumleitung und typischerweise die anbieterseitige Cache-Affinität — wer hart pinnt, übernimmt die Verfügbarkeit selbst ([D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)).
- **JSON-Schema als Strategie-Kette:** (1) natives `response_format` bei Capability, (2) Tool-Trick (erzwungener Single-Tool-Call, Schema = Parameter), (3) Prompt-Anweisung + Feedback-Retry (max. N — beschränkt wie jede Kette, Zahl in Kap. 16 #51). **Lokal validiert wird immer** — der Client-Vertrag „schema-konform oder `SchemaValidationError`" hängt nicht vom Provider ab.
- **Multimodal-Vertrag (→ Kap. 9):** MessageBag akzeptiert typisierte Content-Parts (`text`, `image`, `document`, `audio`); L1 mappt ins Provider-Format oder wirft `PermanentError` bei fehlender Capability. Das Routing (nativ vs. Text-Repräsentation) passiert oberhalb von L1 — **L1 prüft, entscheidet nicht**.
- **ModelTier-Auflösung in L1:** Requests akzeptieren `modelRef | tier`; der Modellkatalog löst Tiers (`fast`, `standard`, `reasoning`) zur Laufzeit auf, pro Umgebung/Mandant konfigurierbar. System-Tasks (Kompaktierung, Attachment-Beschreibung, Titel-Generierung) defaulten auf `fast`. `LlmTierMapping` trägt **mehrere ModelRefs mit Priorität** pro Tier — V1 nutzt nur den ersten, aber die Struktur trägt den V2-Fallback.
- **Concurrency-Kappe pro Modell (`maxConcurrent`):** Der [Provider](../glossary/provider.md) deklariert in `endpointConfig` den Default, `LlmModel` optional einen Override; Auflösung: Modell-Override → Provider-Default → **1** — ein Modell ohne Deklaration parallelisiert nie. Der Limiter ist pro [ModelRef](../glossary/model-ref.md) `(providerKey, modelId)` des tatsächlich ausführenden Modells gekeyed, nicht pro umgebendem [Run](../glossary/run.md) — ein [Tool](../glossary/tool.md) darf intern ein anderes Modell aufrufen als die Loop. Die Kappe ist **ein Limiter an der Ressource, kein Scheduler:** Sie entscheidet nicht, *ob* nebenläufig gestartet wird (das tut die Runtime, → Kap. 7), sondern nur, wie viele Aufrufe gleichzeitig durch dieses Modell dürfen — wer wartet, bleibt trotzdem ein nebenläufiger Aufruf. **Und wer wartet, arbeitet nicht:** Die Zeit am Limiter zählt nicht gegen den Timeout, der Heartbeat läuft weiter, und das Einreihen hat eine Frist — reißt sie, ist das ein `TransientError` ([D-066](../decisions/D-066-wartezeit-an-limitern.md), Kap. 16 #52). Entschieden in [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md); das 429-Verhalten bleibt unverändert bei der `TransientError`-Retry-Kette oben. Bei `routingMode: hard` ist der [Endpoint](../glossary/endpoint.md) vor dem Call bekannt — dann keyt der Limiter auf `(ModelRef, Endpoint)` und ein Endpoint-Override sticht den Modellwert. In allen anderen Routing-Modi bleibt es beim Keying nach `ModelRef` — **nicht weil das genauer wäre, sondern weil der Endpoint zum Entscheidungszeitpunkt nicht feststeht** ([D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)).
- **Provider-SPI — der Vertrag, den jeder Provider-Adapter erfüllen muss:** (1) Request-Mapping (Messages, Content-Parts, Parameter, [Tools](../glossary/tool.md), Schema → Wire-Format), (2) Sync-Response-Parsing → LlmResult-Primitive, (3) Stream-Parsing → normalisierte Delta-Events, (4) Usage-Extraktion (auch im Streaming-Fall) — dazu gehört die **[Endpoint](../glossary/endpoint.md)-Extraktion**: Der [Adapter](../glossary/adapter.md) liefert `servedEndpoint`, `servedModelId`, `servedQuantization` und `providerGenerationId` normalisiert; meldet der Provider nichts, ist das Ergebnis `null`, nicht geraten ([D-062](../decisions/D-062-served-endpoint-am-call.md)), (5) Fehler-Mapping auf die vier Fehlerklassen, (6) Capability-Deklaration. „Neuen Provider anbinden" = genau diese sechs Pflichten implementieren, nichts sonst. Fremd-SDKs dürfen *unterhalb* dieser Naht helfen (Wire-Protokoll), besitzen aber nie Kontrollfluss oberhalb. *(Detail-Spezifikation der SPI-Schnittstelle: eigener Arbeitsschritt.)*
- L1 emittiert `call.*`-Events (→ Kap. 3).

**V2:** Streaming von Structured Output (partielles JSON). **Provider-Fallback bei Ausfall:** gleicher Tier, nächster ModelRef nach Priorität, erst nach erschöpftem Transient-Retry — bewusst getrennt von der Tier-Eskalation (Kap. 7, ebenfalls V2). Bei Aggregatoren existiert eine anbieterseitige Ausfallumleitung bereits eine Ebene tiefer; `routingMode: hard` schaltet sie ab, und die V2-Eskalation über Tiers bleibt davon bewusst getrennt — sie ersetzt den [Provider](../glossary/provider.md), nicht den [Endpoint](../glossary/endpoint.md) ([D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)).

### Decision Log
- **Zwei Methoden statt `invoke(stream: bool)`:** Union-Rückgabetypen sind in PHP wie TypeScript typtechnisch unsauber; Sync vs. Stream sind fundamental verschiedene Verträge.
- **`auditContext` als Pflichtparameter:** Prinzipien, die nur Konvention sind, erodieren; die Signatur ist der Enforcement-Punkt.
- **Ein Result-Typ:** `finishReason`-Dispatch ist zwischen Sprachen portabler als Sealed-/Union-Types.
- **Thinking normalisiert trotz Lossy-Mapping:** Agent-Definitionen müssen modellwechselfest sein; reiner Passthrough würde Provider-Spezifika in jede Definition drücken. Alternative wurde erwogen und verworfen.
- **Immer lokal validieren:** Provider-„strict mode" ist Optimierung, nicht Vertragsgrundlage.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [json-schema-strategiekette](../concepts/json-schema-strategiekette.md) · [parameter-modell](../concepts/parameter-modell.md) · [provider-spi](../concepts/provider-spi.md)

**Entscheidungen (Warum so?):** [D-001](../decisions/D-001-audit-im-vertrag.md) · [D-003](../decisions/D-003-thinking-normalisiert.md) · [D-004](../decisions/D-004-schema-strategiekette.md) · [D-014](../decisions/D-014-loop-ownership.md) · [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md) · [D-062](../decisions/D-062-served-endpoint-am-call.md) · [D-063](../decisions/D-063-affinitaetsschluessel-am-thread.md) · [D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md) · [D-066](../decisions/D-066-wartezeit-an-limitern.md) · [D-067](../decisions/D-067-retry-kette-beschraenkt.md)

**Begriffe:** [model-ref](../glossary/model-ref.md) · [model-tier](../glossary/model-tier.md)

**Im Guide:** [schritt-01](../guide/schritt-01-der-eine-call.md) · [schritt-03](../guide/schritt-03-modelle-fehler-geld.md) · [schritt-04](../guide/schritt-04-llm-als-funktion.md) · [schritt-05](../guide/schritt-05-streaming.md)
