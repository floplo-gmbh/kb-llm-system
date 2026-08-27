---
id: reference:otel-genai-vokabular
type: reference
title: OTel-GenAI-Vokabular — Abbildung, Eigenvokabular, Konventionsstand
description: Die Abbildung der Audit-Kette auf die OpenTelemetry-GenAI-Konventionen —
  Span-Zuschnitt, Feld-für-Feld-Tabelle, die Liste der bundle-eigenen Schlüssel und
  der Stand, gegen den gebaut wird.
tags: [spezifikation]
relations:
- predicate: decided_in
  target: decision:D-071-telemetrie-standardvokabular
- predicate: decided_in
  target: decision:D-072-telemetrie-ohne-inhalte
- predicate: specified_in
  target: blueprint:kap-05
- predicate: uses
  target: concept:audit-chain
- predicate: taught_in
  target: guide:modul-w15
status: stable
stale_after: 2027-02-28
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
sources:
- id: otel-semconv-genai
  resource: https://github.com/open-telemetry/semantic-conventions-genai
  title: OpenTelemetry GenAI Semantic Conventions
  author: org:OpenTelemetry
  last_modified: 2026-07-30
- id: otel-semconv-core
  resource: https://github.com/open-telemetry/semantic-conventions
  title: OpenTelemetry Semantic Conventions
  author: org:OpenTelemetry
  last_modified: 2026-07-03
---

# OTel-GenAI-Vokabular

**Warum reference und nicht blueprint:** Das Vokabular trägt den Reifegrad `Development` und benennt nachweislich um. Verbindlich ist die Regel aus [D-071](../decisions/D-071-telemetrie-standardvokabular.md) — Standard vor Eigenem, Eigenes im eigenen Präfix, Stand aufzeichnen. Die Schlüsselnamen selbst sind Nachschlagewerk mit `stale_after`.

## Der Stand, gegen den dieser Knoten geschrieben ist

| Was | Wert |
|---|---|
| GenAI-Konventionen | Repository `open-telemetry/semantic-conventions-genai`, Stand 2026-07-30 |
| Getaggtes Release | **keines** — Changelog trägt nur `Unreleased` |
| Letzter versionierter Schnitt | Haupt-Repository v1.42.0 (2026-06-12), mit dem die Herauslösung erfolgte |
| Kernattribute (`error.type`, `server.*`, `exception.*`) | `semantic-conventions` v1.43.0 (2026-07-03), **stabil** |
| Schema-URL | im Repository als offen markiert — automatische Migration nicht bedienbar |
| Reifegrad aller `gen_ai.*` | `Development` |

