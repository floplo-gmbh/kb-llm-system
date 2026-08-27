---
id: decision:D-073-frontmatter-vokabular-abgeschlossen
type: decision
title: Das Frontmatter-Vokabular ist abgeschlossen und vollständig dokumentiert
description: Das Frontmatter-Vokabular ist abgeschlossen und vollständig dokumentiert
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:okf-conformance
- predicate: depends_on
  target: decision:D-042-okf-v02-zielformat
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# D-073 — Das Frontmatter-Vokabular ist abgeschlossen und vollständig dokumentiert

## Kontext

[D-042](./D-042-okf-v02-zielformat.md) hat OKF v0.2 als Zielformat gesetzt, und `concepts/okf-conformance.md` beschreibt die umgesetzten Feldfamilien sowie drei bewusste Erweiterungen: `id`, `term_de`, `relations`.

Eine Prüfung über alle 201 Knoten zeigt jedoch **zehn weitere Felder** im Frontmatter, die dort nicht vorkommen: `maturity`, `part_of` (auf oberster Ebene), `source`, `serie`, `modul`, `schritt`, `voraussetzung`, `version`, `blueprint`, `blueprint-kapitel`. Für ein Bundle, dessen Zweck Portabilität ist, ist eine undokumentierte Felderweiterung die schwerwiegendste Abweichung — ein fremder Konsument darf unbekannte Schlüssel nicht ablehnen, aber er kann sie auch nicht nutzen.

Drei dieser Felder haben zusätzlich ein eigenes Problem:

- **`maturity` dupliziert `status`.** Werte: `final` (194) und `draft` (7) gegen `stable` (193), `draft` (7), `deprecated` (1). Bis auf einen einzigen Knoten sind beide Felder dieselbe Information. `okf-conformance.md` sagt außerdem, `status` habe „das frühere `final`/`stub`" abgelöst — die Ablösung ist nie zu Ende geführt worden.
- **`part_of` ist doppelt belegt.** Auf oberster Ebene bedeutet es „gehört zur Kapitelreihe Blueprint", als Relationsprädikat bedeutet es „gehört zum Bundle". Dasselbe Wort, zwei Bedeutungen — genau die Mehrdeutigkeit, die dieses Bundle bei der Backtick-Frage ausdrücklich abgelehnt hat.
- **`source` ist nicht mehr wahr.** Die 17 Kapitel verweisen auf drei verschiedene Versionen des Ursprungsdokuments (v2.5.0, v2.6.0, v2.9.0), während der Blueprint bei v2.10 steht.

## Alternativen

1. **Alles dokumentieren, nichts entfernen.** Billigste Änderung. Die Redundanz und die Doppelbelegung bleiben — dokumentiert, aber nicht behoben.
2. **`maturity` mit eigener Bedeutung versehen** (etwa redaktionelle Tiefe gegen Lebenszyklus) und 201 Knoten neu einstufen. Teuer, und die Trennlinie wäre erfunden statt vorgefunden.
3. **Redundantes entfernen, Gebrauchtes dokumentieren, Vokabulare schließen.**

## Entscheidung

Variante 3.

1. **`maturity` entfällt ersatzlos.** Der Lebenszyklus steht in `status`. Ein zweites Feld mit identischer Aussage ist keine Redundanz zur Sicherheit, sondern eine zweite Wahrheit, die auseinanderlaufen kann — und an einer Stelle bereits auseinandergelaufen ist.
2. **`status` hat genau drei Werte:** `stable`, `draft`, `deprecated`. Ein Knoten mit `deprecated` **muss** seinen Nachfolger als Relation `superseded_by` führen. Ohne diese Relation ist eine Ablösung nur Prosa und für einen Graphen unsichtbar.
3. **Das Top-Level-Feld `part_of` entfällt.** Die Zugehörigkeit zur Kapitelreihe steht bereits im Verzeichnis; das Prädikat `part_of` behält damit genau eine Bedeutung.
4. **`source` bleibt, beschreibt aber ausdrücklich die Erstkonsolidierung und wird nicht fortgeschrieben.** Es ist eine Herkunftsangabe, keine Versionsangabe. Wer es als Letzteres liest, wird durch die Dokumentation korrigiert.
5. **Die Guide-Felder `serie`, `modul`, `schritt`, `voraussetzung`, `version`, `blueprint` und `blueprint-kapitel` werden dokumentiert und bleiben.** Sie tragen Reihenfolge, Voraussetzungen und die Rückbindung des Lernpfads an die normativen Kapitel und haben keine Entsprechung in OKF.
6. **Das Vokabular ist ab hier abgeschlossen.** Ein neues Frontmatter-Feld ist eine Änderung an `okf-conformance.md`, nicht eine stillschweigende Ergänzung an einem Knoten.

## Konsequenzen

- Positiv: Ein fremder Konsument kann das Bundle vollständig lesen, ohne Felder raten zu müssen. Das war der erklärte Zweck von D-042 und ist bis heute nicht eingelöst gewesen.
- Positiv: `status` ist die einzige Aussage über den Lebenszyklus. Ein Widerspruch zwischen zwei Feldern ist ausgeschlossen, weil es nur noch eines gibt.
- Negativ: Die Entfernung berührt 201 Dateien. Der Diff ist groß und inhaltsleer, was jede Durchsicht des Änderungssatzes erschwert — deshalb gehört sie in einen eigenen Commit.
- Negativ: `superseded_by` ist ein neues Prädikat und muss ins kontrollierte Vokabular des Manifests. Ein Prädikat mehr ist eine Verpflichtung mehr.
- Grenze: Ob `llm-blueprint.md` weiter gepflegt wird, entscheidet dieser Knoten nicht. Er legt nur fest, dass `source` die Erstkonsolidierung beschreibt — bleibt das Dokument in Bewegung, braucht es dafür einen eigenen Mechanismus.
