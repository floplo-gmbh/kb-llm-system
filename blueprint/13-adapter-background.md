---
id: blueprint:kap-13
type: blueprint
title: 'Adapter B: Background-Agents & Orchestrierung'
description: 'Agents ohne Chat-UI: Trigger, Monitoring, Orchestrierung, Sub-Agents.'
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:outbound-interop
- predicate: decided_in
  target: decision:D-039-mcp-server-und-a2a
- predicate: taught_in
  target: guide:modul-w12
- predicate: decided_in
  target: decision:D-020-kein-interner-scheduler
- predicate: decided_in
  target: decision:D-021-skip-concurrency-default
- predicate: decided_in
  target: decision:D-069-resultschema-verletzung
- predicate: defines
  target: term:trigger
- predicate: taught_in
  target: guide:schritt-10
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
source: llm-blueprint.md v2.9.0 (konsolidiert)
---

## 13. Adapter B: Background-Agents & Orchestrierung

### Zweck
Agents ohne Chat-UI: Trigger, Monitoring, Orchestrierung, Sub-Agents. Referenzszenario: stündlicher E-Mail-Agent mit Notification.

### Festgelegt
- Trigger-Arten: Cron/Schedule, Event, manuell (API/CLI).
- Monitoring über **dasselbe Event-Protokoll** wie Chat (Kap. 11) — kein separates Monitoring-System.
- **Output-Abstraktion = `resultSchema` an der [Agent-Definition](../glossary/agent-definition.md):** Finaler Text, [Attachments](../glossary/attachment.md) (Kap. 9) und Tool-Seiteneffekte sind bereits definiert; deklariert eine Definition ein `resultSchema`, endet der [Run](../glossary/run.md) mit validiertem strukturiertem Ergebnis (Schema-Maschinerie aus Kap. 4). **Validiert das Ergebnis nicht**, greift eine beschränkte Feedback-Kette (Fehler zurück ans Modell, endliche Zahl, Kap. 16 #51); danach endet der Run mit `FAILED(code=result_schema_invalid)`. Ein Delegate liefert dem Eltern-Run in diesem Fall ein `FAILED`-ToolResult, nie das ungültige Ergebnis — dieselbe Behandlung wie beim gerissenen Baum-Budget ([D-069](../decisions/D-069-resultschema-verletzung.md)). Zugleich die V1-Schnittstelle zur späteren Workflow-Engine: ein Workflow-Step startet einen Run und verwertet dessen strukturiertes Ergebnis.
- **Idempotenter Run-Start:** `startRun(definitionKey, input, trigger, idempotencyKey?)` — zweiter Aufruf mit gleichem Key liefert den existierenden Run zurück (Unique-Constraint auf `(definitionKey, idempotencyKey)`). Doppelte Zustellung (Webhooks, Queues, Cron-Retries) ist Alltag; Deduplizierung gehört in den Vertrag, nicht in jeden [Adapter](../glossary/adapter.md).
- **Scheduling gehört dem Host:** Das System stellt die Trigger-API `startRun(…)`; wer sie aufruft (Cron, Messenger, systemd-Timer), ist Host-Sache. Das `trigger`-Feld im Frontmatter ist Dokumentation/Seeding-Information für den Host-Scheduler — kein interner Scheduler.
- **Concurrency pro Definition:** `concurrency: { mode: skip | queue | parallel, max? }`, Default **`skip`** mit `run.skipped`-Event; umgesetzt über einen Run-Lock pro `(definition, scope)`.
- Sub-Agents als [Tool](../glossary/tool.md) mit `parentRunId` (→ Kap. 7); Stream-Multiplexing gemäß Kap. 11. Budget, Tiefe und Suspend-Verhalten gelten baumweit (→ Kap. 7); ein Orchestrator-Run ist die Wurzel seines Baums, ein A2A-Auftrag startet einen eigenen.
- Das E-Mail-Beispiel wird als **durchgespieltes Szenario** dokumentiert (Definition → Trigger → [Steps](../glossary/step.md) → Events → Audit). Hinweis: `email_read` trägt `returnsUntrustedContent` (Kap. 6) — externe Mail-Inhalte laufen durch den Daten-Envelope.


**eingehende Interoperabilität**

- **Das System ist MCP-Server, nicht nur MCP-Client:** Ein Endpunkt exponiert die freigegebenen [Actions](../glossary/action.md) als MCP-Tools für externe Hosts (Editor-Agents, Desktop-Clients) — mit den Rechten des authentifizierten Nutzers und Katalog-Stufen wie in Kap. 6 ([Outbound-Interop](../concepts/outbound-interop.md), [D-039](../decisions/D-039-mcp-server-und-a2a.md)).
- **A2A als weiterer Trigger:** Ein fremder [Agent](../glossary/agent.md) beauftragt unsere Runtime in natürlicher Sprache; der Run läuft normal — mit Audit, Limits, Approval und `caller: a2a`. A2A trifft die Runtime, MCP trifft die Tool-Ebene.
- **Eingehende Aufträge sind untrusted Input** und laufen durch den Daten-Envelope aus Kap. 6.
- **Öffentliche Web-Routen implizieren nie öffentliche Tool-Exposition** — beides sind getrennte Flags.

### Decision Log
- **Kein interner Scheduler:** Self-contained heißt „keine fremde Observability-Plattform nötig", nicht „alle Infrastruktur nachbauen"; ein Scheduler wäre Duplikat von Host-Bordmitteln.
- **`skip` als Concurrency-Default:** Für Cron-Szenarien ist ein übersprungener Lauf harmlos, ein parallel doppelt laufender E-Mail-Agent nicht. `queue`/`parallel` bleiben definierte Opt-ins.

- **Interop nur auf Basis der Parität:** Ohne eine gemeinsame Operationsschicht wäre jede zusätzliche Oberfläche eine weitere Implementierung derselben Fähigkeiten — genau der Zustand, den D-028 abschafft.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [outbound-interop](../concepts/outbound-interop.md)

**Entscheidungen (Warum so?):** [D-020](../decisions/D-020-kein-interner-scheduler.md) · [D-021](../decisions/D-021-skip-concurrency-default.md) · [D-039](../decisions/D-039-mcp-server-und-a2a.md) · [D-069](../decisions/D-069-resultschema-verletzung.md)

**Begriffe:** [trigger](../glossary/trigger.md)

**Im Guide:** [schritt-10](../guide/schritt-10-autonomer-agent.md) · [W12](../guide/module/w12-outbound-interop.md)
