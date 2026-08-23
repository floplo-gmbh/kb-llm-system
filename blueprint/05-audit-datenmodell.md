---
id: blueprint:kap-05
type: blueprint
title: 'Schicht 1b: Audit, Logging, Token & Kosten'
description: Vollständige, einsehbare, replay-fähige Aufzeichnung jedes LLM-Vorgangs
  inklusive Token- und Kostenerfassung — plus das logische Datenmodell des Gesamtsystems.
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: defines
  target: term:run-inspector
- predicate: defines
  target: term:caller
- predicate: decided_in
  target: decision:D-030-audit-aufrufer-dimension
- predicate: uses
  target: concept:audit-chain
- predicate: decided_in
  target: decision:D-002-payloads-byte-exakt
- predicate: decided_in
  target: decision:D-022-single-invocation-runs
- predicate: decided_in
  target: decision:D-023-payload-blob-empfehlung
- predicate: decided_in
  target: decision:D-024-kette-im-llm-modul
- predicate: defines
  target: term:payload
- predicate: defines
  target: term:topic
- predicate: defines
  target: term:subject
- predicate: defines
  target: term:pricing
- predicate: taught_in
  target: guide:schritt-02
- predicate: taught_in
  target: guide:schritt-03
- predicate: uses
  target: concept:audit-as-tooling
- predicate: decided_in
  target: decision:D-047-audit-leseschnittstelle-agent
- predicate: decided_in
  target: decision:D-048-abgeleitete-kennzahlen-default
- predicate: decided_in
  target: decision:D-049-cache-klassen-im-call
- predicate: decided_in
  target: decision:D-050-kostenabgleich-provider
- predicate: decided_in
  target: decision:D-055-concurrency-kappe-pro-modell
- predicate: decided_in
  target: decision:D-062-served-endpoint-am-call
- predicate: taught_in
  target: guide:modul-w15
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 5. Schicht 1b: Audit, Logging, Token & Kosten

### Zweck
Vollständige, einsehbare, replay-fähige Aufzeichnung jedes LLM-Vorgangs inklusive Token- und Kostenerfassung — plus das logische Datenmodell des Gesamtsystems.

### Festgelegt

**Die Kette**

