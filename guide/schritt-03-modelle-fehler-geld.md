---
id: guide:schritt-03
type: guide
title: Schritt 3 — Modelle, Fehler & Geld
description: Modellkatalog, zweiter Provider samt SPI, Retry-Wrapper und Kosten in
  Euro pro Call.
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-02
- predicate: uses
  target: concept:provider-spi
- predicate: uses
  target: concept:parameter-modell
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
schritt: 3
serie: LLM-System von Grund auf
voraussetzung: Schritt 2
blueprint-kapitel: 4, 5
---

# Schritt 3 — Modelle, Fehler & Geld

## 1. Ausgangslage & Schmerz

Drei Schmerzen auf einmal, und sie hängen zusammen. Erstens: Du hängst an *einem* [Provider](../glossary/provider.md) — fällt er aus oder ändert die Preise, hast du nichts. Zweitens: Ein 429 (Rate Limit) wirft deinen Aufruf hart mit `TransientError` raus, obwohl „kurz warten und nochmal" die richtige Antwort wäre. Drittens: Dein Audit zählt Tokens, aber Tokens bezahlen keine Rechnung — *was kostet das alles in Euro?*

## 2. Ziel dieses Schritts

Am Ende existiert ein **Modellkatalog** mit Capabilities und Preisen, ein **zweiter Provider-Adapter** (der Beweis, dass die Abstraktion trägt — und die Geburtsstunde der SPI), ein **Retry-Wrapper** auf sauberer Fehlertaxonomie, und **jeder [Call](../glossary/call.md) trägt seine Kosten in Mikro-Cent**. Payoff: `llm:run:show` zeigt dir auf den Cent, was ein Aufruf gekostet hat — bei jedem Provider.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| [Pricing](../glossary/pricing.md) | zeitversionierte Preiszeile pro Modell (`validFrom`) | Kap. 5 |
| Capability | Flag am Katalogmodell: was kann es (`tools`, `json_schema`, `vision`, …) | Kap. 4 |
| Provider-SPI | die sechs Pflichten jedes Adapters — [Konzept](../concepts/provider-spi.md) | Kap. 4 |
| Fehlertaxonomie | `Transient` / `Permanent` / `ContentFilter` / `SchemaValidation` | Kap. 4 |

## 4. Architektur dieses Schritts

**a) Modellkatalog** — bisher war `ModelRef` nur ein Wertobjekt; jetzt bekommt es einen Katalog dahinter:

```
LlmProvider { key, name, endpointConfig }   // inkl. maxConcurrent: Provider-Default der Kappe (D-055)
LlmModel    { providerKey, modelId, capabilities: {tools, json_schema, thinking, vision, audio}, contextLength, status, maxConcurrent? }   // optionaler Override
LlmModelEndpoint { providerKey, modelId, endpointSlug, capabilities?, quantization?, maxConcurrent?, status }   // Endpoint-Override, bei Direktanbindung leer
LlmPricing  { modelRef, endpointSlug?, validFrom, inputPerMTok, outputPerMTok }   // endpointSlug null = gilt für alle Endpoints des Modells
```

Der Client löst jeden Request gegen den Katalog auf: unbekanntes Modell → `PermanentError`; die Capabilities werden ab Schritt 4/5/7 zu Prüfpunkten. Bei Aggregatoren hängen Capabilities und Quantisierung am [Endpoint](../glossary/endpoint.md) — die Auflösung läuft **Endpoint-Override → Modell-Wert → Provider-Default**. Befüllung per Seed (YAML/Code) — Pflege ist Betriebsaufgabe (Checkliste #19).

`maxConcurrent` ist der **ausdrückliche Sonderfall**: Die Kappe ist Betriebspolitik (Konto, Tarif), keine Capability, und ihre Auflösung hängt vom Routing-Modus ab. Bei `routingMode: hard` steht der Endpoint vor dem Call fest — dann gilt Endpoint-Override → Modell-Wert → Provider-Default → **1** und der Limiter keyt auf `(ModelRef, Endpoint)`. In allen anderen Routing-Modi bleibt es bei Modell-Override → Provider-Default → **1** mit Keying nach `ModelRef` — nicht weil das genauer wäre, sondern weil der Endpoint zum Entscheidungszeitpunkt nicht feststeht ([D-055](../decisions/D-055-concurrency-kappe-pro-modell.md), [D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)). Konsumiert wird die Kappe von einem Limiter **an der Ressource**, den die Loop aus Schritt 7 gar nicht kennt.

**b) Der zweite Provider — und damit die SPI.** Mit einem [Adapter](../glossary/adapter.md) ist „provider-abstrakt" eine Behauptung; mit zweien ist es ein Vertrag. Extrahiere aus deinem Schritt-1-Adapter die [sechs SPI-Pflichten](../concepts/provider-spi.md) als explizite Schnittstelle: Request-Mapping, Sync-Parsing, Stream-Parsing (Platzhalter bis Schritt 5), Usage-Extraktion, Fehler-Mapping, Capability-Deklaration. Der zweite Adapter implementiert nur diese Schnittstelle — wenn dabei Provider-Wissen außerhalb des Adapters nötig wird, ist die Naht undicht.

