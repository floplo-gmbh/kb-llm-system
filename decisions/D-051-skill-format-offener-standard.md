---
id: decision:D-051-skill-format-offener-standard
type: decision
title: Skill-Format ist der offene Standard; eigene Felder ausschliesslich unter metadata
description: Skill-Format ist der offene Standard; eigene Felder ausschliesslich unter
  metadata
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:progressive-disclosure
- predicate: defines
  target: term:skill
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
status: stable
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
---

# D-051 — Skill-Format ist der offene Standard

## Kontext

Der Plan definierte einen [Skill](../glossary/skill.md) bisher als Markdown-Datei mit `name` und `description`. Das deckt sich mit dem inzwischen etablierten offenen Standard — aber nur an der Oberfläche. Der Standard beschreibt ein **Verzeichnis** mit optionalen `scripts/`, `references/` und `assets/`, und er erlaubt im Frontmatter **ausschließlich** sechs Schlüssel. Jeder weitere ist ein Validierungsfehler.

Damit kollidieren die beiden Achsen aus v2.2 — Sichtbarkeit (intern / User-Org) und Bindung (global / modus-gebunden) — ebenso wie das Scope-Feld. Als Top-Level-Felder machen sie jede Skill-Datei unportabel.

## Alternativen

1. **Eigenes Format** — volle Freiheit, aber Skills laufen nur im eigenen System. Bei einem Aufbau, in dem dieselbe Wissenseinheit die Entwickler-KI *und* den Laufzeit-Agenten bedienen soll ([Audit als Werkzeug](../concepts/audit-as-tooling.md)), ist das ein doppelter Bestand.
2. **Standard, Achsen als Top-Level-Felder** — sieht sauber aus und fällt bei der Validierung durch.
3. **Standard, Achsen unter `metadata`.**

## Entscheidung

Variante 3.

- **Das Skill-Format ist der offene Standard**, in Verzeichnisform mit `SKILL.md` als Pflichtdatei. Die harten Constraints — `name` gleich Ordnername, Zeichensatz, `description` unter 1024 Zeichen, keine spitzen Klammern im Frontmatter — sind verbindlich und deterministisch prüfbar; die Liste steht in [Agent Skills — Format](../reference/agent-skills-format.md).
- **Bundle-eigene Angaben liegen unter `metadata`:** `visibility`, `binding`, `modeKey`, `scope`. Andere Runtimes ignorieren den Block, dieses System liest ihn.
- **Ein Skill-Verzeichnis ist ein Pfadpräfix über mehreren [Agent-Resources](../glossary/agent-resource.md)**, kein einzelner Datensatz. `AgentResource` bleibt unverändert; die [Resource-Kaskade](../concepts/agent-resource-scoping.md) greift damit auf Dateiebene statt nur ganz oder gar nicht.
- **Das Laden hat drei Stufen**, nicht zwei: Metadaten immer, Körper bei Aktivierung, Ressourcen auf Abruf. Die dritte Stufe ist neu und ändert die Budgetierung — ein Skill darf umfangreiches Material mitbringen, solange nur der Körper in den Kontext geht.

## Konsequenzen

- Positiv: Dieselbe Wissenseinheit bedient Entwickler-KI und Laufzeit-Agent aus einem Bestand. Migration bestehender Skills ist ein Verschieben von vier Feldern.
- Positiv: Die dritte Ladestufe erlaubt Skills mit Nachschlagematerial, ohne den Körper zu sprengen — dasselbe Muster wie [Progressive Materialisierung](../concepts/progressive-materialization.md), jetzt innerhalb eines Skills.
- Negativ: Verschachtelte Felder statt flacher, und `metadata` ist unvalidiert — die Prüfung der eigenen Felder liegt bei diesem System.
- Negativ: Der Standard entwickelt sich außerhalb dieses Plans weiter. Deshalb liegt er als Referenzknoten mit `stale_after` vor und nicht im Blueprint.
- Nicht Teil: Vertrauen und Herkunft fremder Skills — siehe [D-052](./D-052-allowed-tools-verengt-nur.md) und Checkliste #37.
