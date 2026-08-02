---
id: concept:attachment-pipeline
type: concept
title: Attachment-Pipeline
description: 'Dateien als First-Class-Konzept: Repräsentationen, capability-geroutete
  Einspeisung, Preprocessing als eigene Runs.'
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:attachment
- predicate: uses
  target: concept:progressive-materialization
- predicate: decided_in
  target: decision:D-046-agent-entscheidet-verarbeitung
- predicate: specified_in
  target: blueprint:kap-09
- predicate: taught_in
  target: guide:modul-w3
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Attachment-Pipeline

**Problem:** Dateien (Bilder, PDFs, Audio) müssen ins LLM — aber Modelle können unterschiedlich viel, native Einspeisung ist teuer und modellgebunden, und Preprocessing darf weder unauditiert noch verschwenderisch sein.

**Mechanismus:**

1. **Repräsentationsmodell:** [Attachment](../glossary/attachment.md) = Original + n abgeleitete Repräsentationen (`extracted_text`, `description`, `transcript`, `thumbnail`), Hash-basiert gecacht — einmal verarbeiten, überall wiederverwenden.
2. **Capability-geroutete Einspeisung:** nativer Multimodal-Pass-through (Content-Part), wenn das Modell es kann — sonst Text-Repräsentation. **Die Pipeline entscheidet anhand des Modellkatalogs, nicht der [Caller](../glossary/caller.md)**; L1 prüft nur Capabilities.
3. **Koexistenz:** Der [Context Processor](../glossary/context-processor.md) darf in älteren Nachrichten native Parts durch die Text-Repräsentation ersetzen (Kosten- und Modellwechsel-Robustheit).
4. **Preprocessing:** LLM-basierte Schritte (Bildbeschreibung) sind selbst [Runs](../glossary/run.md) ([Topic](../glossary/topic.md) `attachment_description`, `fast`-Tier) — kein unauditierter Verbrauch; deterministische Schritte (pdftotext, ffmpeg) sind nur Metadaten. **Lazy als Default** — nie für Uploads zahlen, die nie befragt werden.
5. **Output symmetrisch:** Vom [Agent](../glossary/agent.md) erzeugte Artefakte sind dasselbe Konzept — Message-Part `file` + Event `attachment.created`.
6. **Was vs. Wie (v2.3):** Die Pipeline entscheidet das *Wie* der Einspeisung; welche Materialisierung gebraucht wird, entscheidet der Agent situativ über [Tools](../glossary/tool.md) ([Progressive Materialisierung](./progressive-materialization.md), [D-046](../decisions/D-046-agent-entscheidet-verarbeitung.md)).

**Grenzen:** Kontextbudget großer Dokumente löst die Pipeline nicht allein — Zusammenspiel mit [Kompaktierung](./context-compaction.md) und Dateisuche-Tool.