**c) Fehlertaxonomie + Retry-Wrapper.** Die zwei Klassen aus Schritt 1 werden vier (`ContentFilterError` und `SchemaValidationError` kommen als Typen dazu; Konsumenten folgen in Schritt 4/6). Der Retry-Wrapper legt sich **um** die Invocation und behandelt **genau** `TransientError`: exponentielles Backoff, Respekt für `Retry-After`, maxAttempts. Jeder Versuch ist ein eigener `LlmCall` mit hochgezähltem `attempt` — dein Audit zeigt Retries jetzt, statt sie zu verstecken.

**d) Kosten.** Beim Finalisieren jedes Calls: Preiszeile mit `validFrom <= callZeitpunkt` suchen, `cost = in*inputPerMTok + out*outputPerMTok` in Mikro-Währungseinheiten, Summe am [Run](../glossary/run.md). Kein Float für Geld. Dazu die Tagesaggregation `LlmUsageDaily (date, topic, model, tokens, cost)` — per Aggregation über `run.completed`.

## 5. Datenmodell-Delta

Neu: `LlmProvider`, `LlmModel`, `LlmPricing`, `LlmUsageDaily`. Erweitert: `LlmCall.cost`, `LlmRun.costTotal`; `attempt` wird jetzt real benutzt. Bei Aggregator-Providern trägt der Call zusätzlich den beobachteten [Endpoint](../glossary/endpoint.md) — `servedEndpoint`, `servedModelId`, `servedQuantization`, `providerGenerationId`, `routingMode` ([D-062](../decisions/D-062-served-endpoint-am-call.md)); was der Provider nicht meldet, bleibt `null` und wird nicht geraten.

## 6. Was du bewusst NICHT baust

- **Keine semantischen [ModelTier](../glossary/model-tier.md)-Aliasse** → Wahlmodul W8. Der Katalog trägt sie schon (mehrere [ModelRefs](../glossary/model-ref.md) pro Tier wären nur eine Tabelle), und die Auflösung `modelRef | tier` sitzt ohnehin in L1 (Blueprint Kap. 4) — die Module, die einen System-Task auf `fast` legen (W2, W3), brauchen genau diese Auflösung und nichts weiter. Was auf W8 wartet, ist die *Verwendung* der Tiers als Delegations-Vokabular.
- **Kein Provider-Fallback bei Ausfall** → V2 (Blueprint Kap. 4). Retry ja, Provider-Wechsel nein.
- **Kein Pricing-Auto-Sync** von Provider-APIs → Betriebs-Feature, Checkliste #19.
- **Keine Quotas** → W1. Kosten *messen* kommt vor Kosten *begrenzen*.

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #11 | Zweiter Provider | Bewusst einen mit *anderem* Wire-Format wählen (z. B. Anthropic neben einem OpenAI-kompatiblen) — sonst beweist der zweite Adapter nichts. |
| #19 | Katalog-Pflege | Seed-Datei vs. Migrationen vs. Admin-UI; wie kommen Preisänderungen rein (neue Zeile, nie Update — `validFrom`!)? Bei Aggregatoren zusätzlich: Wie kommen Endpoints, ihre Preise und Quantisierungen in den Katalog? |

## 8. Definition of Done — der manuelle Beweis

```
$ llm:complete --model anthropic/claude-x --topic playground "Sag Hallo."
$ llm:complete --model openrouter/mistral-small --topic playground "Sag Hallo."
$ llm:run:list --topic playground
… beide Runs, beide COMPLETED, beide mit Kosten: 0.0142 ct / 0.0031 ct
```

Retry-Beweis: Rate-Limit provozieren (oder im Adapter simulieren) → `run:show` zeigt **einen** Run mit Call `attempt=1` (429) und Call `attempt=2` (stop).

