---
id: guide:schritt-04
type: guide
title: Schritt 4 — Das LLM als Funktion
description: 'Structured Output über die Strategiekette: typisierte Rückgabewerte
  statt Prosa-Parsing.'
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-03
- predicate: uses
  target: concept:json-schema-strategiekette
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
schritt: 4
serie: LLM-System von Grund auf
voraussetzung: Schritt 3
blueprint-kapitel: 4
---

# Schritt 4 — Das LLM als Funktion

## 1. Ausgangslage & Schmerz

Du willst das LLM für echte Systemaufgaben nutzen — Dokumente klassifizieren, Daten extrahieren, Entscheidungen strukturiert begründen. Aber `complete()` liefert Prosa, und Prosa parsen heißt: Regex-Gefrickel, „das Modell hat diesmal eine Einleitung davorgeschrieben", stillschweigend kaputte Downstream-Daten. Ein LLM, dessen Output man nicht typisieren kann, ist keine Funktion — es ist ein Orakel.

## 2. Ziel dieses Schritts

Am Ende akzeptiert `complete()` ein `responseSchema` und liefert garantiert ein validiertes `structured`-Feld — oder einen `SchemaValidationError`. Als Beweis baust du die erste echte Anwendung: einen **Dokument-Klassifikator** als eigenständigen Konsumenten. Payoff: `result.structured.category` ist ein typisierter Zugriff, kein Parsing-Gebet.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| Structured Output | schema-erzwungenes JSON als Antwortform | Kap. 4 |
| Strategie-Kette | nativ → Tool-Trick → Prompt+Retry — [Konzept](../concepts/json-schema-strategiekette.md) | Kap. 4 |

## 4. Architektur dieses Schritts

**a) Der Vertrag wächst minimal:** `options.responseSchema?: JsonSchema`; das Result bekommt `structured?: object`, und `finishReason` bleibt unangetastet. Keine neue Methode — Structured Output ist eine Option, kein anderer Aufruf.

**b) Die [Strategie-Kette](../concepts/json-schema-strategiekette.md)**, ausgewählt per Capability-Flag aus dem Katalog (Schritt 3):

```
if model.capabilities.json_schema:   nativ (response_format)
elif model.capabilities.tools:       Tool-Trick (erzwungener Single-Tool-Call, Schema = Parameter)
else:                                Prompt-Anweisung + Feedback-Retry (max N)
```

**c) Lokal validiert wird immer** — auch bei nativem Support. Validierungsfehler bei Stufe 1/2 → begrenzter Feedback-Retry (Fehlertext als Zusatz-Message); erschöpft → `SchemaValidationError`. Jeder Versuch ist ein `LlmCall` mit eigenem `attempt` — dein Schritt-3-Audit trägt das bereits.

**d) Der erste echte Konsument:** ein `DocumentClassifier` (oder was zu deiner Domäne passt) — [Topic](../glossary/topic.md) `classification`, [Subject](../glossary/subject.md) = das klassifizierte Objekt, `responseSchema = { category: enum, confidence: number, reasoning: string }`. Bewusst als *eigenständiges Modul außerhalb von Llm* gebaut: Er ist der Testfall, dass dein L1 als Fundament für Fachlogik taugt.

## 5. Datenmodell-Delta

Klein: `LlmCall.responseFormatJsonSchema?` (welches Schema wirkte — Audit-Vollständigkeit) und `LlmCall.schemaStrategy? (native|tool_trick|prompt)`.

## 6. Was du bewusst NICHT baust

- **Kein Streaming von partiellem JSON** → V2 (Blueprint Kap. 4).
- **Keine Tool-Ausführung** → Schritt 7. Der Tool-Trick *erzwingt* einen Tool-Call als Transportform — ausgeführt wird nichts; das Result wird direkt aus den Argumenten gelesen. Diese Unterscheidung ist wichtig und gehört verstanden.
- **Kein Schema-Registry/Versionierung** — Schemas sind Caller-Sache; das Audit hält fest, welches wirkte.

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| — | JSON-Schema-Validator | Etablierte Bibliothek der Zielsprache; Draft-Kompatibilität mit dem, was deine [Provider](../glossary/provider.md) akzeptieren. |
| — | Default für N (Feedback-Retries) | 2–3 ist üblich; konfigurierbar, im Audit sichtbar. |

