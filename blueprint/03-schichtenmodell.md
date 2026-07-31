---
id: blueprint:kap-03
type: blueprint
title: Schichtenmodell & Modulschnitt
description: Definiert die Schichten des Systems, ihre Verantwortlichkeiten und die
  erlaubten Abhängigkeitsrichtungen (deterministisch prüfbar, z.
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:action-parity
- predicate: uses
  target: concept:outbound-interop
- predicate: uses
  target: concept:event-routing-policy
- predicate: decided_in
  target: decision:D-025-events-als-querschnitt
- predicate: defines
  target: term:adapter
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.0.0
---

## 3. Schichtenmodell & Modulschnitt

### Zweck
Definiert die Schichten des Systems, ihre Verantwortlichkeiten und die erlaubten Abhängigkeitsrichtungen (deterministisch prüfbar, z. B. via Deptrac/dependency-cruiser).

### Festgelegt

```
L5  Frontend            (Markdown-Streaming, Part-Renderer, UI-Renderer)
L4  Adapter             (Chat | Background/Cron | Orchestrator | CLI)
L3  Agent-Runtime       (Loop, Steps, Resume, Cancellation, Context Processors, Working Memory)
L2  Tools               (Registry, Tool-Kontext, MCP-Gateway, Tool-Interception-Mechanismus)
L1  Llm                 (Invocation, Parametermodell, Retry, Audit, Token/Kosten, Payloads)
SK  Shared Kernel       (Event-Envelope, Event-Bus-Vertrag, Basistypen)
```

- Abhängigkeiten zeigen **strikt nach unten**; untere Schichten kennen obere nicht. Alle Schichten dürfen den Shared Kernel nutzen.
- **Audit liegt in L1** — Teil des Vertrags der [Invocation](../glossary/invocation.md), kein optionaler Aspekt; es gibt keinen unauditierteren Pfad. Tool-Logs werden von L3 *geschrieben* (nur die Runtime weiß, wann ein [Tool](../glossary/tool.md) läuft), das *Schema* liegt in L1.
- **Events sind der einzige sanktionierte Querschnitt:** **Jede Schicht emittiert Events** — dezentral emittiert, zentral gesammelt/dispatcht. Namensräume pro Schicht: L1 `call.*`, L2 `tool_call.*` (inkl. Tool-eigener Progress-Events via Tool-Kontext), L3 `run.*` / `step.*`, L4 `message.*` / `ui.*`. Event-Envelope und Bus-Vertrag liegen im **Shared Kernel**, damit L1 keine L3-Begriffe kennen muss. Transport (SSE, Persistenz) liegt in L4 (→ Kap. 11).
- **[Context Processors](../glossary/context-processor.md) und [Working Memory](../glossary/working-memory.md) liegen in L3** — ohne die Loop bedeutungslos; keine eigene Schicht.
- **Workflow-Engine ist V2** mit definierter V1-Schnittstelle: Ein Workflow-Step kann einen Agent-Run starten und auf `run.completed` warten. Mehr nicht.
- **Tool-Interception generisch in L2**, Generative-UI-Semantik (`render_*`, `ui.*`) definiert der Chat-Adapter in L4. L2 bleibt chat-frei.


#### Ergänzung v2.1 — die Operationsschicht (L2a)

- Zwischen L2 (Tools) und der Host-Anwendung liegt die **Action-/Operationsschicht**: die Menge der Anwendungsoperationen mit Schema, Verhaltens- und [Exposure Flags](../glossary/exposure-flag.md). Die Tool-Registry (L2) **projiziert** daraus die Tool-Liste; sie erfindet keine Fähigkeiten mehr ([Action-Parität](../concepts/action-parity.md)).
- Abhängigkeitsrichtung bleibt gewahrt: Die Operationsschicht kennt L1 (für eigene LLM-Aufrufe), aber nie die Runtime. Die Runtime kennt Tools, nicht [Actions](../glossary/action.md).
- Neue Oberflächen (MCP-Server, A2A) hängen an der Operationsschicht bzw. an L4 — nie an der Runtime ([Outbound-Interop](../concepts/outbound-interop.md)).

### Decision Log
- **Audit in L1 statt Querschicht:** Audit ist Vertragsbestandteil der Invocation; das Decorator-Muster bestätigt die Machbarkeit.
- **Events als Querschnitt mit Shared Kernel:** Jede Schicht muss beobachtbar sein (auch reine Task-Runs ohne Agent-Loop und einzelne Tools); ein gemeinsamer Envelope-Vertrag verhindert, dass L1 von Runtime-Konzepten abhängt.
- **Keine eigene Memory-/Prozessor-Schicht:** vermeidet Architektur-Theater; Dokumentstruktur ≠ Schichtstruktur.
- **[Workflows](../glossary/workflow.md) V2:** realer Bedarf (Cron → ein Agent-Run) ist ohne Workflow-Syntax abgedeckt; volle Engine würde den Plan verdoppeln und braucht eine stabile Runtime als Basis.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [event-routing-policy](../concepts/event-routing-policy.md)

**Entscheidungen (Warum so?):** [D-025](../decisions/D-025-events-als-querschnitt.md)

**Begriffe:** [adapter](../glossary/adapter.md)

**v2.1:** [action-parity](../concepts/action-parity.md) · [outbound-interop](../concepts/outbound-interop.md)