**Konsequenz für den Host:** Der aufzuzeichnende Stand ist ein Commit mit Datum, keine Versionsnummer. Er gehört als Ressourcen-Attribut an den Export (Kap. 16 #56) und in dieses Dokument. Die alte Dokumentationsseite unter `opentelemetry.io/docs/specs/semconv/gen-ai/` antwortet weiterhin mit Erfolg, enthält aber nur noch einen Umzugshinweis — wer sie als Quelle nimmt, hält die Konventionen für nahezu leer.

## Span-Zuschnitt

Die Konvention modelliert einen Agentenlauf als Span-Baum. Die Abbildung auf die Audit-Kette:

| Bundle | Span | `gen_ai.operation.name` | Span-Kind |
|---|---|---|---|
| `LlmRun` (Runtime-Run) | `invoke_agent {agent}` | `invoke_agent` | INTERNAL |
| `LlmRun` (Single-Invocation) | `chat {model}` bzw. `embeddings {model}` | `chat` / `embeddings` | CLIENT |
| `LlmStep` mit `type = llm` | `chat {model}` | `chat` | CLIENT |
| `LlmStep` mit `type = tool` | `execute_tool {tool}` | `execute_tool` | INTERNAL |
| `LlmCall` | **kein eigener Span** | — | — |
| Kind-Run (Delegation) | `invoke_agent {agent}` unter dem `execute_tool`-Span aus `parentStepId` | `invoke_agent` | INTERNAL |

Vier Regeln dazu:

- **Der [Call](../glossary/call.md) bekommt keinen Span.** Die Konvention verlangt, dass ein Span die *logische* Operation einschließlich automatischer Wiederholungen umfasst. `LlmCall` ist der einzelne Roundtrip; ein Span je Call würde die Wiederholung als getrennte Operation darstellen. Die Versuchszahl steht als Eigenattribut am [Step](../glossary/step.md)-Span, die Token- und Kostenwerte als Summe über die Versuche. Wer die Einzelversuche braucht, fragt die [Audit-Kette](../concepts/audit-chain.md) — dafür ist sie da.
- **Single-Invocation-Runs bekommen keinen `invoke_agent`-Span.** Sie haben keine Loop und keinen Step ([D-022](../decisions/D-022-single-invocation-runs.md)); der Run *ist* die Operation. „Jeder Runtime-Run wird ein `invoke_agent`-Span" gilt, „jeder Run" gilt nicht.
- **Der [Tool](../glossary/tool.md)-Span ist Kind des [Agenten](../glossary/agent.md)-Spans, nicht des Modell-Spans.** Der Modell-Span endet, wenn das Modell den Werkzeugwunsch zurückgibt; die Ausführung passiert danach. Verschachtelung würde die Modell-Latenz künstlich aufblähen.
- **`invoke_workflow` wird nicht verwendet.** Ein delegierender [Run](../glossary/run.md) ist ein Agent, der delegiert, kein Orchestrator über mehreren Agenten. Der Baum entsteht durch normale Span-Verschachtelung: der Kind-Span hängt unter dem `execute_tool`-Span, den `parentStepId` benennt — **nicht** unter dem Eltern-Run. `parentRunId` allein reicht dafür nicht: es sagt, unter welchem Run ein Kind hängt, aber nicht unter welchem Step, und bei mehrfacher Delegation in einer Runde ist genau das die Frage ([D-074](../decisions/D-074-delegationskante-am-step.md)).

**Wartezeit und Span-Dauer:** Ein Span über einen suspendierten Run deckt die gesamte Wartezeit mit ab. Das ist für den Baum richtig und für eine Latenzverteilung wertlos. Deshalb: **`gen_ai.invoke_agent.duration` wird nur für Runs emittiert, die nie suspendiert waren.** Für suspendierte Runs stehen `suspendedMsTotal` und `queuedMsTotal` als Eigenattribute am Span; die Arbeitszeit bleibt ableitbar wie in Kap. 5 beschrieben.

## Feld für Feld

**Deckungsgleich — Standardschlüssel verwenden:**

| Bundle-Feld | Konventionsschlüssel | Anmerkung |
|---|---|---|
| `modelRef` (angefordertes Modell) | `gen_ai.request.model` | |
| `servedModelId` | `gen_ai.response.model` | das Modell, das tatsächlich geantwortet hat |
| [Provider](../glossary/provider.md)-Schlüssel | `gen_ai.provider.name` | bekannte Werte verwenden, wo sie passen; sonst eigener Wert zulässig |
| `inputTokens` | `gen_ai.usage.input_tokens` | enthält die Cache-Anteile |
| `outputTokens` | `gen_ai.usage.output_tokens` | |
| `cacheReadTokens` | `gen_ai.usage.cache_read.input_tokens` | **Teilmenge** von input, kein Summand |
| `cacheWriteTokens` | `gen_ai.usage.cache_creation.input_tokens` | **Teilmenge** von input |
| `uncachedInputTokens` | *kein Schlüssel nötig* | ableitbar als input − read − creation |
| `finishReason` | `gen_ai.response.finish_reasons` | |
| `providerGenerationId` | `gen_ai.response.id` | |
| `threadId` | `gen_ai.conversation.id` | **nie synthetisieren** — siehe unten |
| `definitionKey` | `gen_ai.agent.name` und `gen_ai.prompt.name` | |
| `instructionsVersion` | `gen_ai.prompt.version` | |
| Kompaktierung fand statt | `gen_ai.conversation.compacted` | nur auf `true` setzen, nie auf `false` |
| `toolKey` | `gen_ai.tool.name` | |
| Werkzeugausführung | `gen_ai.tool.type` = `function` | in **beiden** Fällen — siehe Korrekturhinweis unten |
| MCP-Werkzeuge | zusätzlich `mcp.*` | kein zweiter Span; die MCP-Attribute kommen an den bestehenden Tool-Span |
| Streaming ja/nein | `gen_ai.request.stream` | nur setzen, wenn gestreamt wird; ungesetzt heißt „nicht gestreamt" |
| Zeit bis zum ersten Stück | `gen_ai.response.time_to_first_chunk` | in Sekunden; der Span endet trotzdem erst mit der vollständigen Antwort |
| Aufrufparameter (Kap. 4, [Parametermodell](../concepts/parameter-modell.md)) | `gen_ai.request.temperature`, `.max_tokens`, `.top_p`, `.top_k`, `.stop_sequences`, `.seed` | keine eigenen Schlüssel erfinden |
| Provider-Host/Port | `server.address`, `server.port` | **stabil**, aus den Kernkonventionen |
| Fehlerklasse | `error.type` | **stabil**, aus den Kernkonventionen |
| Ausgabeformat aus `resultSchema` | `gen_ai.output.type` | |
| Latenz | Span-Dauer | kein eigenes Attribut |

**`gen_ai.tool.type` trennt nicht intern von extern.** Die drei Werte der Konvention unterscheiden, **wer ausführt**: `function` heißt clientseitig — das Modell erzeugt die Parameter, der aufrufende Code führt aus. `extension` heißt agentenseitig innerhalb einer fremden, kontrollierten Umgebung, `datastore` steht für Datenabfragen. In diesem Bundle führt die Runtime **beide** Sorten selbst aus, auch die über einen MCP-Gateway vermittelten. Deshalb: durchgehend `function`. Die Unterscheidung intern/MCP trägt die **Anwesenheit der `mcp.*`-Attribute**, nicht der Typ. `extension` und `datastore` werden nicht verwendet.

**`gen_ai.prompt.name` trägt den Definitionsschlüssel, nicht den Ressourcenpfad.** [Instructions](../glossary/instructions.md) liegen im Bundle unter der Resource-Kaskade und können aus mehreren Scopes stammen (Kap. 8). Als Namen wird der `definitionKey` gesetzt, als Version die `instructionsVersion` — dieselbe Angabe, die schon am Run steht. Damit ist die Frage „hat sich die Qualität mit Instructions-Version X geändert?" aus der [Telemetrie](../glossary/telemetrie.md) allein beantwortbar. Dass `gen_ai.agent.name` denselben Wert trägt, ist beabsichtigt und keine Dopplung aus Versehen.

**`gen_ai.provider.name` beschreibt, was der Client glaubt.** Die Konvention sagt das ausdrücklich: bei einem vorgeschalteten Gateway kann der Wert vom tatsächlichen Anbieter abweichen. Bei Aggregator-Anbindung steht dort also der Aggregator, während `<host>.endpoint.served` den tatsächlich bedienenden [Endpoint](../glossary/endpoint.md) trägt. Die beiden widersprechen sich nicht — sie beantworten verschiedene Fragen, und nur das zweite Feld ist der Compliance-Nachweis aus Kap. 5.

**Fünf Attribute müssen beim Anlegen des Spans stehen, nicht danach.** `gen_ai.operation.name`, `gen_ai.provider.name`, `gen_ai.request.model`, `server.address`, `server.port` — Abtastungsentscheidungen sehen nur, was zum Anlagezeitpunkt existiert. Am Werkzeug-Span gilt dasselbe für `gen_ai.operation.name`, `gen_ai.tool.name` und `gen_ai.tool.type`. Wer den Span öffnet, das Modell ruft und danach den Modellnamen setzt, macht modellbezogene Abtastung unmöglich. Das ist der häufigste Strukturfehler bei handgeschriebener Instrumentierung und nachträglich nicht reparabel.

**Zwei Übereinstimmungen, die keine sind — und eine, die eine ist:**

- Die Konvention verbietet ausdrücklich, `gen_ai.conversation.id` zu erfinden, wenn keine echte Gesprächsidentität existiert: keine neue UUID, kein Trace-Bezeichner, kein Inhalts-Hash. Das ist wörtlich dieselbe Linie wie „unbekannt ist `null`, nicht geraten" aus [D-062](../decisions/D-062-served-endpoint-am-call.md). Background-Runs ohne [Thread](../glossary/thread.md) lassen das Attribut leer.
- `gen_ai.request.top_k` ist ein Dekodierungsparameter und **nicht** die Anzahl zurückgegebener Log-Wahrscheinlichkeiten. Wer beides verwechselt, produziert konventionskonform aussehende, falsche Telemetrie.
- Die Cache-Klassen sind Teilmengen, nicht Summanden. Die Bundle-Invariante `inputTokens = uncached + read + write` und die Konventionsregel „read und creation sind in input enthalten" sagen dasselbe. Die Umrechnung ist eine Subtraktion, keine Interpretation.

## Eigenvokabular

Alle Schlüssel unter dem host-eigenen Präfix (Kap. 16 #56), hier als `<host>` geschrieben.

| Schlüssel | Trägt | Warum kein Standard |
|---|---|---|
| `<host>.cost.estimated` | `costEstimated` | Die Konvention kennt keine Kosten, nur Token |
| `<host>.cost.reported` | `costReported` | dito |
| `<host>.cost.source` | `costSource` | dito |
| `<host>.pricing.snapshot` | Preiskatalog-Stand des Runs | dito |
| `<host>.cache.mode` | `cacheMode` | Konvention kennt Cache-Token, nicht den Modus |
| `<host>.cache.write_ttl` | `cacheWriteByTtl` | TTL-Klassen sind anbieterspezifisch und nicht abgebildet |
| `<host>.endpoint.served` | `servedEndpoint` | `server.address` trägt den Host, nicht den bedienenden Endpoint eines Aggregators |
| `<host>.endpoint.quantization` | `servedQuantization` | kein Standardbegriff |
| `<host>.endpoint.routing_mode` | `routingMode` | kein Standardbegriff |
| `<host>.run.topic` | [Topic](../glossary/topic.md) | Klassifikation ist bundle-eigen |
| `<host>.run.subject_type` / `.subject_id` | [Subject](../glossary/subject.md) | dito |
| `<host>.run.caller` | [Caller](../glossary/caller.md) | Die Aufrufer-Dimension aus [D-030](../decisions/D-030-audit-aufrufer-dimension.md) hat keine Entsprechung |
| `<host>.run.active_mode` | `activeModeKey` | [Modi](../glossary/mode.md) sind bundle-eigen |
| `<host>.run.root_id` / `.depth` | `rootRunId`, `depth` | Die Elternbeziehung trägt der Span-Baum; Wurzel und aufgelöste Tiefe nicht. `parentStepId` bekommt **kein** Eigenattribut — es ist die Span-Verschachtelung selbst und wäre als Attribut eine Zweitschrift derselben Aussage |
| `<host>.run.suspended_ms_total` | `suspendedMsTotal` | Suspend/Resume ist kein Konventionsbegriff |
| `<host>.run.queued_ms_total` | `queuedMsTotal` | dito |
| `<host>.step.attempts` | Versuchszahl am Step | Konvention faltet Wiederholungen in den Span, ohne sie zu zählen |
| `<host>.payload.request_ref` / `.response_ref` | [Payload](../glossary/payload.md)-Referenzen | **Beobachtung:** die Konvention markiert die Stelle für externe Inhaltsreferenzen selbst als offen — bei Definition abzulösen ([D-072](../decisions/D-072-telemetrie-ohne-inhalte.md)) |
| `<host>.run.idempotency_key` | `idempotencyKey` | kein Standardbegriff |
| `<host>.semconv.pin` | Konventionsstand (Commit + Datum) | Ressourcen-Attribut; ohne ihn ist eine alte Zeitreihe nicht interpretierbar |

## Nicht emittiert

- **Inhaltsattribute** (`gen_ai.input.messages`, `gen_ai.output.messages`, `gen_ai.system_instructions`, `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result`, `gen_ai.prompt.variable`, `gen_ai.tool.definitions`) — [D-072](../decisions/D-072-telemetrie-ohne-inhalte.md).
- **`gen_ai.retrieval.*` und `gen_ai.memory.*`** — Wissensabfrage ist im Bundle ein Tool und out of scope (Kap. 6).
- **`gen_ai.evaluation.result`** — die Verbesserungsschleife (Kap. 14) hat hier eine mögliche Entsprechung. **Beobachtungsposten**, bewusst nicht abgebildet: die Meldung an einer [Agent-Resource](../glossary/agent-resource.md) ist kein Bewertungsergebnis an einem Call.

## Kardinalität

Bezeichner mit hoher Kardinalität gehören an Spans, nie an Metriken. `gen_ai.conversation.id`, `gen_ai.response.id` und alle `<host>.run.*`-Bezeichner erzeugen als Metrik-Dimension eine Zeitreihe je Gespräch. Dieselbe Regel gilt für Span-Namen, weil die meisten Backends sie als Dimension behandeln — daher `execute_tool {tool}` und nicht `execute_tool {call_id}`.