Endpoint-Beweis (bei Aggregator-Anbindung): `run:show` zeigt am Call den tatsächlich bedienenden [Endpoint](../glossary/endpoint.md) (`servedEndpoint`) — meldet der Provider nichts, steht dort `null`, nicht der angeforderte Wert.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 3.1 | Modellkatalog existiert (`LlmProvider`, `LlmModel` mit Capabilities + `contextLength`, `LlmPricing` mit `validFrom`); **bei Aggregator-Anbindung** zusätzlich `LlmModelEndpoint` und `LlmPricing` mit `endpointSlug?` — bei Direktanbindung ist die Tabelle leer und der Check trivial erfüllt | Schema + gefüllter Seed | ja |
| 3.2 | Unbekanntes Modell → `PermanentError` vor jedem HTTP-Call | Testaufruf mit Fantasie-Modell; kein Wire-Request abgesetzt | ja |
| 3.3 | Zwei Provider-Adapter implementieren dieselbe explizite SPI-Schnittstelle | Interface existiert; beide Adapter implementieren es; keine Provider-Verzweigung (`if provider == …`) außerhalb der Adapter | ja |
| 3.4 | Vier Fehlerklassen existieren; Adapter mappen Provider-Fehler darauf | Typen + Mapping-Code; Testlauf ungültiger Key → `PermanentError` | ja |
| 3.5 | Retry-Wrapper behandelt **nur** `TransientError`; Backoff + maxAttempts konfigurierbar | Code-Inspektion + simulierter 429-Testlauf + Nachweis, dass die Kette endlich ist (Testlauf mit dauerhaft 429-antwortendem Stub endet) | ja |
| 3.6 | Jeder Retry-Versuch = eigener `LlmCall` mit inkrementiertem `attempt` | Nach 429-Testlauf: ein Run, ≥2 Calls | ja |
| 3.7 | Kosten in Mikro-Währungseinheiten (Integer) pro Call + Summe am Run; Preiszeile per `validFrom`-Lookup | Testaufruf, Werte gegen Handrechnung; Suche nach Float-Geld: keine Treffer | ja |
| 3.8 | `LlmUsageDaily` wird bei `run.completed` fortgeschrieben (upsert pro date/topic/model) | Zwei Testaufrufe, Aggregat prüfen | ja |
| 3.9 | **Negativ:** Kein Konsument außer dem Retry-Wrapper fängt `TransientError` zum Wiederholen | Suche nach Retry-Logik außerhalb des Wrappers: keine Treffer | ja |
| 3.10 | Bei Aggregator-Anbindung trägt jeder Call `servedEndpoint`, oder `null` bei nicht meldendem Provider — nie den angeforderten Wert | zwei Testaufrufe, Feldinspektion | ja |

## 10. Entscheidungen dieses Schritts — und warum

**Die SPI entsteht beim zweiten Provider — nicht früher, nicht später.** Beim ersten Adapter wäre sie Spekulation, beim dritten schon Schulden. Details und die sechs Pflichten: [Provider-SPI](../concepts/provider-spi.md); die Regel, dass SDKs nur *unterhalb* dieser Naht helfen dürfen: [D-014](../decisions/D-014-loop-ownership.md).

**Retry als Wrapper, Retries als Calls.** Retry-Logik in Konsumenten dupliziert sich und versteckt sich; der Wrapper behandelt genau eine Fehlerklasse, und das Audit macht jeden Versuch sichtbar — das ist die [Invocation-≠-Call-Trennung](../glossary/invocation.md) aus dem Glossar, jetzt mit realem Nutzen.

**Preise als zeitversionierte Zeilen, nie als Update.** Ein Preis-Update würde historische Runs rückwirkend umbewerten — Audit-Gift. `validFrom`-Zeilen halten jede historische Kostenrechnung stabil.

**Aggregation auf Run-Ebene.** `run.completed` gegen die Run-Summen ist die robuste Wahl — sie funktioniert unabhängig davon, wie viele Calls ein Run hat. (Genau diese Reihenfolge-Frage hat sich in einer realen Migration als Stolperstein erwiesen — hier ist sie von Anfang an richtig.)

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| Katalog, Capabilities, SPI, Fehlertaxonomie | Kap. 4 |
| Pricing, Kosten, Aggregation | Kap. 5 |

## 12. Ausblick

Dein System spricht mit mehreren Providern, übersteht Rate-Limits und kennt seine Kosten. Aber es liefert Prosa — und Prosa muss man parsen. **Schritt 4: Das LLM als Funktion** macht aus `complete()` einen typisierten Funktionsaufruf mit garantiert schema-konformem JSON. Ab jetzt freigeschaltet: **W1 (Admin-UI & Quotas)** und **W15 (Runs mit der Entwickler-KI analysieren)**.
