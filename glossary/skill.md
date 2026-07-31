---
id: term:skill
type: term
title: Skill
term_de: Wissenseinheit
description: 'Eine abrufbare Wissenseinheit für den Agenten: eine Markdown-Datei mit
  Frontmatter (name, description) und einem Anleitungs-Körper.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
- predicate: uses
  target: term:mode
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Skill

Eine **abrufbare Wissenseinheit** für den Agenten: eine Markdown-Datei mit Frontmatter (`name`, `description`) und einem Anleitungs-Körper. Dauerhaft im [System-Prompt](./system-prompt.md) steht nur Name plus Beschreibung; der Körper wird **bei Bedarf nachgeladen** ([Progressive Offenlegung](../concepts/progressive-disclosure.md)). Abzugrenzen von [Instructions](./instructions.md) (gelten immer) und [Working Memory](./working-memory.md) (Zustand statt Anleitung).

**Zwei unabhängige Achsen:** *Sichtbarkeit* — **intern** (gehört dem Produkt, steht nicht im Skill-Katalog des Prompts und nicht in der Skill-Verwaltung) oder **User/Org** (sichtbar, verwaltbar über die [Resource-Kaskade](../concepts/agent-resource-scoping.md)). *Bindung* — **global** (immer verfügbar) oder **modus-gebunden** (nur bei aktivem [Modus](./mode.md)). Interne Skills werden aus den Instructions oder dem Modus-Körper heraus benannt und dann geladen; User-Skills bleiben in jedem Modus verfügbar.

Ein `eager`-Flag gibt es bewusst nicht: was immer vollständig im Prompt stehen muss, ist Modus-Körper, nicht Skill ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)).
