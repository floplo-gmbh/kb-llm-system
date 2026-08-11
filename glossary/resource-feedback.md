---
id: term:resource-feedback
type: glossary
title: Resource Feedback
term_de: Resource-Rückmeldung
description: Eine belegte Meldung, dass eine Agent-Resource in einer bestimmten Version
  im Betrieb nicht getragen hat.
maturity: final
tags: [begriff]
relations:
- predicate: uses
  target: term:agent-resource
- predicate: uses
  target: term:run
- predicate: decided_in
  target: decision:D-053-feedback-als-action
- predicate: specified_in
  target: blueprint:kap-14
status: stable
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
---

# Resource Feedback

*Deutsch: Resource-Rückmeldung*

Eine **belegte Meldung**, dass eine [Agent-Resource](./agent-resource.md) — [Skill](./skill.md), [Modus](./mode.md) oder [Instructions](./instructions.md) — in einer bestimmten **Version** im Betrieb nicht getragen hat.

Drei Eigenschaften machen sie aus:

- **Zielgenau:** Sie zeigt auf Pfad, Scope *und* Version. Eine Meldung ohne Version altert nicht mit ihrem Gegenstand.
- **Belegt:** Sie trägt `runId` (und wo nötig `stepId`) statt einer Nacherzählung. Ohne Evidenzverweis ist sie eine Meinung.
- **Auflösbar:** Sie endet mit Zustand und Begründung — auch beim Verwerfen ([D-054](../decisions/D-054-aufloesung-statt-loeschung.md)).

Erfasst wird sie über **eine** [Action](./action.md), die für [Agent](./agent.md), Nutzer und System unterschiedlich exponiert ist; der [Caller](./caller.md) unterscheidet sie im Audit.

**Abgrenzung:** Ein Resource Feedback ist keine Bewertung der Antwort („Daumen runter") und kein Fehlerprotokoll des Systems. Es benennt eine **Wissenslücke oder Fehlanleitung an einer benannten Stelle** — deshalb ist es überhaupt auswertbar.
