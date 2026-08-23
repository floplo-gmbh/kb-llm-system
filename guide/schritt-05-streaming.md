---
id: guide:schritt-05
type: guide
title: Schritt 5 — Es tippt — Streaming
description: Normalisierte Deltas, Thinking und ein SSE-Endpunkt — das erste sichtbare
  Lebenszeichen.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-04
- predicate: uses
  target: concept:provider-spi
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
schritt: 5
serie: LLM-System von Grund auf
voraussetzung: Schritt 4
blueprint-kapitel: 4, 11
---

# Schritt 5 — Es tippt: Streaming

## 1. Ausgangslage & Schmerz

Ein guter LLM-Aufruf dauert 5–30 Sekunden. Blockierend heißt das: Der Nutzer sieht *nichts* und fragt sich, ob es hängt. Jedes Produkt, das du kennst, streamt — und zwar nicht als Kosmetik: Streaming ist auch die Grundlage dafür, laufende [Agents](../glossary/agent.md) später beobachten zu können. Ohne Deltas kein Live-Monitoring.

## 2. Ziel dieses Schritts

Am Ende existiert `stream(LlmRequest): LlmEventStream` mit **normalisierten Delta-Events** (Text, Thinking, Usage), ein minimaler **SSE-Endpoint** und eine HTML-Testseite, auf der die Antwort tippt. Payoff: das erste sichtbare „es lebt" — und die Delta-Normalisierung, von der ab jetzt alles Beobachtbare zehrt.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| Delta | kleinste Streaming-Einheit (Text-/Reasoning-Fragment) | Kap. 11 |
| SSE | Server-Sent Events — der Referenztransport für Browser | Kap. 11 |
| Thinking | Reasoning-Ausgabe des Modells, normalisiert gesteuert per `thinking: { enabled, budgetTokens? }` | Kap. 4 |

## 4. Architektur dieses Schritts

**a) Die zweite Methode:** `stream(LlmRequest): LlmEventStream`. Kein `invoke(stream: bool)` — Sync und Stream sind fundamental verschiedene Rückgabe-Verträge (Blueprint Kap. 4, Decision Log).

**b) Delta-Normalisierung ist SPI-Pflicht #3:** Jeder [Adapter](../glossary/adapter.md) parst das provider-eigene Stream-Format (SSE-Chunks, JSON-Lines, …) und emittiert **einheitliche** Events:

```
stream.delta.text       { text }
stream.delta.reasoning  { text }
stream.usage            { inputTokens, outputTokens }   // am Ende — oder unterwegs, je Provider
stream.completed        { finishReason }
stream.failed           { errorClass }
```

Konsumenten sehen nie Provider-Chunks. Wichtig fürs Audit: Der Client sammelt die Deltas und finalisiert den `LlmCall` wie gewohnt — Response-Payload = zusammengesetzter Rohstrom bzw. finale Repräsentation, Usage aus dem Stream (**keine NULL-Tokens im Streaming-Fall** — das ist SPI-Pflicht #4).

**c) Thinking normalisiert:** `thinking: { enabled, budgetTokens? }` als Kern-Parameter, gemappt pro [Provider](../glossary/provider.md), Capability-geprüft, der gemappte Wert geloggt ([D-003](../decisions/D-003-thinking-normalisiert.md)). Reasoning-Deltas laufen als eigener Event-Typ — anzeigen oder nicht entscheidet später die Routing-Policy (W7), heute schlicht der [Endpoint](../glossary/endpoint.md).

**d) SSE-Endpoint + Testseite:** ein HTTP-Endpoint, der `stream()` konsumiert und SSE-Frames schreibt (`event:`-Typ + JSON-`data:`, Heartbeat alle ~15 s gegen Proxy-Timeouts), plus eine einzelne HTML-Seite mit `EventSource`. Noch kein Chat — nur der Beweis, dass Deltas bis in den Browser fließen.

## 5. Datenmodell-Delta

Keins. Streaming ändert den Transport, nicht das Audit-Schema — genau das ist der Punkt von b).

## 6. Was du bewusst NICHT baust

