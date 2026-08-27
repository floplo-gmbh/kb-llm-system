---
id: guide:modul-w15
type: guide
title: W15 — Runs mit der Entwickler-KI analysieren
description: Die Audit-Kette agent-erreichbar machen — Selektoren, Kennzahlen, Kanal,
  und die Cache-Wirkung messbar statt vermutet.
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-03
- predicate: uses
  target: concept:audit-as-tooling
- predicate: decided_in
  target: decision:D-047-audit-leseschnittstelle-agent
- predicate: decided_in
  target: decision:D-048-abgeleitete-kennzahlen-default
- predicate: decided_in
  target: decision:D-049-cache-klassen-im-call
- predicate: decided_in
  target: decision:D-050-kostenabgleich-provider
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
modul: W15
serie: LLM-System von Grund auf
voraussetzung: Schritt 3
---

# Wahlmodul W15 — Runs mit der Entwickler-KI analysieren

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Dein System läuft, das Audit ist vollständig — und trotzdem beantwortest du „warum ist dieser Verlauf dreimal so teuer wie der andere?" per Hand, indem du zwei [Payloads](../../glossary/payload.md) nebeneinanderlegst und guckst. Deine Entwickler-KI prüft brav den Code gegen den Plan und hat nie gesehen, was das System tatsächlich sendet. Payoff: **Du fragst deine Entwickler-KI, und sie rechnet mit echten Zahlen** — Präfix-Diff, Hit Rate, Kosten je [Step](../../glossary/step.md) — statt zu vermuten.

## Bauplan

Mechanik: [Audit-Kette als Werkzeug der Entwickler-KI](../../concepts/audit-as-tooling.md).

1. **Cache-Klassen erfassen** ([D-049](../../decisions/D-049-cache-klassen-im-call.md)): `uncachedInputTokens`, `cacheReadTokens`, `cacheWriteTokens`, `cacheWriteByTtl`, `cacheMode` am [Call](../../glossary/call.md); Read- und Write-Preise am [Pricing](../../glossary/pricing.md)-Katalog. Der [Adapter](../../glossary/adapter.md) normalisiert die Anbieterfelder — Mapping-Tabelle in [Prompt Caching](../../reference/prompt-caching.md). Dazu gehört bei Aggregator-Providern die Endpoint-Dimension: `servedEndpoint`, `servedModelId`, `servedQuantization`, `providerGenerationId` am Call ([D-062](../../decisions/D-062-served-endpoint-am-call.md)) — ohne sie sind Hit Rate und Kosten pro [Endpoint](../../glossary/endpoint.md) nicht auswertbar. **Ohne diesen Schritt ist der Rest Kosmetik**, weil es nichts Belastbares zu analysieren gibt.
2. **Kostenabgleich anlegen** ([D-050](../../decisions/D-050-kostenabgleich-provider.md)): `costEstimated` sofort, `costReported` wenn verfügbar, `costSource` dazu. Der Drift bekommt einen Schwellwert.
3. **Selektoren am Reader** ([D-047](../../decisions/D-047-audit-leseschnittstelle-agent.md)): `runId`, `threadId`, [Topic](../../glossary/topic.md), `definitionKey` + `instructionsVersion`, Zeitraum, Status, `servedEndpoint`. Kohorten müssen adressierbar sein, sonst bleibt es beim Einzelfall.
4. **Strukturierte Ausgabe:** jede Leseoperation liefert auf Anforderung JSON/JSONL. Die gerenderte Fassung wird zur Projektion darauf — nicht umgekehrt.
5. **Kennzahlen in die Pipeline** ([D-048](../../decisions/D-048-abgeleitete-kennzahlen-default.md)): Präfix-Diff bis zur Cache-Grenze, Cache-Kennzahlen (pro [Endpoint](../../glossary/endpoint.md), nicht gemittelt), Endpoint-Hop-Rate, Token und Kosten je Step, Struktur-Fingerprint, Verlaufsform. Rechnen, nicht schütten.
6. **Kanal per Flag:** die Leseoperationen sind [Actions](../../glossary/action.md); CLI mit `--json`, lokaler MCP-Server oder beides — Entscheidung über [Exposure Flags](../../glossary/exposure-flag.md) ([D-029](../../decisions/D-029-expositions-flags.md)), nicht über ein zweites Programm.
7. **Rohpayload absichern:** eigene Operation, Stufe 3 nach [D-041](../../decisions/D-041-inspector-sichtbarkeitsstufen.md), eigener Audit-Satz, [Untrusted-Content-Kennzeichnung](../../concepts/untrusted-content-envelope.md) auf dem ausgelieferten Inhalt. Optional redigierte Auslieferung.
8. **Präfix-Drift in die CI:** zwei aufeinanderfolgende Turns ohne Modus- und Memory-Wechsel müssen einen byte-identischen Prompt-Präfix bis zur Cache-Grenze erzeugen ([D-044](../../decisions/D-044-cache-grenze.md)). Das ist ein Test, kein Dashboard.