- Audit-Kette **[Run](../glossary/run.md) → [Step](../glossary/step.md) → [Call](../glossary/call.md)/ToolExecution**: Run = logischer Vorgang, Step = atomare Loop-Einheit, Call = einzelner Provider-Roundtrip, ToolExecution = Tool-Ausführung.
- **Single-Invocation-Runs ohne Step-Maschinerie:** Die Step-Kette ist Pflicht für Runtime-Runs (Agent-Loop); reine Single-Invocation-Runs (Klassifikatoren, Embeddings, Titel-Generierung) führen `LlmCall` direkt am Run (`stepId` nullable). *„Alles ist ein Run" heißt nicht „alles ist eine Loop."*
- **Jede mutierende Operation wird auditiert — unabhängig davon, wer sie auslöst.** Pflichtfeld ist der [Caller](../glossary/caller.md) (`frontend | tool | http | cli | mcp | a2a | system`) plus Identität; bei Agent-Aufrufen zusätzlich `runId`/`stepId` ([D-030](../decisions/D-030-audit-aufrufer-dimension.md)). Erfasst wird das in `ActionExecution` (Felder siehe Datenmodell); die Agent-Spur (`LlmToolExecution`) ist der Spezialfall auf denselben `actionKey`.
- **Lesezugriffe** werden per Default nicht auditiert (Rauschen), sensible Lesevorgänge (Geheimnisse, Massenexport) per Deklaration doch.
- **Der aktive [Modus](../glossary/mode.md) ist rekonstruierbar:** `LlmRun` trägt `activeModeKey`, bei Wechsel innerhalb eines Runs zusätzlich der jeweilige `LlmStep`. Begründung wie bei der Instructions-Version — ohne die Angabe, *in welcher Funktion* der [Agent](../glossary/agent.md) handelte, ist eine Antwort nicht erklärbar. Der Wechsel selbst ist ein Tool-Step (`switch_mode`) und damit bereits erfasst; kein zweiter Datenpfad.
- **Modi und interne [Skills](../glossary/skill.md) sind keine Audit-Entities**, sondern [Agent-Resources](../glossary/agent-resource.md) (Kap. 8); der Run referenziert nur deren Schlüssel und Version. Modi sind zustandslos ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)) — Aufgabenfortschritt lebt im Verlauf, nicht in einer Modus-Tabelle. Das Speicherformat bleibt Host-Sache (Checkliste #30).

**Payloads**

- Payloads werden **exakt im gesendeten Format** persistiert (Request und Response), Speicherort austauschbar (DB, S3, …).
- **Payload-Speicherung als Anforderung, nicht als Entity-Vorgabe:** Payloads liegen als austauschbare, verschlüsselte Storage-Referenz vor, von `LlmCall`/`LlmToolExecution` entkoppelt. Ein dediziertes Blob-Entity (`LlmPayloadBlob`) ist die **Empfehlung** bei Payload-Sharing/Deduplizierung; Inline-Referenzen (Storage-Key + Verschlüsselungs-Metadaten am Call/Tool-Satz) sind zulässig.
- **Argument-Erfassung mit Redaktion:** Zugangsdaten und deklarierte Geheimfelder werden vor dem Schreiben entfernt.
- **Retention + Encryption-at-rest der Payloads sind Plan-Anforderung** (konfigurierbare Retention, verschlüsselte Payloads); Umsetzung host-spezifisch. **Retention schlägt Nutzeraktion:** Das Löschen eines Chats entfernt die Chat-Sicht, nicht die Audit-Kette (Kap. 12). `servedEndpoint` ist dabei nicht nur ein Kostenfeld, sondern der **Nachweis, wohin die Daten tatsächlich gegangen sind** — die Endpunktwahl ist eine Compliance-Entscheidung (Residenz, Aufbewahrung, Zero-Retention), und das Feld unterliegt der Aufbewahrungsfrist der Audit-Kette, nicht der der Kennzahlen. Wird ein harter Pin verletzt, ist `servedEndpoint` der Beleg dafür, wohin die Daten tatsächlich gegangen sind — das Feld ist damit auch der Ausgangspunkt einer Meldung (`call.routing_violation`, → Kap. 11), nicht nur eine Kostenzeile.

**Token, Kosten, Preise**

- Token-Erfassung **pro Call**, auch bei Tool-Loops und im Streaming-Fall — keine NULL-Lücken bei Multi-Invoke.
- Pricing als **zeitlich versionierter Katalog** (Preis-Snapshot pro Run), Kosten in Mikro-Währungseinheiten.
- **Die Eingabeseite zerfällt in drei Preisklassen** — `uncachedInputTokens`, `cacheReadTokens`, `cacheWriteTokens` — plus `cacheWriteByTtl` und `cacheMode`. Der Preiskatalog führt entsprechende Read-/Write-Preise je TTL-Klasse ([D-049](../decisions/D-049-cache-klassen-im-call.md)).
  - **Invariante:** `inputTokens = uncachedInputTokens + cacheReadTokens + cacheWriteTokens`. Deterministisch prüfbar.
  - **Unbekannt ist `null`, nicht `0`** — ein Anbieter, der keine Write-Tokens meldet, darf nicht als „null Writes" verbucht werden.
  - Die Normalisierung der Anbieterfelder ist [Adapter](../glossary/adapter.md)-Sache; die Mechanik der Anbieter steht in [Prompt Caching](../reference/prompt-caching.md), nicht im Plan.
- **Berechnete und gemeldete Kosten werden getrennt geführt** ([D-050](../decisions/D-050-kostenabgleich-provider.md)): `costEstimated` immer und sofort aus dem Preis-Snapshot — sie trägt Budget-Limits und Quotas, weil eine Durchsetzung nicht auf eine Abrechnung warten kann. `costReported` + `costSource`, sobald der Anbieter liefert, auch nachträglich; sonst `null`. **Die Abweichung ist eine überwachte Kennzahl** und meldet bei Überschreitung den Preiskatalog, nicht den Run (Checkliste #35).
- **Budget-Limits:** L1 liefert die Kostendaten, die Runtime setzt das Limit durch (`FAILED(code=limit_reached)`, → Kap. 7).
- **Quotas oberhalb einzelner Runs als Anforderung:** Beim Run-Start Check gegen `LlmUsageDaily` pro User/Company (Budget pro Run allein verhindert keine 500 Runs knapp unterm Limit). Mechanik host-spezifisch → Kap. 16.

**Klassifikation und Aggregation**

- Klassifikation jedes Runs über **Topic** (warum) und polymorphes **Subject** (wofür).
- **Aggregation:** materialisiert täglich pro `(user, company, topic, model)`; alles Feinere sind Ad-hoc-Queries auf den Runs.

**Die Leseseite — drei Sichten, eine Kette**

- **Reader/Replay ist Pflicht-Feature**, nicht optional — ein Audit ohne Rückweg ist unvollständig. Ein Replay gegen einen anderen [Endpoint](../glossary/endpoint.md) oder eine andere [Quantization](../glossary/quantization.md) ist **kein Replay** — `servedEndpoint` und `servedQuantization` sind Voraussetzung für diese Zusage.
- **Admin-UI-Minimum (als Anforderung, nicht nur Schema):** (1) Run-Liste mit Filtern (Status, Topic, Zeitraum, Kosten), (2) Run-Detail mit Step-Timeline und **Payload-Viewer** („genau wie gesendet"), (3) Usage-Dashboard auf Tagesaggregaten, (4) Warteschlange suspendierter Runs mit Resume/Approve-Aktion.
- **[Run-Inspector](../glossary/run-inspector.md)** als dritte Sicht, aufrufbar an der einzelnen Chat-Nachricht (Kap. 12). Er ist eine **Lese-Sicht ohne zweiten Datenpfad** — was er zeigt, muss aus Run, Steps, Calls und Artefakten rekonstruierbar sein. Umgesetzt über die drei Sichtbarkeitsstufen aus [D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md); die Zuordnung von Rollen zu Stufen ist Host-Entscheidung (Checkliste #27).
- **Reader und Replay haben zwei Konsumenten:** Mensch und Entwickler-KI ([Audit als Werkzeug](../concepts/audit-as-tooling.md), [D-047](../decisions/D-047-audit-leseschnittstelle-agent.md)). Jede Leseoperation liefert auf Anforderung maschinenlesbar; die gerenderte Fassung ist eine Projektion darauf, nicht umgekehrt.
- **Stabile Selektoren sind Pflicht:** `runId`, `threadId`, Topic, `definitionKey` + `instructionsVersion`, Zeitraum, Status.
- **Abgeleitete Kennzahlen sind der Default** ([D-048](../decisions/D-048-abgeleitete-kennzahlen-default.md)): Präfix-Diff bis zur Cache-Grenze, Cache-Kennzahlen, Token/Kosten je Step, Struktur-Fingerprint, Verlaufsform — deterministisch in der Pipeline berechnet.
- **Kanal per Flag, nicht per Extraprogramm:** CLI und MCP sind Expositions-Entscheidungen am Deskriptor; mindestens ein Kanal muss agent-erreichbar sein (Checkliste #34). Dieselbe Frage über zwei Kanäle liefert dieselbe Antwort — sonst existiert ein zweiter Datenpfad.

**Autorisierung**

- **Als Anforderung, nicht als Modell:** Der Plan modelliert kein Berechtigungssystem (Scope ist host-spezifisch), fordert aber drei Invarianten: (1) **[Tools](../glossary/tool.md) scopen den Datenzugriff** über den Tool-Kontext (Session/Mandant/User) — nie das LLM. (2) **Payload-Einsicht ist eine eigene, auditierte Berechtigung** — Payloads enthalten per Definition alles, inklusive personenbezogener Daten. (3) Run-Sichtbarkeit folgt Scopes (own/company/admin). Konkrete Ausgestaltung → Umsetzungs-Checkliste (Kap. 16, #17).
- **Rohpayload bleibt Stufe 3** nach D-041, unabhängig vom Kanal. Ausgelieferte Payload-Inhalte werden als untrusted gekennzeichnet ([Envelope](../concepts/untrusted-content-envelope.md)), weil die Runtime-Regeln D-016/D-018 außerhalb des Systems nicht greifen.
- **Ziel-Referenz optional deklarierbar** (`targetType`/`targetId`), damit Änderungen in der Historie des betroffenen Fachobjekts auftauchen.

**Namenskonvention**

- **Jede Entity trägt ihr Modul-Prefix** (`Llm*`, `Agent*`, `Tool*`, `Attachment*`, `Chat*`; Tabellen snake_case: `llm_run`, `agent_definition`, `chat_message`). Kein Modul greift auf Entities mit fremdem Prefix direkt zu — deterministisch prüfbar (Deptrac/Lint-Regel).

**Prüfbar**

Zwei aufeinanderfolgende Turns ohne Modus- und Memory-Wechsel erzeugen einen byte-identischen Prompt-Präfix bis zur Cache-Grenze ([D-044](../decisions/D-044-cache-grenze.md)). Weil die Payloads byte-exakt vorliegen, ist das ein Diff und keine Schätzung — und gehört damit in die CI, nicht in ein Dashboard.

### Logisches Datenmodell

Speicherneutral (Tabelle, Dokument oder S3-Referenz ist Implementierung), verbindlich in Entities, Schlüsselfeldern und Relationen.

**Block 1 — Katalog (Modul Llm, L1):**

| Entity | Kernfelder |
|---|---|
| `LlmProvider` | key, name, endpointConfig (mit **maxConcurrent** als Provider-Default, [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)) |
| `LlmModel` | providerKey, modelId, capabilities, contextLength, status, **maxConcurrent?** (Modell-Override, [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)) |
| `LlmModelEndpoint` | providerKey, modelId, endpointSlug, capabilities?, quantization?, maxConcurrent?, status — Endpoint-Override, bei Direktanbindung leer |
| `LlmTierMapping` | tier, modelRefs[] mit Priorität, scope (Umgebung/Mandant) |
| `LlmPricing` | modelRef, **endpointSlug?** (`null` = gilt für alle Endpoints dieses Modells, nicht „unbekannt"), validFrom, inputPreis/MTok, outputPreis/MTok, **cacheReadPreis/MTok, cacheWritePreis/MTok je TTL-Klasse** — zeitversioniert |

**Block 2 — Definition (Modul [Agent](../glossary/agent.md), L3):**

| Entity | Kernfelder |
|---|---|
| `AgentDefinition` | key, name, modelRef\|tier, toolAllowlist, uiAllowlist, limits, memoryConfig, contextProcessors, concurrency, **routingPolicy?** ([D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)), resultSchema?, source (code\|file), contentHash, **defaultModeKey**, **modeSwitch** (`model` \| `user` \| `both` \| `fixed`), **maxDelegationDepth?** (Default `1`), **maxChildConcurrency?** ([D-058](../decisions/D-058-delegationstiefe.md)) |
| `AgentInstructionsVersion` | definitionKey, version, content, status (ACTIVE/RETIRED), hash — Seeding-Ziel (Kap. 7/10) |

**Block 3 — Ausführung & Audit (Modul Llm, L1 — Schema in L1, geschrieben von L3, vgl. Kap. 3):**

| Entity | Kernfelder | Relation |
|---|---|---|
| `LlmRun` | id, threadId?, **parentRunId?**, **rootRunId**, **depth**, definitionKey + instructionsVersion, topic, subjectType/-Id, trigger, **idempotencyKey?**, status + statusReason, **suspendedAt?**, **suspendedMsTotal**, **suspendDueAt?**, **heartbeatAt, workerId** (Reaper, Kap. 7), tier + **resolvedModelRef**, Token-/Kostensummen | 1:n Steps bzw. 1:n Calls |
| `LlmStep` | id, runId, **index**, type (llm\|tool), status (RUNNING/COMPLETED/FAILED), startedAt/finishedAt | **das Resume-Rückgrat** (Kap. 7); nur bei Runtime-Runs |
| `LlmCall` | id, runId, **stepId?** (NULL bei Single-Invocation-Runs), **attempt**, modelRef, **servedEndpoint?, servedModelId?, servedQuantization?, providerGenerationId?, routingMode**, requestPayloadRef, responsePayloadRef, inputTokens, outputTokens, **uncachedInputTokens, cacheReadTokens, cacheWriteTokens, cacheWriteByTtl, cacheMode**, **costEstimated, costReported?, costSource?**, finishReason, latency | 1:n pro LLM-Step (Retries sichtbar) |
| `LlmToolExecution` | id, stepId, toolKey, source (internal\|mcp), argsRef, resultRef, **idempotencyKey**, error | 1:1 pro Tool-Step |
| `LlmRunArtifact` | id, runId, type (compaction_summary \| suspend_request \| …), contentRef, ersetzte Step-Range | Resume-Determinismus (Kap. 7/8) |
| `ActionExecution` | id, actionKey, caller, actorId, orgId?, argsRef, resultRef?, error?, runId?, stepId?, targetType?, targetId?, startedAt, finishedAt | die Aufrufer-Spur; `LlmToolExecution` ist der Agent-Spezialfall auf denselben `actionKey` |
| `LlmEventLog` | eventId (Sequenz pro Run), runId, type, ts, payload — **nur Lifecycle-Typen** | Kap. 11 |
| `LlmUsageDaily` | date, user, company, topic, model, tokens, **Cache-Klassen**, costEstimated, **costReported?** | Aggregation |

**Block 4 — Zustand & [Adapter](../glossary/adapter.md) (Module Agent, [Attachment](../glossary/attachment.md), Chat):**

| Entity | Kernfelder | Modul |
|---|---|---|
| `AgentThread` | id, adapterType, scope (user/company) | Agent |
| `AgentWorkingMemory` | definitionKey, scopeType, scopeId, document (JSON), updatedAt | Agent (Kap. 8) |
| `Attachment` / `AttachmentRepresentation` | Original + n Repräsentationen (kind, ref, producedByRunId?) | Attachment (Kap. 9) |
| `Chat` / `ChatMessage` | Chat: threadId; Message: parts, supersededBy?/revision | Chat (Kap. 12) |
| `AgentResourceFeedback` | Meldung an einer Agent-Resource: resourcePath, resourceScope, resourceVersion, category, runId, status — Feldliste in Kap. 14 | Agent (Kap. 14) |

**Verbindliche Modell-Entscheidungen:** (1) `LlmStep` ist das Rückgrat der Runtime-Runs — `LlmCall` und `LlmToolExecution` sind typ-spezifische Detailsätze *unter* einem Step, nicht lose am Run; Single-Invocation-Runs sind die definierte Ausnahme (`stepId` NULL, `runId` direkt). (2) `LlmCall` mit `attempt`-Feld, 1:n am LLM-Step — die [Invocation](../glossary/invocation.md)≠Call-Trennung (Kap. 2) im Datenmodell; Retries sichtbar, Tokens pro Roundtrip, keine NULL-Lücken. (3) Payloads als austauschbare, verschlüsselte Storage-Referenz, entkoppelt von Call/ToolExecution (Blob-Entity empfohlen, Inline-Refs zulässig). (4) Ein Turn (User-Nachricht + Antwort) ist keine Entity — es ist schlicht ein `LlmRun` am [Thread](../glossary/thread.md) (Kap. 2). (5) **Der [Delegationsbaum](../glossary/delegation-tree.md) ist keine Entity.** Er ist die transitive Hülle über `parentRunId` und damit eine Abfrage. Baumweite Summen (Steps, Token, Kosten) werden **abgeleitet**, nicht zweitgeführt — die Werte liegen pro Run bereits vor. Was am Run zusätzlich stehen muss, ist die **Wurzel-Referenz** (`rootRunId`, bei der Wurzel gleich `id`) und die **aufgelöste Tiefe** (`depth`, Wurzel `0`): ohne beides ist die Budgetprüfung beim Start eines Kind-Runs eine rekursive Abfrage statt eines Lesezugriffs ([D-057](../decisions/D-057-delegationsbaum-budget.md), [D-058](../decisions/D-058-delegationstiefe.md)).

(6) **Der beobachtete [Endpoint](../glossary/endpoint.md) gehört an den Call.** `servedEndpoint`, `servedModelId`, `servedQuantization`, `providerGenerationId` und `routingMode` halten fest, wer tatsächlich bedient hat und welche Routing-Policy angefordert war — `modelRef` bleibt die Anforderung. Zwei Invarianten: **Unbekannt ist `null`, nicht geraten** — ein [Provider](../glossary/provider.md), der nichts meldet, wird nicht mit dem angeforderten oder zuletzt gesehenen Endpoint aufgefüllt. **Ein verletzter harter Pin ist ein Befund** — `routingMode = hard` und `servedEndpoint` außerhalb der Pin-Liste wird gemeldet, nicht verbucht ([D-062](../decisions/D-062-served-endpoint-am-call.md)). Ob `LlmUsageDaily` eine Endpoint-Dimension bekommt (Kostenzuordnung vs. Kardinalität), ist bewusst Host-Entscheidung (Checkliste #48), keine stillschweigend offene Stelle.

(7) **Aktive Arbeitszeit ist ableitbar, nicht gespeichert.** Ein Run hält den Beginn der laufenden Wartephase (`suspendedAt`), die kumulierte Wartezeit über alle Phasen (`suspendedMsTotal`) und den Zeitpunkt, ab dem die aktuelle Wartephase überfällig ist (`suspendDueAt`). Der Timeout rechnet gegen `now − startedAt − suspendedMsTotal` ([D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md)). Die konkrete Form ist Host-Sache; die Ableitbarkeit ist es nicht. `suspendDueAt` ist optional und bleibt bei `awaiting_child_input` **leer** — ein propagierter Suspend liest die Frist des wartenden Runs, statt eine eigene zu führen ([D-061](../decisions/D-061-suspend-propagation.md)). Wer „welche Bäume sind überfällig?" beantworten will, fragt also die Runs mit gesetzter Frist ab und steigt von dort über `rootRunId` auf. **Warnung für Auswertungen:** `finishedAt − startedAt` ist ab hier **nicht** die Arbeitszeit eines Runs.

(7) **Preis und Capability sind endpoint-abhängig.** `LlmModelEndpoint` hält je Endpoint die Abweichungen vom Modellkatalog (Capabilities, [Quantization](../glossary/quantization.md), `maxConcurrent`, Status); die Auflösung läuft **Endpoint-Override → Modell-Wert → Provider-Default** — dieselbe Denkfigur wie bei der Concurrency-Kappe ([D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)). **Für `maxConcurrent` gilt die Endpoint-Ebene nur bei `routingMode: hard`** — nur dann steht der Endpoint vor dem Call fest und der Limiter kann auf `(ModelRef, Endpoint)` keyen; in allen anderen Routing-Modi bleibt es beim Keying nach `ModelRef` mit der Kette Modell-Override → Provider-Default → **1** ([D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)). `LlmPricing` bekommt `endpointSlug?` im Schlüssel: `null` heißt ausdrücklich *gilt für alle Endpoints dieses Modells*, nicht *unbekannt*. Bei Direktanbindung bleibt die Tabelle leer.

### Decision Log
- **Eine materialisierte Aggregationsebene:** Runs sind die Quelle der Wahrheit; jede weitere Materialisierung ist Cache mit Invalidierungskosten und wird erst bei nachgewiesenem Bedarf gebaut.
- **Modul-Prefix an jeder Entity:** erzwingt Modulgrenzen auf Schema-Ebene, deterministisch prüfbar; verhindert Vermischung mit anderen Modulen des Host-Systems.
- **Gesamte Ausführungskette im Llm-Modul:** Läge `Step` in L3, müsste `Call` (L1) nach oben referenzieren — verbotene Abhängigkeitsrichtung. Schema unten, Schreiber oben (Kap.-3-Regel, konsequent angewandt).
- **Single-Invocation-Runs als definierte Ausnahme (Feedback Task 111):** Ohne diese Regel diskutiert jede Implementierung neu, ob ein 1-Call-Klassifikator die Step-Maschinerie braucht. Antwort: nein — Step-Kette ist das Rückgrat der *Loop*, nicht des *Audits*; das Audit trägt beides.
- **Blob-Entity abgeschwächt zur Empfehlung (Feedback Task 111):** Die harte Entity-Vorgabe verletzte das eigene Speicherneutralitäts-Prinzip; die Anforderung ist Entkopplung + Verschlüsselung + Austauschbarkeit, nicht ein bestimmtes Schema.
- **Audit folgt der Operation, nicht dem Modell:** Sobald Mensch und Agent dieselbe Operation ausführen, ist ein rein LLM-zentriertes Audit unvollständig — es beantwortet nicht mehr, wer eine Änderung verursacht hat.
- **Kostenwahrheit vor Bequemlichkeit:** Eine Token-Summe war richtig, solange Eingabetokens einen Preis hatten. Mit Prompt Caching hat sie drei — die Summe rechnet dann systematisch falsch, und zwar unsichtbar. Derselbe Gedanke trägt den Kostenabgleich: eine Schätzung, die man nie gegen die Rechnung hält, optimiert gegen sich selbst.
- **Zwei Konsumenten, eine Kette:** Der Reader für Menschen und die Leseschnittstelle für die Entwickler-KI unterscheiden sich in Format, Adressierung und Verdichtung — nicht in den Daten. Ein eigener Analyse-Datenpfad wäre derselbe Fehler, den D-041 für den Inspector schon ausgeschlossen hat.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [audit-as-tooling](../concepts/audit-as-tooling.md) · [audit-chain](../concepts/audit-chain.md)

**Entscheidungen (Warum so?):** [D-002](../decisions/D-002-payloads-byte-exakt.md) · [D-022](../decisions/D-022-single-invocation-runs.md) · [D-023](../decisions/D-023-payload-blob-empfehlung.md) · [D-024](../decisions/D-024-kette-im-llm-modul.md) · [D-030](../decisions/D-030-audit-aufrufer-dimension.md) · [D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md) · [D-047](../decisions/D-047-audit-leseschnittstelle-agent.md) · [D-048](../decisions/D-048-abgeleitete-kennzahlen-default.md) · [D-049](../decisions/D-049-cache-klassen-im-call.md) · [D-050](../decisions/D-050-kostenabgleich-provider.md) · [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md) · [D-062](../decisions/D-062-served-endpoint-am-call.md) · [D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md)

**Begriffe:** [caller](../glossary/caller.md) · [payload](../glossary/payload.md) · [pricing](../glossary/pricing.md) · [run-inspector](../glossary/run-inspector.md) · [subject](../glossary/subject.md) · [topic](../glossary/topic.md)

**Referenz:** [prompt-caching](../reference/prompt-caching.md)

**Im Guide:** [schritt-02](../guide/schritt-02-audit.md) · [schritt-03](../guide/schritt-03-modelle-fehler-geld.md) · [W15](../guide/module/w15-run-analyse.md)
