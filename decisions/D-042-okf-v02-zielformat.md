---
id: decision:D-042-okf-v02-zielformat
type: decision
title: OKF v0.2 als Zielformat — typisierte Relationen als deklarierte Erweiterung
description: OKF v0.2 als Zielformat — typisierte Relationen als deklarierte Erweiterung
maturity: final
tags: [entscheidung, meta]
relations:
- predicate: constrains
  target: concept:okf-conformance
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
stale_after: 2027-01-31
sources:
- id: okf-spec
  resource: https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md
  title: Open Knowledge Format (OKF) — Spezifikation v0.2
  author: org:GoogleCloudPlatform
  last_modified: 2026-06-22
---

# D-042 — OKF v0.2 als Zielformat

## Kontext

Das Bundle war ursprünglich OKF-*inspiriert*: Markdown mit Frontmatter, eigene Typen, eigenes Prädikat-Vokabular. Mit v0.2 existiert eine belastbare Spezifikation, die Provenienz, Vertrauen und Lebenszyklus zu Feldern erster Klasse macht — und die sich mit unseren eigenen Konventionen an zwei Stellen überschneidet (`status`, `timestamp`).

## Alternativen

1. **Eigenes Format behalten** — kein Werkzeug außerhalb dieses Repos kann das Bundle lesen; die Portabilitätsbehauptung im README wäre unbelegt.
2. **Vollständig auf OKF reduzieren** — hieße, die typisierten `relations` aufzugeben und den Graphen auf untypisierte Kanten zurückzubauen. Damit stürbe der eigentliche Mehrwert (gezielte Abfragen wie „welche Entscheidungen betreffen dieses Konzept").
3. **OKF v0.2 als Zielformat, Erweiterungen deklariert:** harte Konformität erfüllen, die neuen Familien nutzen, `id` und `relations` als dokumentierte Zusatzschlüssel führen.

## Entscheidung

Variante 3, mit einer bindenden Zusatzregel: **Jede typisierte Relation hat zusätzlich einen normalen Markdown-Link im Fließtext.** Die Relationen erweitern den Graphen, sie ersetzen ihn nie — ein reiner OKF-Konsument sieht dieselben Verbindungen, nur ohne Typisierung.

Konkrete Übernahmen: `status` auf das v0.2-Vokabular (`stable`/`draft`), `timestamp`/`date` → `generated.at`, `description` und `tags` durchgängig, `sources` statt des selbst erfundenen `origin`-Felds, `index.md` je Verzeichnis, Root-`log.md`, `okf_version` im Root-Index.

`verified` bleibt ungesetzt, bis eine Prüfung tatsächlich stattgefunden hat — pauschale Vertrauensbehauptungen wären genau die Praxis, die das Feld unbrauchbar macht.

## Konsequenzen

- Positiv: Das Bundle ist mit generischen OKF-Werkzeugen lesbar; Herkunft und Aktualität sind abfragbar statt in Prosa versteckt; die Index-Dateien liefern nebenbei die progressive Offenlegung, die wir im Guide selbst empfehlen.
- Negativ: Zwei parallele Identitätsbegriffe (Dateipfad laut Spezifikation, `id` als Erweiterung) — Preis für Umbenennungsstabilität, dokumentiert in [OKF-Konformität](../concepts/okf-conformance.md).
- Wartung: Die Prüfregeln wandern ins CI-Skript, damit Konformität nicht behauptet, sondern gemessen wird. Bei einer künftigen Spec-Version ist dieser ADR der Startpunkt.

### Verknüpfte Knoten

**Konzept:** [OKF-Konformität dieses Bundles](../concepts/okf-conformance.md)
