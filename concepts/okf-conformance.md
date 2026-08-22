---
id: concept:okf-conformance
type: concept
title: OKF-Konformität dieses Bundles
description: Wie das Bundle das Open Knowledge Format v0.2 erfüllt — und wo es es
  bewusst erweitert.
maturity: final
tags: [mechanismus, meta]
relations:
- predicate: constrains
  target: bundle:llm-system
- predicate: decided_in
  target: decision:D-042-okf-v02-zielformat
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
stale_after: 2027-01-31
sources:
- id: okf-spec
  resource: https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md
  title: Open Knowledge Format (OKF) — Spezifikation v0.2
  author: org:GoogleCloudPlatform
  last_modified: 2026-06-22
---

# OKF-Konformität dieses Bundles

**Problem:** Ein Wissensbündel ist nur so portabel wie das Format, in dem es liegt. Solange Struktur und Feldnamen selbst erfunden sind, kann kein fremdes Werkzeug es lesen — und jede Integration ist Sonderarbeit.

**Mechanismus:** Das Bundle zielt auf **OKF v0.2**. Die harten Konformitätsregeln sind erfüllt: jede nicht reservierte `.md`-Datei trägt parsebares YAML-Frontmatter mit nicht-leerem `type`, und die reservierten Namen `index.md` und `log.md` folgen der vorgegebenen Struktur. Deklariert wird die Zielversion mit `okf_version: "0.2"` im Root-`index.md` — dem einzigen Ort, an dem eine Index-Datei Frontmatter tragen darf.

**Umgesetzte v0.2-Familien:**

| Familie | Umsetzung hier |
|---|---|
| `description` | Ein-Satz-Zusammenfassung pro Knoten; speist die `index.md`-Einträge |
| `tags` | eine grobe Wissensart-Marke pro Knoten (`begriff`, `mechanismus`, `entscheidung`, …) |
| `status` | `stable` für fertige Knoten, `draft` für Platzhalter (ersetzt das frühere `final`/`stub`) |
| `generated` | Erzeuger und Zeitpunkt der letzten inhaltlichen Änderung, Actor-Konvention `<producer>/<version>` |
| `verified` | **bewusst nirgends gesetzt** — siehe unten |
| `sources` | Herkunft abgeleiteter Knoten mit `resource`, `title`, `author`, `last_modified` |
| `stale_after` | sparsam auf zeitgebundenen Knoten (Framework-Vergleich, dieses Konzept) |

**Bewusste Erweiterungen** — von OKF ausdrücklich erlaubt (Konsumenten dürfen unbekannte Schlüssel nicht ablehnen):

- **`id`** — eine stabile, pfadunabhängige Kennung (`typ:slug`). OKF leitet Identität aus dem Dateipfad ab; unsere IDs überleben zusätzlich Umbenennungen und Verschiebungen.
- **`term_de`** — die deutsche Entsprechung eines Begriffs. Das Bundle führt seine Lemmata **englisch** (`title`, Dateiname, `id`), weil es übersetzt werden soll und die englischen Begriffe dann die stabilen bleiben; der Fließtext ist deutsch und benutzt das englische Lemma. Damit die Zweisprachigkeit nicht verrottet, ist das Feld auf jedem `type: term` Pflicht und wird deterministisch geprüft (**B6**). `language: de` im Manifest beschreibt weiterhin die *Prosa*, nicht die Lemmata.
- **Begriffs-Markierung durch Links** — Glossarbegriffe werden im Fließtext als Markdown-Link auf ihr Lemma ausgezeichnet, und zwar bei der **Erstnennung pro Knoten**; weitere Nennungen bleiben blank. Bewusst **keine Backticks**: die sind im Bundle mit über 1300 Vorkommen für Bezeichner aus Code, Konfiguration und CLI belegt (`toolAllowlist`, `switch_mode`, `SUSPENDED`), und eine zweite Bedeutung desselben Zeichens wäre genau die Mehrdeutigkeit, die dieses Bundle vermeidet. Der Link leistet mehr als eine Auszeichnung: er ist auflösbar — für Menschen klickbar, für Agenten nachverfolgbar. Geprüft durch **B7** (Plural wird mitgeprüft; ausgenommen sind Codeblöcke, Inline-Code, Überschriften und vorhandener Linktext).
- **`relations`** — typisierte Kanten mit kontrolliertem Prädikat-Vokabular. OKF behandelt Links bewusst als *untypisierte* Kanten im Fließtext. Deshalb gilt hier die Regel: **Jede Relation hat zusätzlich einen normalen Markdown-Link im Text** (Abschnitt „Verknüpfte Knoten"), damit der Graph auch für einen reinen OKF-Konsumenten begehbar bleibt. Die Relationen sind Zusatznutzen, nie die einzige Verbindung.

**Warum `verified` leer bleibt:** Der Inhalt ist maschinell erzeugt und abschnittsweise fachlich geprüft, aber nicht Datei für Datei formell abgenommen. `verified` würde eine Vertrauensstufe behaupten, die es nicht gibt — und genau das soll das Feld verhindern. Es wird gesetzt, wenn und wo eine Prüfung tatsächlich stattgefunden hat, nie pauschal.

**Grenzen:** Der Typ `Attested Computation` und die Computation-Felder aus §10 der Spezifikation kommen hier nicht vor — das Bundle enthält keine berechneten Werte mit nachprüfbarem Ergebnis. Links bleiben relativ statt bundle-absolut (beide Formen sind zulässig; relative Pfade rendern in GitHub-Unterverzeichnissen korrekt).

### Verknüpfte Knoten

**Entscheidung:** [D-042 — OKF v0.2 als Zielformat](../decisions/D-042-okf-v02-zielformat.md)

**Werkzeug:** [`scripts/check_bundle.ts`](../scripts/check_bundle.ts) prüft die hier beschriebene Konformität deterministisch.
