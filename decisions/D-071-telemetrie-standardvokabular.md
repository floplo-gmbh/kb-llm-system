---
id: decision:D-071-telemetrie-standardvokabular
type: decision
title: Telemetrie folgt dem Standardvokabular; Eigenes steht im eigenen Namensraum
description: Telemetrie folgt dem Standardvokabular; Eigenes steht im eigenen Namensraum
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: blueprint:kap-05
- predicate: depends_on
  target: decision:D-047-audit-leseschnittstelle-agent
- predicate: depends_on
  target: decision:D-048-abgeleitete-kennzahlen-default
- predicate: defines
  target: term:telemetrie
- predicate: taught_in
  target: guide:modul-w15
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# D-071 — Telemetrie folgt dem Standardvokabular; Eigenes steht im eigenen Namensraum

## Kontext

Kap. 5 normiert ein eigenes Audit-Datenmodell mit eigenen Feldnamen. Das ist richtig: die Kette ist Persistenz, sie liegt unter Aufbewahrungsfristen, und sie trägt Sachverhalte, die kein Standard kennt.

Sobald diese Daten aber ein Observability-System erreichen sollen, entscheidet nicht das Datenmodell über die Benennung, sondern das Zielsystem. Für Inferenz, Tool-Ausführung, Agenten-Invocation, Retrieval, Memory und MCP existiert ein herstellerneutrales Vokabular: die OpenTelemetry-GenAI-Konventionen. Sie sind der Grund, warum ein Span aus einem fremden Framework und einer aus eigenem Code in derselben Auswertung nebeneinander stehen können.

Drei Umstände prägen die Entscheidung:

1. **Das Vokabular ist herausgelöst worden.** Seit Release v1.42.0 des Haupt-Repositories (2026-06-12) liegen die GenAI-Konventionen in einem eigenen Repository. Dieses hat **keine getaggten Releases**; der zitierbare Bezugspunkt ist ein Commit mit Datum. Die entliehenen Kernattribute (`error.type`, `server.*`, `exception.*`) bleiben normal versioniert.
2. **Der Reifegrad ist `Development`.** Kein `gen_ai.*`-Attribut ist als stabil markiert. Umbenennungen und Entfernungen sind bereits eingetreten.
3. **Die Konvention verbietet fremde Schlüssel im eigenen Namensraum.** Wer `gen_ai.*` erweitert, riskiert eine Kollision mit anderer Bedeutung.

## Alternativen

1. **Eigene Namen exportieren.** Kein Aufwand, kein Nutzen: die [Telemetrie](../glossary/telemetrie.md) ist dann in keinem konventionsbewussten Werkzeug lesbar, und jeder Host baut dieselbe Übersetzung neu.
2. **Warten, bis das Vokabular stabil ist.** Es gibt keinen angekündigten Zeitpunkt. In der Zwischenzeit entsteht ein privates Vokabular — eine garantierte spätere Migration statt einer möglichen.
3. **Das Datenmodell auf `gen_ai.*` umbenennen.** Bringt Persistenz und Projektion in Deckung und koppelt eine Kette unter Aufbewahrungsfrist an ein Vokabular, das nachweislich umbenennt.
4. **Standardvokabular in der Projektion, eigener Präfix für den Rest, Konventionsstand als Aufzeichnung.**

## Entscheidung

Variante 4.

1. **Deckt die Konvention den Sachverhalt ab, gilt ihr Schlüssel** — auch wenn der eigene Name treffender wäre. Die Abbildung steht in [OTel-GenAI-Vokabular](../reference/otel-genai-vokabular.md).
2. **Alles Übrige steht unter genau einem host-eigenen Präfix.** Nie unter `gen_ai.*`, nie unter `mcp.*`. Welcher Präfix, ist Host-Entscheidung (Kap. 16 #56); dass es genau einer ist, nicht.
3. **Eigenvokabular wird als Liste geführt**, mit Begründung je Schlüssel und Beobachtungsvermerk, wenn ein Standard-Kandidat in Arbeit ist. Kommt die Entsprechung, folgt ein befristetes Doppel-Emissionsfenster, danach die Entfernung.
4. **Der Konventionsstand wird aufgezeichnet und ist zur Laufzeit auslesbar.** Weil kein Release existiert, ist die Aufzeichnung ein Commit plus Datum, nicht eine Versionsnummer. Dieselbe Logik wie beim Preis-Snapshot am [Run](../glossary/run.md): eine Zahl ohne den Stand, gegen den sie gilt, ist nach zwei Quartalen unbrauchbar.
5. **Das Datenmodell wird nicht umbenannt.** Persistenz behält ihre Namen; die Projektion folgt der Bewegung.
6. **Rohe Konventionsschlüssel gehören nicht direkt in Dashboards und Alarme.** Zwischen Attribut und Auswertung liegt eine benannte Größe, damit eine Umbenennung eine Änderung ist und nicht fünfzig.

## Konsequenzen

- Positiv: Der Wechsel des Observability-Backends ist eine Konfiguration, keine Instrumentierungsarbeit.
- Positiv: Die Eigenvokabular-Liste macht sichtbar, wo dieses Bundle über den Standard hinausgeht — Kosten und Routing sind die größten Blöcke. Das ist zugleich die Liste möglicher Beiträge an die Konvention.
- Negativ: Das Vokabular bewegt sich, und die Pflege des Pins ist wiederkehrende Arbeit ohne sichtbaren Ertrag. Ohne benannte Zuständigkeit (Kap. 16 #56) verfällt sie.
- Negativ: Eine Umbenennung in der Konvention führt zu einer Kennzahl, die still auf null geht statt zu scheitern. Deshalb gehört zu jedem exportierten Signal ein Alarm auf **ausbleibende Daten**, nicht nur auf schlechte Werte.
- Grenze: Der Schema-Mechanismus, der Umbenennungen automatisch übersetzen würde, ist für GenAI noch nicht bedienbar — die Schema-URL ist im Repository als offen markiert. Migration ist bis auf Weiteres Handarbeit.
- Grenze: Die Konventionen für Retrieval und Memory (`gen_ai.retrieval.*`, `gen_ai.memory.*`) bleiben hier unbenutzt. Wissensabfrage ist im Bundle ein [Tool](../glossary/tool.md) und out of scope (Kap. 6) — die Abbildung gehört in das Wissensbasis-Bundle, nicht hierher.
