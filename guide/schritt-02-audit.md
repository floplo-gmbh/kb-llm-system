---
id: guide:schritt-02
type: guide
title: Schritt 2 — Nichts geht verloren — Audit
description: 'Run und Call mit byte-exakten Payloads: aus der Logzeile wird eine nachlesbare
  Spur.'
version: 1.0.0
maturity: final
tags: [anleitung]
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
schritt: 2
serie: LLM-System von Grund auf
voraussetzung: Schritt 1
blueprint-kapitel: 2, 5
---

# Schritt 2 — Nichts geht verloren: Audit

> **Serienprinzip:** Jeder Schritt endet mit einem lauffähigen System. Jeder Schritt löst einen konkreten Schmerz. Alles ist plattformneutral formuliert — Verträge in Pseudocode, Datenmodell speicherneutral. Die Übersetzung auf deinen Stack machst du (oder deine Entwickler-KI) mit dem Abschnitt „Stack-Entscheidungen".

## 1. Ausgangslage & Schmerz

Dein `complete()` aus Schritt 1 funktioniert — und vergisst alles. Gestern hat ein Aufruf eine seltsame Antwort geliefert. Warum? Welcher [System-Prompt](../glossary/system-prompt.md) war drin? Welche Parameter? Du weißt es nicht; die Logzeile sagt nur „topic: playground, model: …". Sobald mehrere Stellen deines Systems `complete()` benutzen, wird daraus ein echtes Betriebsproblem: Du kannst weder debuggen („was genau wurde gesendet?") noch verantworten („was hat das LLM über Kunde X gesehen?"). Der Blindflug endet in diesem Schritt.

## 2. Ziel dieses Schritts

Am Ende hinterlässt **jede** [Invocation](../glossary/invocation.md) — auch die fehlgeschlagene — eine vollständige, nachlesbare Spur: einen `LlmRun` mit Klassifikation und Status, darunter `LlmCall`-Sätze mit den Payloads **exakt wie gesendet und empfangen**, plus ein Reader-Kommando, das sie anzeigt. Payoff: Auf die Frage „was ist da gestern passiert?" gibt es ab jetzt immer eine Antwort — auf das Byte genau.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| **[Run](../glossary/run.md)** | Logischer Vorgang mit [Topic](../glossary/topic.md), [Subject](../glossary/subject.md), Status und (später) Token-/Kostensummen. Heute: genau eine Invocation pro Run | Kap. 2 |
| **Topic** | Pflicht-Klassifikator „*warum* existiert dieser Run" (`playground`, `classification`, später `chat_message`, …) | Kap. 2 |
| **Subject** | Polymorphe Verknüpfung „*womit* hängt der Run fachlich zusammen" (z. B. `invoice:4711`) — optional | Kap. 2 |
| **[Payload](../glossary/payload.md)** | Der Request-/Response-Körper im Wire-Format, unverändert persistiert | Kap. 5 |

## 4. Architektur dieses Schritts

Das Audit wird **in den Vertrag eingebaut**, nicht danebengestellt: `complete()` selbst schreibt Run und [Call](../glossary/call.md) — es gibt keinen Codepfad, der daran vorbeiführt. (Ob du das im Client integrierst oder als Decorator um ihn legst, ist Implementierungsgeschmack; der Vertrag ist: *kein unauditierter Weg existiert*.)

**Der Ablauf ersetzt die Logzeile aus Schritt 1:**

```
complete(request):
  run  = auditWriter.beginRun(request.auditContext, request.modelRef)   // Status RUNNING, committen
  wire = adapter.buildWireRequest(request)
  reqRef = payloadStore.write(wire)                                     // VOR dem Senden persistieren
  try:
    response = adapter.send(wire)
    resRef   = payloadStore.write(response.raw)
    auditWriter.recordCall(run, attempt=1, reqRef, resRef, usage, finishReason, latency)
    auditWriter.finishRun(run, COMPLETED)
    return toLlmResult(response)
  catch error:
    auditWriter.recordFailedCall(run, attempt=1, reqRef, errorClass, errorMessage)
    auditWriter.finishRun(run, FAILED, reason=errorClass)
    rethrow
```

Zwei Details tragen das Gewicht:

- **Request-Payload wird *vor* dem Senden geschrieben.** Crasht der Prozess während des HTTP-Calls, weißt du trotzdem, was unterwegs war. (Das ist die embryonale Form von „write-before-execute" — in Schritt 8 wird daraus das Step-Modell.)
- **Fehler sind Audit-Ereignisse, keine Audit-Ausnahmen.** Ein 401 hinterlässt einen `FAILED`-Run mit Request-Payload und Fehlerklasse. Gerade die kaputten Aufrufe sind die, die man nachlesen will.

**Der Payload-Store ist ein Port:**

```
PayloadStore:
  write(bytes, meta) → PayloadRef        // opaque Referenz
  read(PayloadRef)   → bytes
```

Dahinter darf heute das Dateisystem liegen, morgen die DB, übermorgen S3 — `LlmCall` kennt nur die Referenz. Verschlüsselung-at-rest ist Blueprint-Anforderung; der Port macht sie zum austauschbaren Detail (siehe Stack-Entscheidungen).

**Der Reader** (Pflicht-Feature — ein Audit ohne Rückweg ist unvollständig):

```
llm:run:list  [--topic X] [--status FAILED] [--limit N]
llm:run:show  <runId>            // Run-Kopf + Calls + Payloads exakt wie gesendet
```

## 5. Datenmodell-Delta

Zwei neue Entities (Modul-Prefix-Konvention beginnt hier: alles im Llm-Modul heißt `Llm*`):

| Entity | Felder | Anmerkung |
|---|---|---|
| `LlmRun` | id, topic, subjectType?, subjectId?, modelRef, status (RUNNING/COMPLETED/FAILED), statusReason?, startedAt, finishedAt?, inputTokensTotal?, outputTokensTotal? | Token-Summen werden ab jetzt gefüllt; Kosten folgen in Schritt 3. **Reservierte Felder** (angelegt, noch ungenutzt): `threadId?` (S6), `parentRunId?` (W8), `idempotencyKey?` (S10), `heartbeatAt?`/`workerId?` (S8) — Spalten sind billig, spätere Migrationsketten nicht |
| `LlmCall` | id, runId, **stepId? (reserviert, NULL — S8)**, **attempt** (heute immer 1, ab S3 zählen Retries hoch), modelRef, requestPayloadRef, responsePayloadRef?, inputTokens?, outputTokens?, finishReason?, errorClass?, errorMessage?, latencyMs, createdAt | `responsePayloadRef` ist NULL bei Netzwerk-Totalausfall — der Request-Ref ist es nie |

Dazu der `PayloadRef` als Wertobjekt (Storage-Key + Format + Verschlüsselungs-Metadaten). Ob du ihn inline an `LlmCall` trägst oder als eigenes `LlmPayloadBlob`-Entity: beides blueprint-konform (Kap. 5 — Entkopplung ist die Anforderung, das Entity die Empfehlung).

## 6. Was du bewusst NICHT baust

- **Keine Kosten in €** → Schritt 3 (braucht den Pricing-Katalog). Tokens ja, Geld nein.
- **Keine Tagesaggregation, kein Dashboard** → Schritt 3 / Wahlmodul W1.
- **Kein `LlmStep`** → Schritt 8. `stepId` existiert nur als reservierte, leere Spalte.
- **Keine Retention-/Lösch-Mechanik** → Anforderung notieren (Stack-Entscheidung #4), Umsetzung später.
- **Keine Admin-Web-UI** → W1. Der CLI-Reader ist der bewusst minimale Rückweg.
- **Kein Berechtigungsmodell** → aber merke die Invariante ab heute: Payload-Einsicht ist sensibel (Payloads enthalten *alles*). Der CLI-Reader ist Entwickler-Werkzeug; sobald andere Menschen Zugriff bekommen (W1), wird Einsicht eine eigene, auditierte Berechtigung.

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #1 | Primärdatenbank | Hier entsteht die Ausführungskette — relational empfohlen (Relationen heute, Locks ab S8). Die Wahl trägt bis zum Serienende. |
| #2 | Payload-Storage | Hinter dem Port frei: Dateisystem (einfachster Start), DB-Spalte, S3. Entscheide auch: ab welcher Größe auslagern? |
| #3 | Verschlüsselung & Keys | Blueprint-Anforderung. Minimal-viabel für dev: Port-Implementierung ohne Krypto + dokumentiertes TODO; produktiv: Envelope-Verschlüsselung (z. B. AES-256-GCM), Keys im Host. |
| #4 | Retention | Noch keine Mechanik — aber lege jetzt fest, welche Frist du *willst*, damit das Schema (Timestamps) sie tragen kann. |

## 8. Definition of Done — der manuelle Beweis

```
$ llm:complete --model openrouter/mistral-small --topic playground "Nenne drei Primzahlen."
…Antwort…

$ llm:run:list --topic playground
#  a1f3…  playground  COMPLETED  28→41 tok  1.2s

$ llm:run:show a1f3
Run a1f3 · topic=playground · COMPLETED · model=openrouter/mistral-small
Call 1 (attempt 1) · finishReason=stop · 28→41 tok · 1180ms
── request payload (exakt wie gesendet) ──
{ "model": "mistral-small", "messages": [ … ] }
── response payload ──
{ "choices": [ … ] }
```

Und der Gegentest: Aufruf mit kaputtem API-Key → `llm:run:list --status FAILED` zeigt den Run, `show` zeigt den Request-Payload und `errorClass=PermanentError`.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe die folgenden Punkte gegen den Code des Projekts. Arbeite **report-first**: Erstelle einen Bericht mit Status pro Check (`PASS` / `FAIL` / `UNCLEAR` + Evidenz: Dateipfad, Symbol, Testlauf-Ausgabe). **Ändere keinen Code.** `UNCLEAR` ist ein legitimes Ergebnis und bedeutet: Mensch fragen. Der Schritt gilt als abgeschlossen, wenn alle Pflicht-Checks `PASS` sind.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 2.1 | Jede Invocation erzeugt genau einen `LlmRun` und mindestens einen `LlmCall` | Testaufruf ausführen; danach existiert der Run mit einem Call (Zählung vorher/nachher) | ja |
| 2.2 | **Kein unauditierter Pfad:** Der Provider-Adapter ist außerhalb des auditierenden Einstiegs nicht erreichbar | Suche nach Adapter-Nutzung liefert Treffer nur im Completion-Client; [Adapter](../glossary/adapter.md) ist nicht öffentlich exportiert/registriert | ja |
| 2.3 | Request-Payload wird **vor** dem HTTP-Send persistiert | Code-Reihenfolge belegen (write vor send) — oder Testlauf mit blockiertem Netzwerk: FAILED-Run trägt trotzdem den Request-Payload | ja |
| 2.4 | Payloads sind **byte-exakt** das Wire-Format | Wire-Request mitschneiden (Log/Proxy) und mit `payloadStore.read()`-Ergebnis vergleichen: identisch, keine Re-Serialisierung | ja |
| 2.5 | Fehlerfall wird auditiert | Aufruf mit ungültigem Key → Run `FAILED` mit `statusReason`, Call mit `errorClass`, Request-Payload vorhanden, Exception dennoch geworfen | ja |
| 2.6 | `auditContext.topic` landet als `LlmRun.topic`; Subject (falls übergeben) als subjectType/-Id | Testaufruf mit Topic + Subject, Felder prüfen | ja |
| 2.7 | Payload-Zugriff läuft ausschließlich über den `PayloadStore`-Port | `LlmCall` trägt nur Referenzen; Suche nach direkten Datei-/Storage-Zugriffen auf Payloads außerhalb der Port-Implementierung: keine Treffer | ja |
| 2.8 | Reader existiert: `run:list` mit Filtern (topic, status) und `run:show` mit Payload-Ausgabe | Beide Kommandos aus Abschnitt 8 ausführen; `show` gibt den persistierten Request-Payload wörtlich aus | ja |
| 2.9 | Token-Erfassung pro Call: `inputTokens`/`outputTokens` am `LlmCall` gefüllt, Summen am Run | Nach Testaufruf beide Ebenen prüfen (Quelle: usage-Feld der Provider-Response) | ja |
| 2.10 | Schema-Vorsorge: `LlmCall.stepId` existiert und ist NULL; `attempt` existiert und ist 1; reservierte Run-Felder vorhanden | Schema-Inspektion | ja |
| 2.11 | Modul-Prefix-Konvention: beide Entities heißen `Llm*` (Tabellen `llm_*`); kein Modul außerhalb `Llm` greift auf sie zu | Schema + Import-Suche | ja |
| 2.12 | **Negativ:** Payload-Verschlüsselung ist implementiert oder als explizites, auffindbares TODO an der Port-Implementierung dokumentiert | Krypto vorhanden **oder** markiertes TODO mit Verweis auf Checkliste #3 | nein |

## 10. Entscheidungen dieses Schritts — und warum

**Audit im Vertrag statt daneben.** Die Alternative — ein `AuditLogger`, den [Caller](../glossary/caller.md) benutzen *sollen* — ist die Konvention, die nach drei Wochen erodiert: Der schnelle Debug-Aufruf, das Skript vom Kollegen, und schon gibt es dunkle Runs. Deshalb hat Schritt 1 den `auditContext` schon in die Signatur gelegt; heute bekommt er seine Bestimmung. Prinzipien, die nur Konvention sind, erodieren — die Signatur ist der Enforcement-Punkt. (Blueprint: Kap. 4, Decision Log.)

**Payloads exakt wie gesendet — keine „schöne" normalisierte Kopie.** Verlockend wäre, die Messages hübsch strukturiert zu speichern. Aber dann debuggst du im Zweifel eine Übersetzung statt der Wahrheit: Der Bug sitzt fast immer in der Lücke zwischen „was ich meinte zu senden" und „was über die Leitung ging". Byte-Exaktheit macht diese Lücke sichtbar. (Blueprint: Kap. 1 „Auditierbar by default", Kap. 5.)

**Request-Write vor dem Send.** Kostet eine Umsortierung von zwei Zeilen und kauft die Garantie, dass es keinen Zustand gibt, in dem etwas gesendet wurde, wovon keine Spur existiert. Merk dir das Muster — es kehrt in Schritt 8 als tragendes Prinzip der Step-Persistenz zurück (write-before-execute).

**Fehl-Runs sind Pflicht, keine Kür.** Ein Audit, das nur Erfolge kennt, beantwortet genau die Fragen nicht, für die man es gebaut hat. Deshalb ist Check 2.5 ein Pflicht-Check und der Gegentest Teil der Definition of Done.

**Reservierte Spalten jetzt, Features später.** `stepId`, `threadId`, `parentRunId`, `heartbeatAt` — heute totes Schema, ab Schritt 6/8/W8 tragende Teile. Der Preis heute: null. Der Preis, sie später in eine gewachsene Tabelle zu migrieren: real. Das ist dieselbe Logik wie beim Pflicht-`auditContext` — Verträge und Schemata früh richtig, Inhalte später. *(Ehrliche Grenze: Das gilt für Felder, deren Design schon fixiert ist — im Blueprint sind sie es. Spekulative Spalten ohne Blueprint-Rückhalt wären das Gegenteil von Vorsorge.)*

**Ein Run pro Invocation — obwohl Run mehr können wird.** Ab Schritt 7 umfasst ein Run viele [Steps](../glossary/step.md); heute genau einen Call. Wir bauen trotzdem schon die Run-Ebene, weil Topic, Subject und Status *dort* hingehören — sonst müsste Schritt 7 sie vom Call zum Run umziehen. Und es verankert früh: „Alles ist ein Run" heißt *nicht* „alles ist eine Loop" — der Single-Invocation-Run (Call direkt am Run, `stepId` NULL) bleibt auch nach Schritt 8 der definierte Normalfall für Klassifikatoren & Co. (Blueprint: Kap. 5, Decision Log.)

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| Audit-Kette, Payload-Anforderungen, Reader-Pflicht | Kap. 5 |
| Run/Topic/Subject-Begriffe | Kap. 2 |
| Single-Invocation-Runs (`stepId` nullable) | Kap. 5, Decision Log |
| AuthZ-Invarianten (Payload-Einsicht) | Kap. 5 |
| Modul-Prefix-Konvention | Kap. 5 |

## 12. Ausblick

Du kannst jetzt jeden Aufruf nachlesen — aber du hängst an einem einzigen [Provider](../glossary/provider.md), ein 429 wirft dich hart aus der Bahn, und die Token-Zahlen sind stumm: Was *kostet* das alles? **Schritt 3: Modelle, Fehler & Geld** bringt den Modellkatalog, den zweiten Provider (und damit die Geburt der Provider-SPI), den Retry-Wrapper auf der Fehlertaxonomie — und rechnet jeden Call in Euro um. Ab dann ist auch **Wahlmodul W1 (Admin-UI & Quotas)** freigeschaltet.