- **Kein Chat, keine Persistenz von Nachrichten** → Schritt 6.
- **Kein Event-Bus, keine Routing-Policy, kein Reconnect-Replay** → W7. Heute: direkter Durchstich Adapter → Endpoint.
- **Kein Streaming von Structured Output** → V2.
- **Keine Tool-Call-Deltas** → Schritt 7 erweitert den Event-Satz additiv.

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #9 | SSE-Endpoint | Framework-Support für gestreamte Responses; Buffering im Proxy abschalten (nginx: `X-Accel-Buffering: no`); Timeout-Konfiguration. |
| — | Stream-Primitiv der Sprache | Generator/Iterator (PHP), AsyncIterator (Node) — der `LlmEventStream`-Typ sollte das native Primitiv sein. |

## 8. Definition of Done — der manuelle Beweis

Testseite öffnen, Prompt absenden → Text tippt Wort für Wort; bei `thinking.enabled` erscheint der Reasoning-Teil getrennt (z. B. ausgegraut) vor der Antwort. Danach `llm:run:show`: Der [Run](../glossary/run.md) ist COMPLETED, **Tokens sind gefüllt**, Response-Payload vorhanden. Netzwerk kappen mitten im Stream → Run endet FAILED, kein Zombie.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 5.1 | `stream()` existiert als zweite Methode; kein bool-Parameter an `complete()` | Signaturanalyse | ja |
| 5.2 | Beide Adapter emittieren die normalisierten Event-Typen; keine Provider-Chunks außerhalb der Adapter | Typprüfung + Suche nach Provider-Stream-Feldnamen außerhalb `Llm/Provider/` | ja |
| 5.3 | Streaming-Runs haben **gefüllte Token-Zahlen** am [Call](../glossary/call.md) | Testlauf + `run:show` | ja |
| 5.4 | Streaming-Runs werden voll auditiert (Run/Call/[Payloads](../glossary/payload.md)) — derselbe Pfad wie sync | Testlauf; Audit-Vergleich mit einem `complete()`-Run | ja |
| 5.5 | `thinking` ist normalisierter Parameter mit Capability-Prüfung; der gemappte Wert wird geloggt | Code + Testlauf mit/ohne Capability | ja |
| 5.6 | SSE-Endpoint sendet typisierte Events + Heartbeat (~15 s) | curl-Mitschnitt eines Streams | ja |
| 5.7 | Abbruch mitten im Stream → Run `FAILED`, kein dauerhaft `RUNNING` | Testlauf mit gekappter Verbindung | ja |
| 5.8 | **Negativ:** Der SSE-Endpoint enthält keine Provider-Logik | Import-Analyse | ja |

## 10. Entscheidungen dieses Schritts — und warum

**Normalisierung in der SPI, nicht im Konsumenten.** Würde der Endpoint Provider-Chunks parsen, hättest du pro Provider einen Endpoint — und Schritt 7 (die Loop konsumiert denselben Stream) wäre unbaubar. Die Delta-Normalisierung ist die Investition, von der Chat, Loop und Monitoring gemeinsam leben.

**Thinking jetzt, nicht später.** Reasoning-Deltas ohne normalisierten Parameter wären ein Provider-Special; mit [D-003](../decisions/D-003-thinking-normalisiert.md) bleibt jede [Agent-Definition](../glossary/agent-definition.md) modellwechselfest.

**Usage im Stream ist Pflicht, nicht Kür.** Der bequeme Weg („bei Streams keine Tokens") reißt genau das Loch ins Audit, das später bei Tool-Loops am meisten kostet — die teuersten Runs wären die schlechtest gemessenen.

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| `stream()`-Vertrag, Thinking, SPI-Pflichten 3+4 | Kap. 4 |
| Event-Typen, SSE, Heartbeat | Kap. 11 |

## 12. Ausblick

Es tippt — aber es vergisst: Jeder Aufruf beginnt bei null, kein Gespräch, keine Historie. **Schritt 6: Der Chatbot** baut Chat- und Message-Persistenz, füttert die Historie als Kontext und rendert Markdown im Frontend. Der emotionale Höhepunkt der Serie.
