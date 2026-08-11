---
id: term:skill
type: term
title: Skill
term_de: Wissenseinheit
description: 'Eine abrufbare Wissenseinheit für den Agenten: ein Verzeichnis mit einer
  SKILL.md (Frontmatter name/description plus Anleitungs-Körper) und optionalem Beiwerk.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
- predicate: uses
  target: term:mode
- predicate: decided_in
  target: decision:D-051-skill-format-offener-standard
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Skill

Eine **abrufbare Wissenseinheit** für den Agenten: ein **Verzeichnis** mit einer Pflichtdatei `SKILL.md` (Frontmatter `name`, `description` plus Anleitungs-Körper) und optional `scripts/`, `references/`, `assets/` ([offener Standard](../reference/agent-skills-format.md), [D-051](../decisions/D-051-skill-format-offener-standard.md)). Dauerhaft im [System-Prompt](./system-prompt.md) steht nur Name plus Beschreibung; der Körper wird **bei Bedarf nachgeladen**, die Beidateien erst auf Abruf — drei Stufen ([Progressive Offenlegung](../concepts/progressive-disclosure.md)). Abzugrenzen von [Instructions](./instructions.md) (gelten immer) und [Working Memory](./working-memory.md) (Zustand statt Anleitung).

**Zwei unabhängige Achsen:** *Sichtbarkeit* — **intern** (gehört dem Produkt, steht nicht im Skill-Katalog des Prompts und nicht in der Skill-Verwaltung) oder **User/Org** (sichtbar, verwaltbar über die [Resource-Kaskade](../concepts/agent-resource-scoping.md)). *Bindung* — **global** (immer verfügbar) oder **modus-gebunden** (nur bei aktivem [Modus](./mode.md)). Beide Achsen stehen unter `metadata`, weil der Standard keine eigenen Top-Level-Felder zulässt. Interne Skills werden aus den Instructions oder dem Modus-Körper heraus benannt und dann geladen; User-Skills bleiben in jedem Modus verfügbar.

Ein `eager`-Flag gibt es bewusst nicht: was immer vollständig im Prompt stehen muss, ist Modus-Körper, nicht Skill ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)).
