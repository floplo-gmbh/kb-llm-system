---
id: bundle:readme
type: reference
title: Bundle-README
description: 'Einstieg ins Bundle: drei Lesewege, Wissensarten und Konventionen.'
tags: [spezifikation]
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# LLM-System von Grund auf — Knowledge Bundle

Ein self-contained, auditierbares LLM-/Agent-/Chatbot-System — als **verknüpfte Wissensbasis** nach dem Open-Knowledge-Muster: Architektur-Blueprint, geführte Umsetzung, Konzepte, Entscheidungen und Glossar in einem Repository, plattform- und framework-unabhängig.

## Drei Lesewege

**„Ich will verstehen"** → starte in [`concepts/`](./concepts/) (Wie funktionieren die Mechanismen?) und [`glossary/`](./glossary/) (Was bedeuten die Begriffe?). Jedes Konzept ist self-contained lesbar.

**„Ich will bauen"** → starte mit der [Serien-Übersicht](./guide/00-uebersicht.md). Der Guide führt in 10 Schritten + 16 Wahlmodulen vom ersten LLM-Call zum autonomen Agenten — jeder Schritt endet lauffähig und hat eine **Konformitätsprüfung**, die deine Entwickler-KI report-first gegen deinen Code ausführt.

**„Ich will nachschlagen"** → der [Blueprint](./blueprint/00-index.md) ist der normative Plan (17 Kapitel), [`reference/`](./reference/) enthält die Spezifikations-Artefakte (Datenmodell, Event-Katalog, Tool-Deskriptor, Fehlertaxonomie, Umsetzungs-Checkliste), [`decisions/`](./decisions/) die Begründungen im ADR-Stil.

## Wie das Bundle organisiert ist

| Verzeichnis | Wissensart | Beantwortet |
|---|---|---|
| `glossary/` | term | Was ist X? |
| `concepts/` | concept | Wie funktioniert X? |
| `decisions/` | decision | Warum X statt Y? |
| `blueprint/` | blueprint | Was gilt? (normativ) |
| `guide/` | guide | Wie komme ich hin? (didaktisch) |
| `reference/` | reference | Wie lautet die Spec? |
| `examples/` | example | Wie sieht es real aus? |

**Anti-Duplikations-Regel:** Jede Wissensart beantwortet genau ihre Frage und *verlinkt* für alles andere. Blueprint-Kapitel erklären nicht — sie legen fest und verweisen auf Konzepte, Entscheidungen und Begriffe.

**Format:** Das Bundle zielt auf das [Open Knowledge Format v0.2](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md) — Markdown mit YAML-Frontmatter, `index.md` je Verzeichnis für progressive Offenlegung, [`log.md`](./log.md) als Änderungshistorie, Provenienz über `generated` und `sources`. Konformität und die zwei bewussten Erweiterungen (`id`, typisierte `relations`) sind in [OKF-Konformität](./concepts/okf-conformance.md) und [D-042](./decisions/D-042-okf-v02-zielformat.md) dokumentiert.

**Vertrauensangabe:** `generated` steht auf jedem Knoten, `verified` **auf keinem** — der Inhalt ist maschinell erzeugt und abschnittsweise fachlich geprüft, aber nicht Datei für Datei formell abgenommen. Das Feld wird gesetzt, wo eine Prüfung tatsächlich stattgefunden hat.

**Relationen:** Im Fließtext stehen normale relative Markdown-Links (GitHub-konform). Zusätzlich trägt jede Datei ihre Relationen strukturiert im Frontmatter (`relations:` mit kontrolliertem Prädikat-Vokabular, siehe [`manifest.yaml`](./manifest.yaml)) — maschinenlesbar für Knowledge-Graph- und Vektor-Ingestion.

## Integrität

Zwei Skripte, beide Deno, beide CI-tauglich über den Exit-Code. `deno run --allow-read --allow-write scripts/build_indexes.ts` erzeugt die neun `index.md` aus `title` + `description` der Knoten und leitet die Zählungen im Root-Index ab, statt sie zu pflegen; mit `--check` schreibt es nichts und schlägt fehl, sobald ein Index veraltet ist. `log.md` bleibt handgepflegt und wird nie überschrieben.

`deno run --allow-read --allow-run=git scripts/check_bundle.ts` prüft deterministisch in zwei Teilen: **OKF-v0.2-Konformität** (Frontmatter, `type`, reservierte Dateinamen, `status`-Vokabular, Actor-Konvention, `sources`, `okf_version`) und **Bundle-Erweiterungen** (eindeutige IDs, auflösbare Relationen, Typ-Verzeichnis-Zuordnung, keine toten Links, vorhandene `description`, `term_de` auf jedem Begriff). Zwei Checks laufen gegen die Versionsverwaltung bzw. den Konformitätsknoten: `generated.at` muss zum letzten inhaltlichen Commit passen (Bulk-Commits mit `[bulk]`-Marker ausgenommen), und jedes Frontmatter-Feld muss in [`concepts/okf-conformance.md`](./concepts/okf-conformance.md) dokumentiert sein. Erreichte `stale_after`-Daten erscheinen als Hinweis.

## Status

Ausgearbeitet, Stand Blueprint v2.10: Glossar (42 Begriffe, englische Lemmata mit deutscher Entsprechung in `term_de`), Konzepte (30), Entscheidungen (73 ADRs), Blueprint (17 verlinkte Kapitel inkl. v2.1-/v2.2-/v2.3-Ergänzungen), Guide (10 Schritte + 16 Wahlmodule), Referenz-Artefakte „Funktionskatalog der Chat-Oberfläche“, „Prompt Caching“, „Agent Skills — Format“ und „OTel-GenAI-Vokabular“. Format: OKF v0.2. Knoten mit `status: draft` sind definierte Platzhalter mit benannter normativer Quelle. Verbleibende `status: stub`-Dateien (reference/, examples/) sind definierte Platzhalter mit benannter normativer Quelle.