## Konformitätsprüfung

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W15.1 | Der Call trägt die drei Eingabe-Klassen getrennt | Schema-Inspektion; ein realer [Run](../../glossary/run.md) zeigt belegte Felder | ja |
| W15.2 | `inputTokens` = Summe der drei Klassen | Abfrage über mindestens 50 Calls; keine Verletzung | ja |
| W15.3 | Nicht gemeldete Cache-Werte stehen als `null`, nicht als `0` | Testlauf gegen einen Anbieter ohne Write-Meldung | ja |
| W15.4 | Der Pricing-Katalog führt Read- und Write-Preise je TTL-Klasse | Katalog-Dump | ja |
| W15.5 | `costEstimated` ist immer gesetzt, `costReported` unterscheidbar leer | zwei Runs, einer mit und einer ohne Anbieter-Meldung | ja |
| W15.6 | Jede Leseoperation liefert auf Anforderung maschinenlesbar | ein Aufruf pro Operation, Ausgabe ist parsebar | ja |
| W15.7 | Kohorten sind adressierbar: „letzte N Runs dieser Definition seit Instructions-Version X" | ein Aufruf, korrektes Ergebnis | ja |
| W15.8 | Der Präfix-Diff wird deterministisch berechnet und nennt die erste abweichende Position | Aufruf über zwei Turns desselben [Threads](../../glossary/thread.md); Ergebnis gegen manuellen Diff geprüft | ja |
| W15.9 | Rohpayload-Zugriff ist eine eigene Berechtigung und erzeugt einen eigenen Audit-Satz — auch über CLI/MCP | Aufruf unter unberechtigter Identität wird abgewiesen; berechtigter Aufruf erzeugt den Satz | ja |
| W15.10 | Ausgelieferte Payload-Inhalte sind als untrusted gekennzeichnet | Ausgabe-Inspektion | ja |
| W15.11 | Dieselbe Frage über zwei Kanäle liefert dieselbe Antwort | ein Aufruf über CLI, einer über MCP, Vergleich | ja |
| W15.12 | Die Präfix-Drift-Prüfung läuft in der CI und schlägt bei absichtlicher Verletzung fehl | Negativtest: volatiler Wert vor die Cache-Grenze schieben | ja |
| W15.13 | **Negativ:** Es existiert kein Analyse-Datenpfad neben der Audit-Kette | Code-Review: keine eigene Analyse-Tabelle, kein paralleler Schreibweg | ja |
| W15.14 | Hit Rate und Write Waste sind je Topic, [Agent-Definition](../../glossary/agent-definition.md) **und `servedEndpoint`** abrufbar; bei Aggregator-Providern wird ein Aggregat ohne Endpoint-Dimension als solches gekennzeichnet und nicht als Kennzahl ausgegeben | ein Aufruf über einen Zeitraum mit mindestens zwei bedienenden Endpoints | nein |
| W15.15 | Der Kosten-Drift hat einen Schwellwert und meldet den Preiskatalog, nicht den Run | Konfiguration + ein provozierter Drift | nein |
| W15.16 | `servedEndpoint` ist bei nicht meldenden [Providern](../../glossary/provider.md) `null`, nie der angeforderte oder zuletzt gesehene Wert | Testlauf gegen einen Provider ohne Endpoint-Meldung; zusätzlich Code-Review auf Auffüll-Logik | ja |
| W15.17 | Ein Call mit `routingMode = hard` und `servedEndpoint` außerhalb der Pin-Liste erzeugt einen sichtbaren Befund | Negativtest: Pin auf einen Endpoint setzen, Antwort eines anderen simulieren | ja |
| W15.18 | Die Endpoint-Hop-Rate wird berechnet und ist je Thread und Zeitraum abrufbar | ein Aufruf über einen Thread mit provoziertem Hop | nein |
| W15.19 | **Negativ:** Kein Cache-Aggregat wird ohne Endpoint-Dimension als Kennzahl ausgegeben, wenn Calls mehrerer Endpoints darin liegen | Abfrage über einen Zeitraum mit gemischten Endpoints | nein |
| W15.20 | **Negativ:** Kein emittiertes Attribut liegt unter `gen_ai.*` oder `mcp.*`, ohne im aufgezeichneten Konventionsstand zu stehen | Abgleich der emittierten Schlüssel gegen die Registry des Pins — deterministisch, gehört in die CI | ja (bei Export) |
| W15.21 | Jeder eigene Schlüssel trägt den host-eigenen Präfix und steht mit Begründung in der Eigenvokabular-Liste | Abgleich emittierte Schlüssel gegen [Referenzknoten](../../reference/otel-genai-vokabular.md); keine Zeile ohne Gegenstück in beide Richtungen | ja (bei Export) |
| W15.22 | **Negativ:** Kein Inhaltsattribut wird befüllt — geprüft werden `gen_ai.input.messages`, `gen_ai.output.messages`, `gen_ai.system_instructions`, `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result`, `gen_ai.prompt.variable` | Export-Inspektion über einen realen Run; zusätzlich Code-Review auf eine Schaltmöglichkeit, die es nicht geben darf | ja (bei Export) |
| W15.23 | Der Konventionsstand ist zur Laufzeit auslesbar und stimmt mit dem Referenzknoten überein | Ressourcen-Attribut auslesen und vergleichen | ja (bei Export) |
| W15.24 | `gen_ai.conversation.id` fehlt, wenn kein Thread existiert — nie synthetisiert | Background-Run ohne Thread auslösen; Attribut ist abwesend, nicht leer und nicht generiert | ja (bei Export) |
| W15.25 | Ein Run mit Wartephase liefert keinen Wert an `gen_ai.invoke_agent.duration`; die Wartezeiten stehen als Eigenattribute am Span | Run mit Approval-Wartephase; Metrik- und Span-Inspektion | ja (bei Export und Metriken) |
| W15.26 | Der Span eines delegierten Runs hängt unter dem `execute_tool`-Span, nicht unter dem Eltern-Run-Span | Delegationslauf mit Fan-out ≥ 2; Trace-Inspektion: jeder Kind-Span hat genau einen `execute_tool`-Elternteil | ja (bei Export) |

## Stack-Entscheidungen

- **Kanal:** CLI mit `--json` ist der billigste konforme Weg und braucht keine Laufzeit. Ein lokaler MCP-Server ist bequemer, sobald die Entwickler-KI mehrere Abfragen pro Sitzung stellt. Beides ist zulässig — was nicht zulässig ist, ist ein zweiter Datenpfad hinter dem Kanal.
- **Redaktion:** Bei Entwicklung an Produktionsdaten gehört sie in den Default, nicht in ein Flag.
- **Kennzahl-Erweiterung:** Neue Kennzahlen kommen in die Pipeline, nicht in den Prompt. Wenn du sie einmal brauchst, brauchst du sie wieder — und ein Test kann sie dann als Schwellwert prüfen.
