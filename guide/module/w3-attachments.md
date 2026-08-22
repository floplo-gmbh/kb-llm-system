---
id: guide:modul-w3
type: guide
title: W3 — Attachments & Multimodalität
description: Upload, Repräsentations-Pipeline und capability-geroutete Einspeisung
  von Dateien.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-08
- predicate: uses
  target: concept:attachment-pipeline
- predicate: uses
  target: concept:progressive-materialization
- predicate: decided_in
  target: decision:D-046-agent-entscheidet-verarbeitung
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
modul: W3
serie: LLM-System von Grund auf
voraussetzung: Schritt 8 (W3.10 zusätzlich Schritt 9)
---

# Wahlmodul W3 — Attachments & Multimodalität

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

„Kannst du dir dieses PDF anschauen?" — dein Chat kann es nicht. Und der E-Mail-Agent (Schritt 10) wird Anhänge bekommen. Payoff: Dateien rein (Upload, Anhang) und raus (erzeugte Artefakte), capability-geroutet, ohne unauditiertes Preprocessing — und der [Agent](../../glossary/agent.md) entscheidet situativ, *welche* Materialisierung gebraucht wird ([Progressive Materialisierung](../../concepts/progressive-materialization.md)).

## Bauplan

Mechanik: [Attachment-Pipeline](../../concepts/attachment-pipeline.md). Reihenfolge:

1. **Storage + Entities:** `Attachment` + `AttachmentRepresentation` (Hash-gecacht), Storage hinter Port (analog PayloadStore; Checkliste #15).
2. **Upload-UX:** [Attachments](../../glossary/attachment.md) als Parts an der User-Message; Limits (Größe/Anzahl/Typen) pro Definition.
3. **Capability-Routing:** nativer Content-Part, wenn das Modell kann (Katalog!), sonst Text-Repräsentation. Routing in der Pipeline, nie im [Caller](../../glossary/caller.md).
4. **Preprocessing:** deterministisch (pdftotext) = Metadaten; LLM-basiert (Bildbeschreibung) = eigene Runs ([Topic](../../glossary/topic.md) `attachment_description`, `fast`). **Lazy default.**
5. **Output-Seite:** Message-Part `file` + Event `attachment.created` für Agent-Artefakte.
6. **Ingest-Minimum** erheben: Typ, Umfang, Struktur, Textverfügbarkeit — deterministisch, ohne LLM. Das ist die Entscheidungsgrundlage des Agenten, nicht die Verarbeitung.
7. **Materialisierungs-Tools** bereitstellen (Textextraktion, Bildbeschreibung, Transkription, Tabellenextraktion, Zusammenfassung, Indexierung): lesend (Geltungsbereich nur `reads`, damit nie kollidierend), jeweils mit deklariertem Umfangslimit. Der Agent wählt situativ ([D-046](../../decisions/D-046-agent-entscheidet-verarbeitung.md)).
8. **Cache-Schlüssel prüfen:** Identität **plus Operation** — sonst bekommt der zweite Aufrufer die Materialisierung des ersten.
9. **Kostendeckel:** oberhalb der Limits greift das Approval-Prädikat ([D-034](../../decisions/D-034-approval-praedikat.md)) statt stiller Verarbeitung.

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W3.1 | Routing entscheidet die Pipeline anhand des Modellkatalogs; Caller kennen keine Capabilities | Code-Inspektion + Test mit zwei Modellen (vision/kein vision) | ja |
| W3.2 | Repräsentationen sind Hash-gecacht — zweite Verwendung ohne Neuverarbeitung | Doppel-Upload-Test | ja |
| W3.3 | LLM-Preprocessing läuft als eigener [Run](../../glossary/run.md); deterministische Schritte nicht | `run:list` nach PDF- und Bild-Upload | ja |
| W3.4 | Lazy default: Upload ohne Frage erzeugt keine Preprocessing-Runs | Upload-Test ohne Folgefrage | ja |
| W3.5 | Vom [Agent](../../glossary/agent.md) erzeugte Dateien erscheinen als `file`-Part + `attachment.created` | [Tool](../../glossary/tool.md) mit Dateierzeugung testen | ja |
| W3.6 | Ingest-Minimum ist deterministisch und LLM-frei | Upload-Test: Merkmale erhoben, kein Run erzeugt | ja |
| W3.7 | Der Agent wählt die Materialisierung über Tools; es existiert **keine** feste Verarbeitungskette pro Dateityp — es sei denn, die [Agent-Definition](../../glossary/agent-definition.md) erklärt eager ausdrücklich | Code-Analyse + zwei Testläufe mit derselben Datei und verschiedenen Aufgaben: verschiedene Materialisierungen | ja |
| W3.8 | Mehrere Dateien werden in einer Runde parallel materialisiert (lesender Geltungsbereich, keine Kollision) | Testlauf mit drei Dateien; Step-Timeline prüfen | ja |
| W3.9 | Cache-Schlüssel enthält Operation, nicht nur Input-Identität | Dieselbe Datei mit zwei Operationen: zwei Cache-Einträge, korrekte Ergebnisse | ja |
| W3.10 | Umfangslimits greifen; oberhalb wird Freigabe verlangt statt still verarbeitet | Testlauf mit übergroßem Dokument | ja |
