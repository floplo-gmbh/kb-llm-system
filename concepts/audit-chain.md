---
id: concept:audit-chain
type: concept
title: Die Audit-Kette
description: Die Kette Run → Step → Call/ToolExecution, die jeden LLM-Vorgang lückenlos
  und replay-fähig aufzeichnet.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:run
- predicate: defines
  target: term:payload
- predicate: decided_in
  target: decision:D-001-audit-im-vertrag
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-02
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Die Audit-Kette

**Problem:** Ohne lückenlose Aufzeichnung ist jede LLM-Integration ein Blindflug — Debugging unmöglich, Kosten unerklärbar, Verantwortung nicht nachweisbar.

**Mechanismus:** Jeder Vorgang hinterlässt eine Kette [`Run`](../glossary/run.md) → [`Step`](../glossary/step.md) → `Call`/`ToolExecution`:

- Der **Run** trägt [Topic](../glossary/topic.md), [Subject](../glossary/subject.md), Status, Token-/Kostensummen.
- **Runtime-Runs** ordnen ihre Calls und Tool-Ausführungen unter Steps; **Single-Invocation-Runs** führen Calls direkt ([D-022](../decisions/D-022-single-invocation-runs.md)).
- Jeder **[Call](../glossary/call.md)** trägt `attempt` (Retries sichtbar), Token pro Roundtrip und [Payload](../glossary/payload.md)-Referenzen — byte-exakt im Wire-Format ([D-002](../decisions/D-002-payloads-byte-exakt.md)), Request **vor** dem Senden geschrieben.
- Der Zugang ist erzwungen, nicht konventionell: `auditContext` ist Pflichtparameter des Completion-Clients ([D-001](../decisions/D-001-audit-im-vertrag.md)).

**Garantien:** Kein unauditierter Pfad existiert; kein Zustand, in dem etwas gesendet wurde, wovon keine Spur existiert; Fehl-Runs sind gleichwertige Audit-Ereignisse (FAILED-Run mit Request-Payload und Fehlerklasse). **Reader/Replay ist Pflicht** — ein Audit ohne Rückweg ist unvollständig.

**Grenzen:** Payloads enthalten alles, auch Personenbezogenes — ihre Einsicht ist eine eigene, auditierte Berechtigung. Speicherung ist entkoppelt und austauschbar ([D-023](../decisions/D-023-payload-blob-empfehlung.md)); Modulzuordnung: [D-024](../decisions/D-024-kette-im-llm-modul.md).
