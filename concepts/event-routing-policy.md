---
id: concept:event-routing-policy
type: concept
title: Event-Bus & Routing-Policy
description: Dezentral emittierte Events, zentral gesammelt; eine deklarative Policy
  entscheidet über Sichtbarkeit und Persistenz.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:event-sink
- predicate: decided_in
  target: decision:D-015-deltas-nicht-persistieren
- predicate: specified_in
  target: blueprint:kap-11
- predicate: taught_in
  target: guide:modul-w7
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Event-Bus & Routing-Policy

**Problem:** Thinking soll im Chat sichtbar sein, beim Background-Agent nur im Log; Lifecycle gehört persistiert, Deltas nicht; Monitoring will alles, das Frontend wenig. Wenn jeder Emitter das selbst entscheidet, entsteht Chaos.

**Mechanismus:**

- **Jede Schicht emittiert** in ihrem Namensraum (L1 `call.*`, L2 `tool_call.*`, L3 `run.*`/`step.*`, L4 `message.*`/`ui.*`); Envelope + Bus-Vertrag liegen im Shared Kernel ([D-025](../decisions/D-025-events-als-querschnitt.md)).
- **Envelope:** `{ eventId, runId, parentRunId?, threadId?, type, ts, payload }` — `eventId` ist eine monoton steigende **Sequenz pro [Run](../glossary/run.md)** (Reconnect via Last-Event-ID, Lückenerkennung, Replay-Ordnung).
- **[Sinks](../glossary/event-sink.md)** (Logging, Frontend-Stream, Monitoring) abonnieren den Bus; eine **deklarative Routing-Policy** entscheidet pro Event-Typ, überschreibbar pro [Agent-Definition](../glossary/agent-definition.md): `log | stream | persist | ignore`. **Emitter wissen nichts über Sinks.**
- **Persistenz zweistufig:** Lifecycle-Events → `LlmEventLog`; Deltas nie ([D-015](../decisions/D-015-deltas-nicht-persistieren.md)). Daraus folgt der **Reconnect-Mindestvertrag:** Lifecycle-Replay + Zustand „Run läuft" + finale Inhalte nach `run.completed` via Adapter-Persistenz; Delta-Replay (Ring-Buffer) ist Optimierung, nie Garantie.
- **Sub-Agent-Events** werden im Eltern-Stream gemultiplext (`streamChildren: full | lifecycle_only | none`, Default `lifecycle_only`).

**Grenzen:** Transport (SSE, Persistenz-Backend) ist Adapter-/Host-Sache; die Policy steuert Sichtbarkeit, nicht Zustellgarantien.
