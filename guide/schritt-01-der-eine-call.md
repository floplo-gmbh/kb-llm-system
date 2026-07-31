---
id: guide:schritt-01
type: guide
title: Schritt 1 — Der eine Call
description: Eine Funktion als einziger Weg zum LLM — rohes HTTP, Pflicht-auditContext,
  Provider-Adapter.
version: 1.0.0
maturity: final
tags: [anleitung]
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
schritt: 1
serie: LLM-System von Grund auf
voraussetzung: keine — hier beginnt alles
blueprint-kapitel: 2, 4
---

# Schritt 1 — Der eine Call

> **Serienprinzip:** Jeder Schritt endet mit einem lauffähigen System. Jeder Schritt löst einen konkreten Schmerz. Alles ist plattformneutral formuliert — Verträge in Pseudocode, Datenmodell speicherneutral. Die Übersetzung auf deinen Stack machst du (oder deine Entwickler-KI) mit dem Abschnitt „Stack-Entscheidungen".

## 1. Ausgangslage & Schmerz

Du willst LLM-Funktionen in dein System bringen. Der naheliegende Weg: das SDK deines Providers installieren und drauflos. Genau das ist die Falle, aus der diese Serie dich heraushält — denn drei Monate später hast du SDK-Aufrufe an zwölf Stellen im Code, jede mit eigenen Parametern, keiner weiß, was wohin gesendet wird, und ein Providerwechsel ist ein Rewrite. Der Schmerz von Schritt 1 ist präventiv: **Wer den einen Einstiegspunkt nicht am Tag 1 baut, baut ihn nie** — danach ist es immer „zu viel Aufwand für jetzt".

## 2. Ziel dieses Schritts

Am Ende existiert **eine Funktion** — `complete()` — als einziger Weg deines Systems, mit einem LLM zu sprechen, angebunden an einen [Provider](../glossary/provider.md) über dessen HTTP-API, beweisbar über ein CLI-Kommando. Payoff: Du sprichst mit einem LLM durch deinen eigenen Code, verstehst jede Zeile des Requests, und jede spätere Fähigkeit der Serie (Streaming, [Tools](../glossary/tool.md), [Agents](../glossary/agent.md)) wird durch genau diese eine Tür gehen.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| **Provider** | Anbieter eines LLM-Endpunkts (Anthropic, Mistral, OpenRouter, …) | Kap. 2 |
| **[ModelRef](../glossary/model-ref.md)** | Wertobjekt `(providerKey, modelId)` — macht „welches Modell?" zu einer präzisen Angabe statt eines Strings irgendwo | Kap. 2 |
| **[Invocation](../glossary/invocation.md)** | Ein einzelner Aufruf deiner Completion-Funktion | Kap. 2 |
| **[Call](../glossary/call.md)** | Ein Provider-HTTP-Roundtrip. Heute 1:1 zur Invocation — ab Schritt 3 (Retries) nicht mehr; deshalb sind es von Anfang an zwei Wörter | Kap. 2 |

## 4. Architektur dieses Schritts

Ein Modul (`Llm`), zwei Typen, eine Funktion, ein Provider-Adapter dahinter.

**Der Vertrag:**

```
complete(request: LlmRequest): LlmResult

LlmRequest = {
  modelRef:      ModelRef              // (providerKey, modelId)
  messages:      Message[]             // { role: system|user|assistant, content: text }
  auditContext:  { topic: string }     // PFLICHT — siehe Entscheidungen
  options: {
    temperature?, topP?, maxTokens?, stop?, seed?,   // normalisierter Kern
    providerOptions?: map                            // Passthrough, unangetastet
  }
}

LlmResult = {
  finishReason:  stop | length          // weitere Werte folgen in Schritt 4/7
  text:          string
  usage:         { inputTokens, outputTokens }
  raw:           opaque                 // Original-Response, unverändert
}
```

**Der Ablauf** (bewusst banal — die Banalität ist das Feature):

1. `complete()` nimmt den Request entgegen und schreibt eine Logzeile: [Topic](../glossary/topic.md), ModelRef, Message-Anzahl.
2. Der **Provider-Adapter** mappt Messages + Options auf das Wire-Format des Providers (roher HTTP-POST — siehe Entscheidungen, warum kein SDK).
3. HTTP-Antwort → [Adapter](../glossary/adapter.md) extrahiert `text`, `finishReason`, `usage` und gibt ein `LlmResult` zurück; die Original-Response landet unverändert in `raw`.
4. Fehler (Netzwerk, 4xx/5xx) werden in genau zwei Klassen geworfen: `TransientError` (429, 5xx, Timeout) und `PermanentError` (alles andere). Noch kein Retry — nur die richtige Sortierung.

