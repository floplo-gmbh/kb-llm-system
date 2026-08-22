---
id: concept:progressive-materialization
type: concept
title: Progressive Materialisierung
description: 'Undurchsichtige Inputs zuerst billig beschreiben, die teure Materialisierung
  wählt der Agent situativ und cachebar.'
maturity: final
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:attachment-pipeline
- predicate: uses
  target: concept:progressive-disclosure
- predicate: uses
  target: concept:tool-catalog-scaling
- predicate: decided_in
  target: decision:D-046-agent-entscheidet-verarbeitung
- predicate: specified_in
  target: blueprint:kap-09
- predicate: taught_in
  target: guide:modul-w3
status: stable
generated: { by: claude/opus-5, at: 2026-08-02 00:00:00+00:00 }
---

# Progressive Materialisierung

**Problem:** Ein System bekommt einen **undurchsichtigen Input** — eine hochgeladene Datei, eine URL, eine Tabelle, ein Repository. Was damit geschehen soll, hängt von der Absicht ab, und die kennt zum Zeitpunkt des Eintreffens niemand: Aus demselben PDF kann eine Zusammenfassung, eine Tabellenextraktion, ein Volltext-Index oder nur die Unterschriftsseite gebraucht werden. Wer vorab entscheidet, verarbeitet entweder zu viel (teuer, langsam, meist ungenutzt) oder das Falsche.

**Mechanismus — drei Stufen:**

1. **Ingest-Minimum, deterministisch und billig.** Beim Eintreffen wird nur beschrieben, was ohne LLM und ohne nennenswerte Kosten feststellbar ist: Typ, Umfang, Struktur, Verfügbarkeit. Diese Beschreibung reicht dem [Agent](../glossary/agent.md), um zu *entscheiden* — sie ist nie die Verarbeitung selbst.
2. **Der Agent wählt die Operation.** Für jede sinnvolle Materialisierung existiert ein [Tool](../glossary/tool.md); der Agent ruft situativ auf, was die Aufgabe verlangt. Lesende Materialisierungen deklarieren nur `reads` und kollidieren damit nie ([D-056](../decisions/D-056-parallelitaet-als-default.md)), mehrere Inputs laufen also gleichzeitig in einer Runde.
3. **Das Ergebnis wird zur wiederverwendbaren Repräsentation.** Materialisierungen sind gecacht — **der Schlüssel enthält Input-Identität *und* Operation**, nie nur den Input. Der zweite Agent, der dasselbe braucht, zahlt nichts; der zweite Agent, der etwas anderes braucht, bekommt nicht versehentlich das Falsche.

**Die Entscheidungsgrenze** ([D-046](../decisions/D-046-agent-entscheidet-verarbeitung.md)): Die **Pipeline entscheidet das *Wie*** — technische Fragen wie capability-gerechtes Einspeisen, Format, Transport. Der **Agent entscheidet das *Was*** — die Absicht. Beides zu vermischen führt entweder zu einem Agenten, der Provider-Capabilities kennen muss, oder zu einer Pipeline, die Absichten erraten muss.

**Anwendungsfälle:** Dateien ([Attachment-Pipeline](./attachment-pipeline.md), der ausführlichste Fall) · externe Ressourcen hinter einer URL (Content-Type und Titel billig, dann Volltext, strukturierte Daten oder Screenshot) · Datenzugriff (Schema billig, dann Stichprobe, Aggregat oder gezielte Abfrage — die Architekturantwort auf „Massenexport landet im Kontext") · Codebasen (Dateibaum billig, dann Lesen, Suchen oder Struktur-Parsing) · Suchergebnisse (Snippets billig, Volltext nur für relevante Treffer) · eingehende Aufträge und fremde [Threads](../glossary/thread.md) (Metadaten billig, Inhalt bei Bedarf).

**Die Musterfamilie** — dasselbe Prinzip auf drei Achsen:

| Achse | Katalogstufe (billig) | Materialisierung (teuer, auf Abruf) |
|---|---|---|
| **Wissen** ([progressive Offenlegung](./progressive-disclosure.md)) | [Skill](../glossary/skill.md)-Name und -Beschreibung | Skill-Körper via `load_skill` |
| **Fähigkeiten** ([Tool-Katalog-Skalierung](./tool-catalog-scaling.md)) | kompakter Standardkatalog | seltene Tools via `tool_search` |
| **Daten** (dieses Konzept) | Ingest-Minimum | Materialisierung via Verarbeitungs-Tool |

**Grenzen — zwei, die man kennen muss:**

- **Das Muster kostet eine Runde.** Schauen, entscheiden, verarbeiten. Wo die Absicht *immer dieselbe* ist (Rechnungseingang, Ausweis-Upload zur Verifikation), ist eager schlicht besser und bleibt die richtige Wahl. Progressive Materialisierung ist die Antwort auf **unbekannte Absicht**, nicht auf jeden Input.
- **Ohne Kostendeckel ist es gefährlich.** Ein Agent, der bei zehn PDFs zu je 200 Seiten „alles verarbeiten" beschließt, verbrennt ein Tagesbudget in einer Runde. Verarbeitungs-Tools brauchen deklarierte Limits (Umfang, Anzahl gleichzeitiger Materialisierungen); oberhalb greift das Approval-Prädikat ([D-034](../decisions/D-034-approval-praedikat.md)) — der Agent fragt, statt loszurechnen.

### Verknüpfte Knoten

**Entscheidung:** [D-046 — Agent entscheidet die Verarbeitung](../decisions/D-046-agent-entscheidet-verarbeitung.md)

**Konzepte:** [Attachment-Pipeline](./attachment-pipeline.md) · [Progressive Offenlegung](./progressive-disclosure.md) · [Tool-Katalog-Skalierung](./tool-catalog-scaling.md)

**Norm:** [Kapitel 9 — Attachments](../blueprint/09-attachments.md) · **Im Guide:** [W3](../guide/module/w3-attachments.md)
