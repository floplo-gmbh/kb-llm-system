---
id: blueprint:kap-09
type: blueprint
title: 'Input-Pipeline: Attachments & Multimodalität'
description: 'Dateien als Input (Chat-Upload, E-Mail-Anhänge bei Background-Agents)
  und Output (vom Agent erzeugte Artefakte): Speicherung, Preprocessing, Einspeisung
  in den LLM-Kontext, capabil…'
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:attachment-pipeline
- predicate: defines
  target: term:attachment
- predicate: taught_in
  target: guide:modul-w3
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.0.0
---

## 9. Input-Pipeline: Attachments & Multimodalität

### Zweck
Dateien als Input (Chat-Upload, E-Mail-Anhänge bei Background-Agents) und Output (vom [Agent](../glossary/agent.md) erzeugte Artefakte): Speicherung, Preprocessing, Einspeisung in den LLM-Kontext, capability-abhängiges Routing.

### Festgelegt
- Attachments sind ein **First-Class-Konzept** im Glossar und betreffen Input- wie Output-Seite symmetrisch.
- **Zwei Einspeisungspfade, capability-geroutet:** nativer Multimodal-Pass-through (Content-Part im MessageBag, wenn das Modell `vision`/`audio`/`pdf` kann) oder Text-Repräsentation aus Preprocessing (OCR, Transkription, Bildbeschreibung). Das **Routing entscheidet die Pipeline anhand des Modellkatalogs**, nicht der [Caller](../glossary/caller.md).
- **Beide Repräsentationen können koexistieren:** Der [Context Processor](../glossary/context-processor.md) (Kap. 8) darf in älteren Nachrichten native Parts durch die Text-Repräsentation ersetzen (Kosten- und Modellwechsel-Robustheit).
- **Repräsentationsmodell:** Attachment = Original + n abgeleitete Repräsentationen (`extracted_text`, `description`, `transcript`, `thumbnail`), Hash-basiert gecacht — einmal verarbeiten, überall wiederverwenden.
- **LLM-basiertes Preprocessing sind selbst Runs** (eigenes [Topic](../glossary/topic.md), z. B. `attachment_description`) — kein unauditierter LLM-Verbrauch. Deterministische Schritte (pdftotext, ffmpeg) sind keine Runs, nur Verarbeitungsmetadaten am Attachment.
- **Lazy als Default, eager als Konfigurationsoption** pro [Adapter](../glossary/adapter.md)/[Agent-Definition](../glossary/agent-definition.md): Preprocessing beim ersten Bedarf, nicht beim Upload.
- **Output-Seite:** Vom Agent/[Tool](../glossary/tool.md) erzeugte Artefakte nutzen dasselbe Attachment-Konzept — referenziert über Message-Part `file` und Event `attachment.created`.
- **Lifecycle (Retention, Mandanten-Scoping, Verschlüsselung):** Anforderung analog Kap. 5, Umsetzung host-spezifisch (→ Kap. 15, #15).

### Decision Log
- **Routing in der Pipeline statt beim Caller:** Caller (Adapter) sollen keine Provider-Capabilities kennen müssen; Modellwechsel mitten im [Thread](../glossary/thread.md) darf Attachments nicht brechen.
- **Nativ + Text koexistieren:** nativ ist qualitativ besser, aber teurer (Bild-Tokens in jeder Historien-Runde) und modellgebunden; die Text-Repräsentation ist der stabile Fallback und das Kompaktierungsziel.
- **Preprocessing-Runs:** Konsequenz aus Prinzip „Alles ist ein [Run](../glossary/run.md)" — Audit-Vollständigkeit schlägt Bequemlichkeit.
- **Lazy Default:** nie für Uploads zahlen, die nie befragt werden; Eager-Fälle (z. B. Dokumenten-Klassifikation bei Ingest) sind bewusste Opt-ins.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [attachment-pipeline](../concepts/attachment-pipeline.md)

**Begriffe:** [attachment](../glossary/attachment.md)

**Im Guide:** [modul-w3](../guide/module/w3-attachments.md)