**Struktur:**

```
Llm/
  LlmCompletionClient        // complete() — der eine Einstieg
  Provider/
    <ProviderX>Adapter       // HTTP-Mapping für genau einen Provider
  Types/                     // LlmRequest, LlmResult, ModelRef, Message, Fehlerklassen
cli/
  llm:complete               // Beweis-Kommando
```

## 5. Datenmodell-Delta

Keins. Dieser Schritt persistiert **nichts** — `auditContext` schreibt nur ins Log. Das ist Absicht: Erst den Vertrag stabilisieren, dann speichern (Schritt 2). Die Fallhöhe ist so am kleinsten.

## 6. Was du bewusst NICHT baust

- **Kein Streaming** → Schritt 5. `complete()` blockiert und liefert das Gesamtergebnis.
- **Kein zweiter Provider, kein Modellkatalog, kein Retry** → Schritt 3. Ein Adapter reicht, um den Vertrag zu beweisen.
- **Kein JSON-Schema / Structured Output** → Schritt 4.
- **Keine Persistenz, kein Audit-Schema** → Schritt 2. Deshalb heute nur die Logzeile.
- **Keine Tools, keine Loop** → Schritt 7. `finishReason` kennt `tool_calls` noch nicht.
- **Kein Thinking-Parameter** → Schritt 5 (kommt mit den Reasoning-Deltas).

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #11 | Welcher Provider zuerst? SDK oder rohes HTTP? | Empfehlung: OpenAI-kompatible API (OpenRouter/Mistral) — größte Wiederverwendbarkeit des Wire-Formats. Rohes HTTP unbedingt mindestens einmal selbst schreiben (siehe Entscheidungen); ein SDK ist später *unterhalb* des Adapters erlaubt, nie darüber. |
| #11 | Wo liegt der API-Key? | Host-Konfiguration (env/Secrets), nie im Modul. Das `Llm`-Modul bleibt portierbar. |
| — | Sprache/Laufzeit | Frei. Alles in diesem Schritt braucht nur: HTTP-Client, JSON, Typen (auch nur per Konvention), ein CLI-Einstieg. |

## 8. Definition of Done — der manuelle Beweis

```
$ llm:complete --model openrouter/mistral-small --topic playground "Erkläre in einem Satz, was ein Token ist."

Ein Token ist die kleinste Texteinheit, in die ein Sprachmodell Eingaben zerlegt …

── topic: playground · model: openrouter/mistral-small
── tokens: 28 in / 41 out · finishReason: stop
```

Zusätzlich: Kommando mit absichtlich falschem API-Key ausführen → saubere `PermanentError`-Meldung, kein Stacktrace-Erbrechen.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe die folgenden Punkte gegen den Code des Projekts. Arbeite **report-first**: Erstelle einen Bericht mit Status pro Check (`PASS` / `FAIL` / `UNCLEAR` + Evidenz: Dateipfad, Symbol, Testlauf-Ausgabe). **Ändere keinen Code.** `UNCLEAR` ist ein legitimes Ergebnis und bedeutet: Mensch fragen. Der Schritt gilt als abgeschlossen, wenn alle Pflicht-Checks `PASS` sind.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 1.1 | Es existiert genau **ein** öffentlicher Einstiegspunkt für LLM-Completions | Ein Symbol (z. B. `LlmCompletionClient.complete`) ist auffindbar; eine Code-Suche nach direkten HTTP-Aufrufen an Provider-Endpunkte oder Provider-SDK-Nutzung findet Treffer **ausschließlich** innerhalb des Provider-Adapters | ja |
| 1.2 | `auditContext` (mind. `topic`) ist ein **Pflichtparameter** von `complete()` | Ein Aufruf ohne `auditContext` schlägt fehl (Compiler-Fehler, Typfehler oder Laufzeit-Exception) — per Testaufruf oder Signaturanalyse belegen | ja |
| 1.3 | `ModelRef` ist ein eigener Typ/Wertobjekt aus `(providerKey, modelId)` | Der Typ existiert; `complete()` akzeptiert keinen nackten Modell-String | ja |
| 1.4 | Der normalisierte Parameter-Kern ist abgebildet | `temperature`, `topP`, `maxTokens`, `stop`, `seed` sind im Options-Typ vorhanden und werden im Adapter gemappt | ja |
| 1.5 | `providerOptions`-Passthrough existiert und wird **unverändert** durchgereicht | Ein Testaufruf mit einem beliebigen `providerOptions`-Feld landet im Wire-Request (per Log/Capture belegbar) | ja |
| 1.6 | `LlmResult` enthält `finishReason`, `text`, `usage`, `raw` | Typdefinition + ein realer Aufruf, dessen Result alle vier Felder gefüllt hat | ja |
| 1.7 | Fehler werden in `TransientError` / `PermanentError` klassifiziert | Beide Klassen existieren; ein Aufruf mit ungültigem Key wirft `PermanentError` (Testlauf) | ja |
| 1.8 | Die Modulgrenze steht: Nichts außerhalb des `Llm`-Moduls kennt das Wire-Format | Suche nach provider-spezifischen Feldnamen (z. B. `"choices"`, Provider-URLs) liefert Treffer nur unterhalb von `Llm/Provider/` | ja |
| 1.9 | Das CLI-Beweiskommando existiert und läuft | Kommando aus Abschnitt 8 ausführen; Antwort + Token-Zahlen erscheinen | ja |
| 1.10 | **Negativ:** Es gibt keine Persistenz-Anbindung im `Llm`-Modul | Keine DB-/ORM-Imports im Modul (kommt erst in Schritt 2 — wer hier schon speichert, hat den Schritt übersprungen) | nein |

