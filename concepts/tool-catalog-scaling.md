---
id: concept:tool-catalog-scaling
type: concept
title: Tool-Katalog-Skalierung
description: Schnitt, Sichtbarkeit und Katalog-Stufen halten die Tool-Menge klein
  genug für gute Modellauswahl.
maturity: final
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:action-parity
- predicate: uses
  target: concept:progressive-disclosure
- predicate: uses
  target: concept:chat-modes
- predicate: uses
  target: concept:progressive-materialization
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w9
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# Tool-Katalog-Skalierung

**Problem:** Mit [Action-Parität](./action-parity.md) wächst die Tool-Menge mit der Anwendung. Aber jedes sichtbare [Tool](../glossary/tool.md) belegt Kontext *und* Aufmerksamkeit: Lange, überlappende Tool-Listen verschlechtern messbar die Auswahlqualität des Modells. Allowlists allein lösen das nicht — sie beantworten „darf", nicht „wie viele".

**Mechanismus — drei Hebel, in dieser Reihenfolge:**

1. **Schnitt:** Die Operationsmenge wie eine gepflegte API entwerfen, nicht wie eine Liste von UI-Knöpfen. Ein CRUD-artiges `update` mit optionalen Feldern statt `update_name`, `update_color`, `update_order`. Generische Abfrage-Tools statt eines Lese-Tools pro Filter.
2. **Sichtbarkeit:** UI-interne und rein programmatische Operationen per [Exposure Flag](../glossary/exposure-flag.md) aus der Modellsicht nehmen. Nicht mehr benutzte Operationen entfernen statt exponiert liegenzulassen.
3. **Katalog-Stufen:** Nicht alles gleichzeitig zeigen — ein kompakter Standardkatalog plus ein **Such-Tool** (`tool_search`), über das seltene Tools bei Bedarf auffindbar bleiben. Dasselbe Muster wie bei [Skills](./progressive-disclosure.md), nur für Fähigkeiten statt Wissen.

**Der [Modus](../glossary/mode.md) ist die natürliche Katalog-Stufe (v2.2):** Statt eines global „kompakten Standardkatalogs" bestimmt der aktive [Modus](./chat-modes.md) den Umfang — er ist der Kontext, der ohnehin sagt, worum es gerade geht. Zwei Regeln dazu:

- **Default uneingeschränkt.** Ein Modus zeigt zunächst alles, was die [Agent-Definition](../glossary/agent-definition.md) erlaubt. Ein Modus ist ein Hinweis auf die Funktion, kein Käfig: auch mitten in einem Vorgang kann ein Nutzer legitim etwas Themenfremdes brauchen. `modeToolAllowlist` und `modeToolDenylist` sind optional (Formel in Kap. 6).
- **`tool_search` sucht innerhalb des effektiven Umfangs**, nicht global. Sonst findet das Modell Werkzeuge, an denen es anschließend scheitert — verwirrender als sie nie zu sehen.

**Ein Muster für alle drei Kataloge:** Werkzeuge, [Skills](../glossary/skill.md) und Modi folgen derselben Mechanik — *wenige Einträge vollständig in die Sektion, viele hinter ein Such-Tool* (`tool_search`, `mode_search`). Die Schwelle ist eine Host-Entscheidung, das Muster nicht.

**Deterministische Absicherung:** Ein Audit-Skript, das ungenutzte und redundante Operationen meldet (beratend, nicht blockierend), hält den Katalog über Jahre schlank — dieselbe Philosophie wie die Konformitätsprüfungen des Guides.

**Musterfamilie:** Katalog billig, Materialisierung auf Abruf — dasselbe Prinzip trägt Wissen ([progressive Offenlegung](./progressive-disclosure.md)) und Daten ([Progressive Materialisierung](./progressive-materialization.md)). Hier ist es auf *Fähigkeiten* angewandt.

**Grenzen:** Ein Such-Tool kostet einen zusätzlichen Schritt; es lohnt sich erst ab etwa zwei bis drei Dutzend Tools. Vorher sind Schnitt und Sichtbarkeit die wirksameren Hebel.
