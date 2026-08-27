---
id: decision:D-072-telemetrie-ohne-inhalte
type: decision
title: Telemetrie trägt Referenzen auf Payloads, nie die Payloads selbst
description: Telemetrie trägt Referenzen auf Payloads, nie die Payloads selbst
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: blueprint:kap-05
- predicate: depends_on
  target: decision:D-002-payloads-byte-exakt
- predicate: depends_on
  target: decision:D-041-inspector-sichtbarkeitsstufen
- predicate: depends_on
  target: decision:D-071-telemetrie-standardvokabular
- predicate: taught_in
  target: guide:modul-w15
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# D-072 — Telemetrie trägt Referenzen auf Payloads, nie die Payloads selbst

## Kontext

Die GenAI-Konventionen definieren Attribute für Nachrichteninhalte: `gen_ai.input.messages`, `gen_ai.output.messages`, `gen_ai.system_instructions`, `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result`, `gen_ai.prompt.variable`. Alle tragen die Anforderungsstufe `Opt-In` — sie werden ohne ausdrückliche Freischaltung nicht befüllt. Die Konvention beschreibt drei Nutzungsmuster: nichts aufzeichnen, Inhalte am Span führen, oder Inhalte extern ablegen und am Span nur referenzieren. Das dritte empfiehlt sie für den Produktivbetrieb, weil es eigene Zugriffsregeln erlaubt.

Dieses Bundle hat das dritte Muster bereits gebaut, bevor es benannt war: [Payloads](../glossary/payload.md) liegen byte-exakt in einem austauschbaren, verschlüsselten Speicher ([D-002](./D-002-payloads-byte-exakt.md)), ihre Einsicht ist eine eigene, auditierte Berechtigung, und roher Payload bleibt Stufe 3 ([D-041](./D-041-inspector-sichtbarkeitsstufen.md)).

Damit ist die Frage nicht offen, sondern bereits beantwortet — nur an einer Stelle, die beim Instrumentieren niemand liest.

## Alternativen

1. **Inhalte am Span führen.** Bequem beim Debuggen. Der Trace-Speicher enthält danach personenbezogene Daten, erbt Aufbewahrungs- und Zugriffspflichten, und jeder, der Dashboards lesen darf, liest Nutzergespräche.
2. **Nur in Vorproduktion einschalten.** Verschiebt das Problem, solange keine Produktionsdaten in der Vorproduktion liegen — und genau das ist der übliche Fall.
3. **Nichts aufzeichnen.** Sicher, und verliert den Bezug zwischen Span und dem, was tatsächlich gesendet wurde.
4. **Referenz statt Inhalt.**

## Entscheidung

Variante 4.

1. **Kein Inhaltsattribut wird befüllt.** Die genannten Schlüssel bleiben leer, in jeder Umgebung. Nicht per Vorgabe abschaltbar, sondern gar nicht erst vorgesehen.
2. **Stattdessen eine Referenz** auf die bestehende Payload-Ablage, unter dem host-eigenen Präfix ([D-071](./D-071-telemetrie-standardvokabular.md)). Die Konvention hat für diesen Zeiger noch keinen eigenen Schlüssel — die Stelle ist in ihrem Text als offen markiert. Der eigene Schlüssel steht deshalb mit Beobachtungsvermerk in der Eigenvokabular-Liste.
3. **Die Berechtigung wandert nicht mit.** Wer der Referenz folgt, landet an der bestehenden Stufe-3-Prüfung. Ein Telemetrie-Backend bekommt dadurch keinen Zugang, den es sonst nicht hätte.
4. **Ausgelieferte Inhalte bleiben untrusted gekennzeichnet** ([Envelope](../concepts/untrusted-content-envelope.md)) — unverändert gegenüber Kap. 5.

## Konsequenzen

- Positiv: Aufbewahrung, Zugriff und Datenresidenz bleiben an einer Stelle geregelt. Der Trace-Speicher wird nicht zum zweiten Ort mit Nutzerdaten.
- Positiv: Das Volumenproblem entfällt. Ein Span mit einem vollständigen Gesprächsverlauf sprengt die üblichen Grenzwerte für Attributlängen — mit stiller Abschneidung, die die Struktur zerstört.
- Negativ: Wer im Backend debuggt, sieht den Inhalt nicht und muss einen zweiten Weg gehen. Das ist der beabsichtigte Preis der Berechtigungstrennung.
- Grenze: Sobald die Konvention einen Schlüssel für externe Inhaltsreferenzen definiert, ist der eigene abzulösen. Der Beobachtungsvermerk in der Liste ist die einzige Erinnerung daran.