## 10. Entscheidungen dieses Schritts — und warum

**`auditContext` ist ab Tag 1 Pflicht — obwohl es heute nur loggt.** Die Alternative (Parameter erst in Schritt 2 einführen) hieße: In Schritt 2 ändert sich die Signatur, und jeder bis dahin geschriebene Aufruf muss angefasst werden. Signaturen sind teuer zu ändern, Speicher ist es nicht. Und es verankert das wichtigste Prinzip der ganzen Serie mechanisch statt per Disziplin: *Es gibt keinen unauditierten Weg zum LLM.* (Blueprint: Kap. 4, „Der Request erzwingt das Audit".)

**Rohes HTTP statt Provider-SDK — mindestens dieses eine Mal.** Zwei Gründe. Didaktisch: Wer das Wire-Format einmal selbst gebaut hat, versteht später jedes Audit-Payload, jedes Streaming-Delta und jeden Adapter-Bug. Architektonisch: SDKs wollen mehr sein als HTTP-Clients — sie bringen eigene Loops, eigene Retries, eigene Abstraktionen mit, und genau die kollidieren später mit deiner Runtime (Schritt 7/8). Die Regel der Serie: **SDKs dürfen unterhalb der Adapter-Naht helfen, aber nie Kontrollfluss oberhalb besitzen.** (Blueprint: Kap. 7, „Loop-Eigentümerschaft" — die teuerste Lektion aus der Praxis-Migration, hier für den Preis von einer Stunde Handarbeit vermieden.)

**Invocation und Call sind zwei Begriffe — obwohl sie heute identisch sind.** Ab Schritt 3 erzeugen Retries mehrere Calls pro Invocation; wer heute nur ein Wort hat, muss dann umbenennen. Begriffe sind wie Signaturen: früh richtig, spät teuer. (Blueprint: Kap. 2, Decision Log.)

**Nur zwei Fehlerklassen statt der vollen Taxonomie.** `TransientError`/`PermanentError` ist die Unterscheidung, die der Retry-Wrapper in Schritt 3 braucht — mehr Klassen (`ContentFilterError`, `SchemaValidationError`) hätten heute keinen Konsumenten und wären totes Design. Klassen entstehen, wenn ihr erster Nutzer entsteht. (Blueprint: Kap. 4, Fehlertaxonomie.)

**Keine Persistenz in Schritt 1.** Verlockend wäre, die Logzeile gleich in eine Tabelle zu schreiben. Aber dann designst du das Audit-Schema nebenbei — und Schema-Entscheidungen nebenbei sind die, die man drei Schritte später bereut. Schritt 2 widmet dem Audit die volle Aufmerksamkeit, die es verdient.

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| Vertrag `complete()`, Parametermodell, Result-Typ | Kap. 4 |
| Begriffe (Provider, ModelRef, Invocation, Call) | Kap. 2 |
| Modulgrenze, spätere Schichten | Kap. 3 |
| SDK-Regel / Loop-Eigentümerschaft | Kap. 7 (Decision Log) |

## 12. Ausblick

Dein System kann jetzt mit einem LLM sprechen — aber es hat ein Gedächtnis wie ein Sieb: Sobald die Antwort auf dem Bildschirm war, ist nicht mehr rekonstruierbar, was du gesendet hast, was zurückkam und was es gekostet hat. Genau dieser Blindflug ist der Schmerz von **Schritt 2: Nichts geht verloren** — dort bekommt `auditContext` seine Bestimmung, und aus der Logzeile werden `LlmRun` und `LlmCall` mit [Payloads](../glossary/payload.md) „exakt wie gesendet".
