---
id: term:run
type: term
title: Run
term_de: Vorgang
description: Ein logischer Vorgang mit Topic (warum existiert er), Subject (womit
  hängt er fachlich zusammen), Status und Token-/Kostensummen.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-02
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Run

Ein **logischer Vorgang** mit [Topic](topic.md) (warum existiert er), [Subject](subject.md) (womit hängt er fachlich zusammen), Status und Token-/Kostensummen. Eine Chat-Nachricht, ein Klassifikations-Job und ein Cron-Agent-Lauf sind alle Runs — derselbe Ausführungs- und Audit-Pfad.

Runtime-Runs bestehen aus einer geordneten Folge von [Steps](./step.md); Single-Invocation-Runs führen ihre [Calls](call.md) direkt. Merksatz: *„Alles ist ein Run" heißt nicht „alles ist eine Loop."*