## 8. Definition of Done — der manuelle Beweis

```
$ llm:classify --file demo-rechnung.txt
{ "category": "invoice", "confidence": 0.94, "reasoning": "…" }

$ llm:run:show <runId>
… schemaStrategy=native · attempt=1 · structured validiert
```

Gegentest: dasselbe gegen ein Modell ohne `json_schema`-Capability → `schemaStrategy=tool_trick`, identisches typisiertes Ergebnis. Und: absichtlich unerfüllbares Schema (widersprüchliche Constraints) → nach N Versuchen sauberer `SchemaValidationError`, alle Versuche im Audit.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 4.1 | `responseSchema` ist Option von `complete()`, keine eigene Methode | Signaturanalyse | ja |
| 4.2 | Strategie-Auswahl erfolgt über Capability-Flags des Katalogs | Code-Inspektion: keine Provider-Namen in der Auswahl-Logik, nur Capabilities | ja |
| 4.3 | Alle drei Stufen sind implementiert und erreichbar | Je ein Testlauf pro Stufe (Modelle mit passenden Capabilities bzw. Flags simulieren) | ja |
| 4.4 | **Lokale Validierung läuft immer** — auch bei nativer Stufe | Code-Inspektion: Validator im Pfad aller drei Stufen | ja |
| 4.5 | Vertrag hält: validiertes `structured` oder `SchemaValidationError` — nie unvalidiertes JSON | Testlauf mit unerfüllbarem Schema → Fehler nach N Versuchen; alle Versuche als Calls mit `attempt` im Audit | ja |
| 4.6 | Audit trägt `responseFormatJsonSchema` + `schemaStrategy` am [Call](../glossary/call.md) | `run:show` nach Testlauf | ja |
| 4.7 | Der Klassifikator lebt außerhalb des Llm-Moduls und nutzt ausschließlich `complete()` | Import-Analyse: kein Adapter-/Wire-Zugriff im Klassifikator | ja |
| 4.8 | **Negativ:** Der Tool-Trick führt nichts aus | Code-Inspektion: kein Tool-Dispatching in Stufe 2 | ja |

## 10. Entscheidungen dieses Schritts — und warum

**Option statt Methode.** Ein `completeStructured()` würde die Oberfläche verdoppeln und Konsumenten zur Doppel-Migration zwingen, sobald sie Schema nachrüsten. Details: Blueprint Kap. 4, Decision Log.

**Immer lokal validieren.** Provider-Strict-Modes sind Qualitätsoptimierung, nicht Vertragsgrundlage — der Vertrag deines Clients darf nicht davon abhängen, bei wem der Request landete ([D-004](../decisions/D-004-schema-strategiekette.md)).

**Der Klassifikator ist Architektur-Beweis, nicht Beispiel-Deko.** Er erzwingt die Frage „reicht L1 als Fundament?" — und beantwortet nebenbei, wie sich Single-Invocation-Konsumenten anfühlen: dünn, ohne Loop, voll auditiert ([D-022](../decisions/D-022-single-invocation-runs.md)).

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| Strategie-Kette, Result-Vertrag, Fehlerklasse | Kap. 4 |
| Single-Invocation-Runs | Kap. 5 |

## 12. Ausblick

Typisierte Antworten, mehrere Provider, volle Kostenkontrolle — aber alles blockierend: Der Nutzer starrt sekundenlang auf nichts. **Schritt 5: Es tippt** bringt `stream()`, normalisierte Deltas (inklusive Thinking) und die erste Live-Seite im Browser.
