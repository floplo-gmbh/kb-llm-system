---
id: blueprint:kap-11
type: blueprint
title: Streaming & Event-Protokoll
description: Transportunabhängiges Event-Protokoll für laufende Runs — konsumiert
  vom Chat-Frontend, von Agent-Monitoren und vom Logging.
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:event-routing-policy
- predicate: decided_in
  target: decision:D-015-deltas-nicht-persistieren
- predicate: decided_in
  target: decision:D-025-events-als-querschnitt
- predicate: defines
  target: term:event-sink
- predicate: taught_in
  target: guide:schritt-05
- predicate: taught_in
  target: guide:modul-w7
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 11. Streaming & Event-Protokoll

### Zweck
Transportunabhängiges Event-Protokoll für laufende Runs — konsumiert vom Chat-Frontend, von Agent-Monitoren und vom Logging.

### Festgelegt
- **Jede Schicht emittiert Events** (→ Kap. 3): L1 `call.*`, L2 `tool_call.*` inkl. Tool-Progress, L3 `run.*` / `step.*`, L4 `message.*` / `ui.*`. Emission dezentral, Sammlung/Dispatch zentral; Envelope-Vertrag im Shared Kernel.
- **Event-Sinks + Routing-Policy:** Konsumenten (Sinks) abonnieren den Bus — mindestens *Logging-Sink*, *Frontend-Stream-Sink*, *Monitoring-Sink*. Eine **deklarative Routing-Policy** entscheidet pro Event-Typ (und überschreibbar pro [Agent-Definition](../glossary/agent-definition.md)), welche Sinks ein Event erhalten: `log`, `stream`, `persist`, `ignore`. Beispiel: `message.reasoning_delta` → Chat: `log + stream`; Background-Agent: nur `log`. Emitter wissen nichts über Sinks — die Policy ist die einzige Stelle, die Sichtbarkeit steuert.
- **Kanonischer Event-Katalog:** `run.*` (inkl. `run.suspended` mit Schema des erwarteten Resume-Inputs **und `waitingRunId`** — bei Suspend-Propagation im Delegationsbaum ist das nicht zwingend der Run, auf dem das Event liegt, → Kap. 7 / [D-061](../decisions/D-061-suspend-propagation.md) — sowie `run.orphan_detected`, → Kap. 7), `step.*`, `message.delta`, `message.reasoning_*`, `tool_call.*`, `ui.*`, `attachment.created`, `run.token_usage`, `heartbeat`. Dazu die L1-Typen `call.*` — sie gehören auf den Bus (Logging, Monitoring), aber nicht in den Client-Stream; die Event-Routing-Policy hält sie dort standardmäßig fern. Zu ihnen gehört `call.routing_violation` — das Bus-Event, das ein verletzter harter Pin erzeugt: `runId`, `callId`, die angeforderte Pin-Liste und der `servedEndpoint` ([D-062](../decisions/D-062-served-endpoint-am-call.md), [D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)). Es ist ein Bus-Event, kein Client-Event.
- **Event-Envelope:** `{ eventId, runId, parentRunId?, threadId?, type, ts, payload }` — `eventId` ist eine **monoton steigende Sequenz pro [Run](../glossary/run.md)** (kein UUID): Grundlage für SSE-Reconnect via `Last-Event-ID`, Lücken-Erkennung im Client-Watchdog und deterministische Replay-Ordnung. Subscribe-Semantik per `runId` oder `threadId`.
- Das Protokoll ist **transportunabhängig definiert**; SSE ist der Referenztransport für Browser-Clients. Robustheit gehört zur Spec: Reconnect-Schutz, Run-Gate (Event-IDs mit Run-Zuordnung), Heartbeat, Client-Watchdog.
- **Persistenz zweistufig:** Lifecycle-Events (`run.*`, `step.*`, `tool_call.started/finished`, `attachment.created`) werden persistiert (Monitoring-Timeline, Verlaufsanzeige abgeschlossener Runs). **Deltas werden nicht persistiert** — ihr Endergebnis liegt vollständig in Audit-Payload bzw. Message. `persist` ist schlicht eine Sink-Option der Routing-Policy; die Default-Policy setzt sie auf die Lifecycle-Typen.
- **Reconnect-Mindestvertrag:** Nach einem Reconnect erhält der Client garantiert (1) das Replay der persistierten Lifecycle-Events, (2) den Zustand „Run läuft" für aktive Runs, (3) die finalen Inhalte nach `run.completed` über die Adapter-Persistenz (z. B. Message per REST nachladen). **Delta-Replay ist optionale Transport-Optimierung** (kurzlebiger Ring-Buffer pro Run — Redis oder DB, Lebensdauer bis Run-Ende + Karenz), **nie Garantie**. Dieser Vertrag folgt zwingend aus der Delta-Nicht-Persistenz und gilt für jede Implementierung.
- **Sub-Agent-Events gemultiplext im Eltern-Stream:** eine Verbindung; Baum-Rekonstruktion über `runId` + `parentRunId` im Client. Gezielte Beobachtung eines Kind-Runs = dieselbe Subscribe-API mit dessen `runId`. Die Policy des Eltern-Runs steuert das Multiplexing: `streamChildren: full | lifecycle_only | none`, Default `lifecycle_only` — ein geschwätziger Sub-Agent darf den Orchestrator-Stream nicht fluten. Ein `run.suspended` aus einem Kind-Run ist ein Lifecycle-Event und erreicht den Eltern-Stream auch bei `streamChildren: lifecycle_only` — sonst wäre ein wartender Baum für den [Adapter](../glossary/adapter.md) unsichtbar.

**V2:** `sources.appended` (RAG-Quellen) und weitere Events.

### Decision Log
- **Sequenz statt UUID als Event-ID:** Reconnect, Watchdog und Replay brauchen Ordnung und Lückenerkennung — eine UUID kann beides nicht.
- **Deltas nicht persistieren:** Endzustand liegt bereits im Audit; Doppelspeicherung wäre Kosten ohne Informationsgewinn. Der Ring-Buffer deckt den einzigen echten Bedarf (Live-Reconnect) als Optimierung.
- **Reconnect-Mindestvertrag explizit (Feedback Task 111):** „Replay" ohne definierten Vertrag verspricht mehr, als Delta-Nicht-Persistenz halten kann; jede Implementierung würde die Lücke erst beim Bauen entdecken. Der Mindestvertrag macht das Verhalten planbar und hält Delta-Replay als das, was es ist: Optimierung.
- **Multiplexing statt Stream pro Kind-Run:** Browser-Connection-Limits und Reconnect-Logik skalieren nicht mit der Sub-Agent-Zahl; der Envelope trägt die Baum-Information ohnehin.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [event-routing-policy](../concepts/event-routing-policy.md)

**Entscheidungen (Warum so?):** [D-015](../decisions/D-015-deltas-nicht-persistieren.md) · [D-025](../decisions/D-025-events-als-querschnitt.md) · [D-061](../decisions/D-061-suspend-propagation.md)

**Begriffe:** [event-sink](../glossary/event-sink.md)

**Im Guide:** [modul-w7](../guide/module/w7-event-bus.md) · [schritt-05](../guide/schritt-05-streaming.md)
