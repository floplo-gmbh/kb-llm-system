---
id: decision:D-046-agent-entscheidet-verarbeitung
type: decision
title: Der Agent entscheidet die Verarbeitung, die Pipeline die Einspeisung
description: Der Agent entscheidet die Verarbeitung, die Pipeline die Einspeisung
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:progressive-materialization
- predicate: constrains
  target: concept:attachment-pipeline
- predicate: specified_in
  target: blueprint:kap-09
- predicate: taught_in
  target: guide:modul-w3
status: stable
generated: { by: claude/opus-5, at: 2026-08-02 00:00:00+00:00 }
---

# D-046 — Der Agent entscheidet die Verarbeitung, die Pipeline die Einspeisung

## Kontext

Kap. 9 legte fest, dass die Pipeline die Einspeisung von [Attachments](../glossary/attachment.md) anhand des Modellkatalogs routet, und dass Preprocessing lazy erfolgt. „Lazy" beantwortet aber nur das **Wann** (beim ersten Bedarf), nicht das **Was**: OCR, Tabellenextraktion, Zusammenfassung, Transkription und Volltext-Indexierung sind verschiedene Operationen mit verschiedenen Kosten — und welche gebraucht wird, hängt an der Absicht des Nutzers, die zum Upload-Zeitpunkt niemand kennt.

In der Praxis führt das zu fest verdrahteten Ketten („jedes PDF durch OCR und Chunking"), die für den Regelfall zu teuer und für den Sonderfall falsch sind.

## Alternativen

1. **Feste Verarbeitungskette pro Dateityp** — vorhersehbar, aber verarbeitet meist zu viel und trotzdem gelegentlich das Falsche; jede neue Absicht erzwingt eine Codeänderung.
2. **Konfigurierbare Ketten pro [Agent-Definition](../glossary/agent-definition.md)** — verschiebt das Problem in die Konfiguration; die Absicht variiert *innerhalb* einer Definition (derselbe Chatbot bekommt Verträge, Screenshots und Tabellen).
3. **Der [Agent](../glossary/agent.md) wählt die Operation über [Tools](../glossary/tool.md)**, auf Basis einer billigen, deterministischen Beschreibung des Inputs.

## Entscheidung

Variante 3, mit einer klaren Grenze:

- **Die Pipeline entscheidet das *Wie*.** Capability-gerechtes Einspeisen, Formatwahl, Transport, Cache — technische Fragen, die der Agent nicht kennen soll (Kap. 9 bleibt unverändert gültig).
- **Der Agent entscheidet das *Was*.** Welche Materialisierung eine Aufgabe verlangt, ist eine Absichtsfrage und gehört ins Modell.
- **Ingest-Minimum als Grundlage:** deterministisch feststellbare Merkmale (Typ, Umfang, Struktur, Textverfügbarkeit) werden beim Eintreffen erhoben — ohne LLM, ohne nennenswerte Kosten. Ohne diese Beschreibung könnte der Agent nur raten.
- **Materialisierungen sind Tools**, lesend — ihr Geltungsbereich deklariert nur `reads` und kollidiert damit nie ([D-056](./D-056-parallelitaet-als-default.md)); mehrere Inputs werden in einer Runde gleichzeitig bearbeitet.
- **Kostendeckel ist Teil der Entscheidung, nicht Zusatz:** deklarierte Limits pro Verarbeitungs-Tool (Umfang, Anzahl gleichzeitiger Materialisierungen); oberhalb greift das Approval-Prädikat ([D-034](./D-034-approval-praedikat.md)).
- **Cache-Schlüssel = Input-Identität + Operation** (+ relevante Parameter). Ein Schlüssel nur über den Datei-Hash würde dem zweiten Aufrufer die Materialisierung des ersten unterschieben.

## Konsequenzen

- Positiv: Es wird verarbeitet, was gebraucht wird — nicht mehr und nicht das Falsche. Neue Verarbeitungsarten kommen als Tool hinzu, ohne dass eine Kette umgebaut wird. Der Cache macht wiederholte Zugriffe kostenlos.
- Negativ: **Das Muster kostet eine Runde** (schauen, entscheiden, verarbeiten). Wo die Absicht immer dieselbe ist, bleibt eager die richtige Wahl — beides ist plan-konform, die Wahl gehört in die Agent-Definition.
- Negativ: Ein weiterer Ort, an dem Modellqualität durchschlägt — wählt der Agent schlecht, wird falsch materialisiert. Gegenmittel sind gute Tool-Beschreibungen und das Eval-Gate ([D-038](./D-038-eval-gate-in-ci.md)).
- Verallgemeinert: Dateien sind nur der erste Fall; dasselbe Muster trägt URLs, Datenzugriff, Codebasen und Suchergebnisse ([Progressive Materialisierung](../concepts/progressive-materialization.md)).

### Verknüpfte Knoten

**Konzept:** [Progressive Materialisierung](../concepts/progressive-materialization.md) · [Attachment-Pipeline](../concepts/attachment-pipeline.md)

**Norm:** [Kapitel 9](../blueprint/09-attachments.md) · **Im Guide:** [W3](../guide/module/w3-attachments.md)
