---
id: decision:D-027-keine-template-engine
type: decision
title: Prompt Assembly ohne Template-Engine — SectionBuilder statt Platzhalter-Sprache
description: Prompt Assembly ohne Template-Engine — SectionBuilder statt Platzhalter-Sprache
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:prompt-assembly-pipeline
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-027 — Prompt Assembly ohne Template-Engine — SectionBuilder statt Platzhalter-Sprache

## Kontext

Der [System-Prompt](../glossary/system-prompt.md) wird aus Sektionen komponiert. Braucht es Templating (Platzhalter, Bedingungen) in den [Instructions](../glossary/instructions.md)?

## Alternativen

1. **Template-Engine in Prompts** — eine zweite, schwer testbare Logikebene in Strings; Bedingungen in Prosa sind eine Debugging-Hölle.
2. **Code-Builder:** Sektionen werden von SectionBuildern erzeugt, Instructions-Prosa bleibt Prosa; höchstens einfache Laufzeit-Variablen im Laufzeitkontext-Abschnitt.

## Entscheidung

Variante 2, mit normierter Sektionsreihenfolge und stabilen Sektions-Markern (Audit-Lesbarkeit).

## Konsequenzen

- Positiv: Logik ist testbarer Code; Prompts bleiben lesbar und diffbar.
- Negativ: dynamische Anteile erfordern einen Builder statt eines schnellen Platzhalters — gewollte Hürde.
