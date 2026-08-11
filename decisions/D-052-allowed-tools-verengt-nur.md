---
id: decision:D-052-allowed-tools-verengt-nur
type: decision
title: allowed-tools eines Skills verengt, erweitert nie — und erzwingt nichts
description: allowed-tools eines Skills verengt, erweitert nie — und erzwingt nichts
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:tool-catalog-scaling
- predicate: uses
  target: concept:action-parity
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w10
status: stable
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
---

# D-052 — `allowed-tools` verengt, erweitert nie

## Kontext

Der Skill-Standard kennt ein optionales `allowed-tools` — eine Liste vorab freigegebener Werkzeuge, wirksam während der Skill aktiv ist. Das ist eine **vierte** Verengungsebene neben Expositions-Flag, `toolAllowlist` der [Agent-Definition](../glossary/agent-definition.md) und dem Umfang des aktiven [Modus](../glossary/mode.md). Die normierte Formel in Kap. 6 nennt drei.

Zugleich entsteht hier ein Trugschluss, der teuer werden kann: `allowed-tools` klingt nach einer Sicherheitszusage des Skills. Sie ist keine. Ein [Skill](../glossary/skill.md) ist eine Textdatei; er **deklariert**, er **erzwingt nichts**. Ein bösartiger Skill setzt das Feld schlicht nicht — oder setzt es weit.

## Alternativen

1. **Feld ignorieren** — verliert eine sinnvolle Katalog-Hygiene für Skills, die nur lesen sollen.
2. **Feld als Berechtigung behandeln** — ein Skill könnte sich damit Werkzeuge geben. Bei fremden Skills wäre das eine Rechteausweitung durch eine heruntergeladene Datei.
3. **Feld als reine Verengung in die bestehende Formel aufnehmen; Durchsetzung bleibt beim System.**

## Entscheidung

Variante 3. Die Formel aus Kap. 6 wird um ein Glied erweitert:

```text
effektiv =  agentTool-exponiert
          ∩ AgentDefinition.toolAllowlist
          ∩ (Modus.modeToolAllowlist ?? alles)
          ∩ (Skill.allowedTools ?? alles)
          \ Modus.modeToolDenylist
```

- **Ein Skill kommt nie über den Modus hinaus, ein Modus nie über die Agent-Definition.** Jede Ebene kann nur schneiden.
- **Die Durchsetzung sitzt in der Operation, nicht im Skill.** Die Invariante aus Kap. 6 gilt unverändert: Katalog-Sichtbarkeit ersetzt nie die Autorisierung. Wer einen Skill als Schutzmechanismus liest, schützt nichts.
- **Fehlt das Feld, ändert sich nichts** — Default ist uneingeschränkt, wie bei den Modus-Listen.

**Fremde Skills** werden zugelassen. Die Verantwortung liegt bei dem, der sie installiert; ein Signatur- oder Provenienzkonzept führt dieser Plan nicht ein. Das trägt, **solange Installierender und Konsequenztragender dieselbe Partei sind** — im Repository der Entwickler-KI ist das der Fall. In der [Resource-Kaskade](../concepts/agent-resource-scoping.md) ist es das nicht: ein Skill auf Organisations-Scope wirkt auf Nutzer, die ihn nie gesehen haben. Wer dort fremde Skills zulässt, braucht einen Freigabeschritt; das ist eine Host-Entscheidung (Checkliste #37) und keine Norm dieses Plans.

## Konsequenzen

- Positiv: Ein Nur-Lese-Skill kann seinen Werkzeugumfang sauber ausdrücken, ohne dass daraus je eine Rechteausweitung wird.
- Positiv: Die Formel bleibt **eine** Formel. Vier Ebenen, ein Ausdruck, an einer Stelle implementiert.
- Negativ: Das Feld ist im Standard als experimentell markiert und wird nicht überall unterstützt. Ein Skill darf sich deshalb nicht darauf verlassen, dass die Verengung woanders greift.
- Grenze: Injektionsschutz für Skill-Inhalte ist damit **nicht** geregelt. Ein Skill wird zu [Instructions](../glossary/instructions.md) und trägt Autorität — anders als ein Tool-Ergebnis, das [D-016](./D-016-returns-untrusted-content.md) als Daten kapselt.
