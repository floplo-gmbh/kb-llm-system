---
id: decision:D-019-edit-als-v2
type: decision
title: Regenerate in V1, Edit (Branching) in V2 — Revision-Feld ab Tag 1
description: Regenerate in V1, Edit (Branching) in V2 — Revision-Feld ab Tag 1
maturity: final
tags: [entscheidung]
relations:
- predicate: specified_in
  target: blueprint:kap-12
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: claude/opus-5, at: 2026-07-10 00:00:00+00:00 }
---

# D-019 — Regenerate in V1, Edit (Branching) in V2 — Revision-Feld ab Tag 1

## Kontext

Nutzer wollen Antworten neu generieren und Nachrichten editieren.

## Alternativen

1. **Beides V1** — Edit erzeugt Konversations-Branching (mehrere Zweige, Invalidierung nachfolgender Nachrichten): UI- wie modellseitig teuer.
2. **Regenerate V1** (neuer [Run](../glossary/run.md) derselben User-Message, alte Antwort erhält `supersededBy`), **Edit V2**; das Revision-Feld existiert ab V1.

## Entscheidung

Variante 2.

## Konsequenzen

- Positiv: der häufigste Bedarf (Regenerate) ist billig gedeckt; Edit bleibt additiv nachrüstbar.
- Negativ: totes Feld bis V2 — bewusste Schema-Vorsorge für bereits fixiertes Design.
