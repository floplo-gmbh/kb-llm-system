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
- predicate: uses
  target: concept:progressive-materialization
- predicate: decided_in
  target: decision:D-046-agent-entscheidet-verarbeitung
- predicate: defines
  target: term:attachment
- predicate: taught_in
  target: guide:modul-w3
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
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
- **Lifecycle (Retention, Mandanten-Scoping, Verschlüsselung):** Anforderung analog Kap. 5, Umsetzung host-spezifisch (→ Kap. 16, #15).

**der Agent entscheidet die Verarbeitung**

„Lazy" beantwortet, *wann* verarbeitet wird. Offen blieb, *was* — OCR, Tabellenextraktion, Zusammenfassung, Transkription und Indexierung sind verschiedene Operationen, und welche gebraucht wird, hängt an der Absicht, die zum Upload-Zeitpunkt niemand kennt.

- **Entscheidungsgrenze:** Die **Pipeline entscheidet das *Wie*** (capability-gerechtes Einspeisen, Format, Transport, Cache — unverändert oben festgelegt). Der **Agent entscheidet das *Was*** (welche Materialisierung die Aufgabe verlangt) — [D-046](../decisions/D-046-agent-entscheidet-verarbeitung.md).
- **Ingest-Minimum:** Beim Eintreffen wird nur deterministisch und ohne LLM erhoben, was zur Entscheidung nötig ist — Typ, Umfang, Struktur, Textverfügbarkeit. Es ist die Grundlage der Entscheidung, nie die Verarbeitung selbst.
- **Materialisierungen sind Tools:** Für jede sinnvolle Verarbeitungsart existiert ein Tool (Textextraktion, Bildbeschreibung, Transkription, Tabellenextraktion, Zusammenfassung, Indexierung für die Wissensbasis). Sie sind lesend, ihr Geltungsbereich deklariert also nur `reads` (Kap. 6/7) — mehrere Dateien werden dadurch in einer Runde gleichzeitig bearbeitet. **Die Liste ist Grundausstattung, keine Vorgabe;** welche Verfahren dahinterstehen, ist Host-Sache (Checkliste #15).
- **Cache-Schlüssel = Attachment-Identität + Operation** (+ relevante Parameter). Ein Schlüssel allein über den Datei-Hash würde dem zweiten Aufrufer die Materialisierung des ersten unterschieben.
- **Kostendeckel ist Bestandteil, nicht Zusatz:** deklarierte Limits pro Verarbeitungs-Tool (Umfang, Anzahl gleichzeitiger Materialisierungen); oberhalb greift das Approval-Prädikat (Kap. 6).
- **Eager bleibt gültig:** Wo die Absicht immer dieselbe ist (Rechnungseingang, Ausweisprüfung), ist die feste Kette die bessere Wahl. Die Entscheidung gehört in die Agent-Definition.
- **Verallgemeinerung:** Dateien sind der ausführlichste, aber nicht der einzige Fall dieses Musters — siehe [Progressive Materialisierung](../concepts/progressive-materialization.md).

### Decision Log
- **Routing in der Pipeline statt beim Caller:** Caller (Adapter) sollen keine Provider-Capabilities kennen müssen; Modellwechsel mitten im [Thread](../glossary/thread.md) darf Attachments nicht brechen.
- **Nativ + Text koexistieren:** nativ ist qualitativ besser, aber teurer (Bild-Tokens in jeder Historien-Runde) und modellgebunden; die Text-Repräsentation ist der stabile Fallback und das Kompaktierungsziel.
- **Preprocessing-Runs:** Konsequenz aus Prinzip „Alles ist ein [Run](../glossary/run.md)" — Audit-Vollständigkeit schlägt Bequemlichkeit.
- **Lazy Default:** nie für Uploads zahlen, die nie befragt werden; Eager-Fälle (z. B. Dokumenten-Klassifikation bei Ingest) sind bewusste Opt-ins.
- **Absicht gehört ins Modell, Technik in die Pipeline:** Feste Verarbeitungsketten sind für den Regelfall zu teuer und für den Sonderfall falsch. Die Trennung nach *Wie* und *Was* ist die einzige Schnittstelle, die beide Seiten von Wissen entlastet, das sie nicht haben können.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [attachment-pipeline](../concepts/attachment-pipeline.md) · [progressive-materialization](../concepts/progressive-materialization.md)

**Entscheidungen (Warum so?):** [D-046](../decisions/D-046-agent-entscheidet-verarbeitung.md)

**Begriffe:** [attachment](../glossary/attachment.md)

**Im Guide:** [modul-w3](../guide/module/w3-attachments.md)
