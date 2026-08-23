---
id: decision:D-044-cache-grenze
type: decision
title: Cache-Grenze im System-Prompt — stabil vor volatil
description: Cache-Grenze im System-Prompt — stabil vor volatil
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:prompt-assembly-pipeline
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# D-044 — Cache-Grenze im System-Prompt — stabil vor volatil

## Kontext

Die [Prompt Assembly](../concepts/prompt-assembly-pipeline.md) normiert eine Sektionsreihenfolge, und diese Reihenfolge ist bereits stabil-nach-volatil sortiert. Begründet wurde sie aber nur mit Lesbarkeit und Audit-Nachvollziehbarkeit. Provider-Caches greifen jedoch **prefix-basiert**: von vorn bis zur ersten Abweichung. Damit entscheidet die Reihenfolge mit über die Kosten jedes Turns — und [D-018](./D-018-injektion-beim-lesen.md) nennt als Nachteil der Memory-Injektion nur die Prompt-*Größe*, nicht die Cache-Wirkung. Mit einer wechselnden Modus-Sektion ([D-043](./D-043-modus-als-prompt-sektion.md)) wird die Frage unausweichlich.

## Alternativen

1. **Ignorieren** — funktioniert, verbrennt aber bei turn-volatilen Sektionen in jedem Turn den gesamten Prompt-Cache. Der Fehler ist unsichtbar: nichts geht kaputt, es wird nur dauerhaft teuer.
2. **Provider-spezifische Cache-APIs normieren** — bindet den Blueprint an Anbieter-Details und widerspricht der Systemagnostik.
3. **Eine benannte Grenze in der Sektionsordnung** — architektonisch, anbieterneutral, deterministisch prüfbar.

## Entscheidung

Variante 3. Die normierte Sektionsreihenfolge ist **zugleich eine Stabilitätsordnung** mit einer benannten Grenze:

- **Vor der Grenze** steht nur, was sich *nicht pro Turn* ändert: [Instructions](../glossary/instructions.md), Modus-Sektion, Werkzeug- und Skill-Katalog, [User Specifications](../glossary/user-specifications.md).
- **Hinter der Grenze** steht alles Übrige: Working-Memory-Auszug, Laufzeitkontext, Overrides.
- **Turn-volatile Werte gehören gar nicht in den [System-Prompt](../glossary/system-prompt.md)** — Uhrzeit und Portal-Position wandern in eine späte Nachricht oder werden zum [Tool](../glossary/tool.md). Eine Uhrzeit im System-Prompt entwertet ihn in jedem einzelnen Turn.

Maßstab ist die **Änderungsfrequenz**, nicht die Wichtigkeit: [Working Memory](../glossary/working-memory.md) ändert sich nur bei `memory_update`, das Tagesdatum täglich — beides unkritisch. Uhrzeit und Ort-im-Portal ändern sich immer.

## Konsequenzen

- Positiv: Der teure Prompt-Anteil wird gecacht, ohne eine Anbieter-API im Plan. Ein Modus-Wechsel kostet einmal, nicht dauerhaft. Die Regel ist prüfbar: zwei aufeinanderfolgende Turns ohne Modus- und Memory-Änderung müssen einen byte-identischen Prompt-Präfix erzeugen — und die [Payloads](../glossary/payload.md) liegen dank Kap. 5 ohnehin vor.
- Negativ: Laufzeitkontext, der bisher bequem im System-Prompt lag, muss umziehen. Wer die Grenze verletzt, merkt es nicht funktional, sondern auf der Rechnung — deshalb ist es eine Norm und keine Empfehlung.
- Nicht Teil dieser Entscheidung: konkrete Cache-Mechanik und Mindest-Präfixlängen einzelner Anbieter.
- Ergänzung (2026-08): Die Cache-Grenze sichert die eine Hälfte des Treffers — dass *unser* Präfix stabil ist. Die andere Hälfte — dass **dieselbe Maschine** es sieht — normiert die [Cache-Affinität](../concepts/endpoint-affinity.md) über einen thread-stabilen Schlüssel ([D-063](./D-063-affinitaetsschluessel-am-thread.md)).
