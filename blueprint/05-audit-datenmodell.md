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
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.0.0
---

## 5. Schicht 1b: Audit, Logging, Token & Kosten

### Zweck
Vollständige, einsehbare, replay-fähige Aufzeichnung jedes LLM-Vorgangs inklusive Token- und Kostenerfassung — plus das logische Datenmodell des Gesamtsystems.

### Festgelegt
- Audit-Kette **[Run](../glossary/run.md) → [Step](../glossary/step.md) → [Call](../glossary/call.md)/ToolExecution**: Run = logischer Vorgang, Step = atomare Loop-Einheit, Call = einzelner Provider-Roundtrip, ToolExecution = Tool-Ausführung.
- **Single-Invocation-Runs ohne Step-Maschinerie:** Die Step-Kette ist Pflicht für Runtime-Runs (Agent-Loop); reine Single-Invocation-Runs (Klassifikatoren, Embeddings, Titel-Generierung) führen `LlmCall` direkt am Run (`stepId` nullable). *„Alles ist ein Run" heißt nicht „alles ist eine Loop."*
- Payloads werden **exakt im gesendeten Format** persistiert (Request und Response), Speicherort austauschbar (DB, S3, …).
- **Payload-Speicherung als Anforderung, nicht als Entity-Vorgabe:** Payloads liegen als austauschbare, verschlüsselte Storage-Referenz vor, von `LlmCall`/`LlmToolExecution` entkoppelt. Ein dediziertes Blob-Entity (`LlmPayloadBlob`) ist die **Empfehlung** bei Payload-Sharing/Deduplizierung; Inline-Referenzen (Storage-Key + Verschlüsselungs-Metadaten am Call/Tool-Satz) sind zulässig.
- **Reader/Replay ist Pflicht-Feature**, nicht optional — ein Audit ohne Rückweg ist unvollständig.
- Pricing als **zeitlich versionierter Katalog** (Preis-Snapshot pro Run), Kosten in Mikro-Währungseinheiten.
- Token-Erfassung **pro Call**, auch bei Tool-Loops und im Streaming-Fall — keine NULL-Lücken bei Multi-Invoke.
- Klassifikation jedes Runs über **Topic** (warum) und polymorphes **Subject** (wofür).
- **Aggregation:** materialisiert täglich pro `(user, company, topic, model)`; alles Feinere sind Ad-hoc-Queries auf den Runs.
- **Admin-UI-Minimum (als Anforderung, nicht nur Schema):** (1) Run-Liste mit Filtern (Status, Topic, Zeitraum, Kosten), (2) Run-Detail mit Step-Timeline und **Payload-Viewer** („genau wie gesendet"), (3) Usage-Dashboard auf Tagesaggregaten, (4) Warteschlange suspendierter Runs mit Resume/Approve-Aktion.
- **Retention + Encryption-at-rest der Payloads sind Plan-Anforderung** (konfigurierbare Retention, verschlüsselte Payloads); Umsetzung host-spezifisch.
- **Budget-Limits:** L1 liefert die Kostendaten, die Runtime setzt das Limit durch (`FAILED(code=limit_reached)`, → Kap. 7).
- **Autorisierung als Anforderung, nicht als Modell:** Der Plan modelliert kein Berechtigungssystem (Scope ist host-spezifisch), fordert aber drei Invarianten: (1) **[Tools](../glossary/tool.md) scopen den Datenzugriff** über den Tool-Kontext (Session/Mandant/User) — nie das LLM. (2) **Payload-Einsicht ist eine eigene, auditierte Berechtigung** — Payloads enthalten per Definition alles, inklusive personenbezogener Daten. (3) Run-Sichtbarkeit folgt Scopes (own/company/admin). Konkrete Ausgestaltung → Umsetzungs-Checkliste (Kap. 15, #17).
- **Quotas oberhalb einzelner Runs als Anforderung:** Beim Run-Start Check gegen `LlmUsageDaily` pro User/Company (Budget pro Run allein verhindert keine 500 Runs knapp unterm Limit). Mechanik host-spezifisch → Kap. 15.
- **Namenskonvention: Jede Entity trägt ihr Modul-Prefix** (`Llm*`, `Agent*`, `Tool*`, `Attachment*`, `Chat*`; Tabellen snake_case: `llm_run`, `agent_definition`, `chat_message`). Kein Modul greift auf Entities mit fremdem Prefix direkt zu — deterministisch prüfbar (Deptrac/Lint-Regel).

### Logisches Datenmodell

Speicherneutral (Tabelle, Dokument oder S3-Referenz ist Implementierung), verbindlich in Entities, Schlüsselfeldern und Relationen.

**Block 1 — Katalog (Modul Llm, L1):**

| Entity | Kernfelder |
|---|---|
| `LlmProvider` | key, name, endpointConfig |
| `LlmModel` | providerKey, modelId, capabilities, contextLength, status |
| `LlmTierMapping` | tier, modelRefs[] mit Priorität, scope (Umgebung/Mandant) |
| `LlmPricing` | modelRef, validFrom, inputPreis/MTok, outputPreis/MTok (zeitversioniert) |

**Block 2 — Definition (Modul [Agent](../glossary/agent.md), L3):**

| Entity | Kernfelder |
|---|---|
| `AgentDefinition` | key, name, modelRef\|tier, toolAllowlist, uiAllowlist, limits, memoryConfig, contextProcessors, concurrency, resultSchema?, source (code\|file), contentHash, **defaultModeKey**, **modeSwitch** (v2.2) |
| `AgentInstructionsVersion` | definitionKey, version, content, status (ACTIVE/RETIRED), hash — Seeding-Ziel (Kap. 7/10) |

**Block 3 — Ausführung & Audit (Modul Llm, L1 — Schema in L1, geschrieben von L3, vgl. Kap. 3):**

| Entity | Kernfelder | Relation |
|---|---|---|
| `LlmRun` | id, threadId?, **parentRunId?**, definitionKey + instructionsVersion, topic, subjectType/-Id, trigger, **idempotencyKey?**, status + statusReason, **heartbeatAt, workerId** (Reaper, Kap. 7), tier + **resolvedModelRef**, Token-/Kostensummen | 1:n Steps bzw. 1:n Calls |
| `LlmStep` | id, runId, **index**, type (llm\|tool), status (RUNNING/COMPLETED/FAILED), startedAt/finishedAt | **das Resume-Rückgrat** (Kap. 7); nur bei Runtime-Runs |
| `LlmCall` | id, runId, **stepId?** (NULL bei Single-Invocation-Runs), **attempt**, modelRef, requestPayloadRef, responsePayloadRef, inputTokens, outputTokens, cost, finishReason, latency | 1:n pro LLM-Step (Retries sichtbar) |
| `LlmToolExecution` | id, stepId, toolKey, source (internal\|mcp), argsRef, resultRef, **idempotencyKey**, error | 1:1 pro Tool-Step |
| `LlmRunArtifact` | id, runId, type (compaction_summary \| suspend_request \| …), contentRef, ersetzte Step-Range | Resume-Determinismus (Kap. 7/8) |
| `LlmEventLog` | eventId (Sequenz pro Run), runId, type, ts, payload — **nur Lifecycle-Typen** | Kap. 11 |
| `LlmUsageDaily` | date, user, company, topic, model, tokens, cost | Aggregation |

**Block 4 — Zustand & [Adapter](../glossary/adapter.md) (Module Agent, [Attachment](../glossary/attachment.md), Chat):**

| Entity | Kernfelder | Modul |
|---|---|---|
| `AgentThread` | id, adapterType, scope (user/company) | Agent |
| `AgentWorkingMemory` | definitionKey, scopeType, scopeId, document (JSON), updatedAt | Agent (Kap. 8) |
| `Attachment` / `AttachmentRepresentation` | Original + n Repräsentationen (kind, ref, producedByRunId?) | Attachment (Kap. 9) |
| `Chat` / `ChatMessage` | Chat: threadId; Message: parts, supersededBy?/revision | Chat (Kap. 12) |

**Verbindliche Modell-Entscheidungen:** (1) `LlmStep` ist das Rückgrat der Runtime-Runs — `LlmCall` und `LlmToolExecution` sind typ-spezifische Detailsätze *unter* einem Step, nicht lose am Run; Single-Invocation-Runs sind die definierte Ausnahme (`stepId` NULL, `runId` direkt). (2) `LlmCall` mit `attempt`-Feld, 1:n am LLM-Step — die [Invocation](../glossary/invocation.md)≠Call-Trennung (Kap. 2) im Datenmodell; Retries sichtbar, Tokens pro Roundtrip, keine NULL-Lücken. (3) Payloads als austauschbare, verschlüsselte Storage-Referenz, entkoppelt von Call/ToolExecution (Blob-Entity empfohlen, Inline-Refs zulässig). (4) Ein Turn (User-Nachricht + Antwort) ist keine Entity — es ist schlicht ein `LlmRun` am [Thread](../glossary/thread.md) (Kap. 2).


#### Ergänzung v2.1 — Caller-Dimension

- **Jede mutierende Operation wird auditiert — unabhängig davon, wer sie auslöst.** Pflichtfeld ist der [Caller](../glossary/caller.md) (`frontend | tool | http | cli | mcp | a2a | system`) plus Identität; bei Agent-Aufrufen zusätzlich `runId`/`stepId` ([D-030](../decisions/D-030-audit-aufrufer-dimension.md)).
- **Neues Entity `ActionExecution`:** `id, actionKey, caller, actorId, orgId?, argsRef, resultRef?, error?, runId?, stepId?, targetType?, targetId?, startedAt, finishedAt`. Die Agent-Spur (`LlmToolExecution`) ist ein Spezialfall — beide verweisen auf denselben `actionKey`.
- **Lesezugriffe** werden per Default nicht auditiert (Rauschen), sensible Lesevorgänge (Geheimnisse, Massenexport) per Deklaration doch.
- **Argument-Erfassung mit Redaktion:** Zugangsdaten und deklarierte Geheimfelder werden vor dem Schreiben entfernt; Payload-Einsicht bleibt eine eigene, auditierte Berechtigung.
- **Ziel-Referenz optional deklarierbar** (`targetType`/`targetId`), damit Änderungen in der Historie des betroffenen Fachobjekts auftauchen.

#### Ergänzung v2.2 — Modus im Audit

- **`LlmRun` erhält `activeModeKey`** und, bei Wechsel innerhalb eines Runs, der jeweilige `LlmStep` den zu diesem Zeitpunkt gültigen Schlüssel. Begründung wie bei der Instructions-Version: es muss rekonstruierbar sein, *in welcher Funktion* der Agent handelte — sonst ist eine Antwort nicht erklärbar.
- **Der Wechsel selbst ist ein Tool-Step** (`switch_mode`) und damit bereits über `LlmToolExecution` erfasst — kein zweiter Datenpfad.
- **`AgentDefinition` erhält `defaultModeKey`** und die Wechsel-Politik (`modeSwitch: model | user | both | fixed`).
- **[Modi](../glossary/mode.md) und interne [Skills](../glossary/skill.md) selbst sind keine Audit-Entities**, sondern [Agent-Resources](../glossary/agent-resource.md) (Kap. 8); der Run referenziert nur deren Schlüssel und Version. Das Speicherformat bleibt Host-Sache (Checkliste #30).
- **Kein Mode-Zustand im Datenmodell:** Modi sind zustandslos ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)); Aufgabenfortschritt lebt im Verlauf, nicht in einer Modus-Tabelle.

#### Ergänzung v2.1 — Endnutzer-Sicht auf das Audit

- Neben Reader/Replay (Betreiber) und Admin-UI (W1) ist der **[Run-Inspector](../glossary/run-inspector.md)** die dritte Sicht auf dieselbe Kette: aufrufbar an der einzelnen Chat-Nachricht (Kap. 12). Er ist eine **Lese-Sicht ohne zweiten Datenpfad** — was er zeigt, muss aus Run, Steps, Calls und Artefakten rekonstruierbar sein.
- **Die AuthZ-Invariante gilt unverändert auch hier:** Payload-Einsicht bleibt eine eigene, auditierte Berechtigung. Umgesetzt wird das über die drei Sichtbarkeitsstufen aus [D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md); die Zuordnung von Rollen zu Stufen ist Host-Entscheidung (Checkliste #27).
- **Retention schlägt Nutzeraktion:** Das Löschen eines Chats entfernt die Chat-Sicht, nicht die Audit-Kette (Kap. 12).


### Decision Log
- **Eine materialisierte Aggregationsebene:** Runs sind die Quelle der Wahrheit; jede weitere Materialisierung ist Cache mit Invalidierungskosten und wird erst bei nachgewiesenem Bedarf gebaut.
- **Modul-Prefix an jeder Entity:** erzwingt Modulgrenzen auf Schema-Ebene, deterministisch prüfbar; verhindert Vermischung mit anderen Modulen des Host-Systems.
- **Gesamte Ausführungskette im Llm-Modul:** Läge `Step` in L3, müsste `Call` (L1) nach oben referenzieren — verbotene Abhängigkeitsrichtung. Schema unten, Schreiber oben (Kap.-3-Regel, konsequent angewandt).
- **Single-Invocation-Runs als definierte Ausnahme (Feedback Task 111):** Ohne diese Regel diskutiert jede Implementierung neu, ob ein 1-Call-Klassifikator die Step-Maschinerie braucht. Antwort: nein — Step-Kette ist das Rückgrat der *Loop*, nicht des *Audits*; das Audit trägt beides.
- **Blob-Entity abgeschwächt zur Empfehlung (Feedback Task 111):** Die harte Entity-Vorgabe verletzte das eigene Speicherneutralitäts-Prinzip; die Anforderung ist Entkopplung + Verschlüsselung + Austauschbarkeit, nicht ein bestimmtes Schema.

- **Audit folgt der Operation, nicht dem Modell (v2.1):** Sobald Mensch und Agent dieselbe Operation ausführen, ist ein rein LLM-zentriertes Audit unvollständig — es beantwortet nicht mehr, wer eine Änderung verursacht hat.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [audit-chain](../concepts/audit-chain.md)

**Entscheidungen (Warum so?):** [D-002](../decisions/D-002-payloads-byte-exakt.md) · [D-022](../decisions/D-022-single-invocation-runs.md) · [D-023](../decisions/D-023-payload-blob-empfehlung.md) · [D-024](../decisions/D-024-kette-im-llm-modul.md)

**Begriffe:** [payload](../glossary/payload.md) · [topic](../glossary/topic.md) · [subject](../glossary/subject.md) · [pricing](../glossary/pricing.md)

**Im Guide:** [schritt-02](../guide/schritt-02-audit.md) · [schritt-03](../guide/schritt-03-modelle-fehler-geld.md)

**v2.1:** [caller](../glossary/caller.md) · [D-030](../decisions/D-030-audit-aufrufer-dimension.md)

**Oberfläche:** [run-inspector](../glossary/run-inspector.md) · [D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md)
