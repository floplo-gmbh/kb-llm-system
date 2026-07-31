---
id: decision:D-015-deltas-nicht-persistieren
type: decision
title: Deltas nicht persistieren — Reconnect über den Mindestvertrag
description: Deltas nicht persistieren — Reconnect über den Mindestvertrag
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:event-routing-policy
- predicate: specified_in
  target: blueprint:kap-11
- predicate: taught_in
  target: guide:modul-w7
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
sources:
- id: task-111
  resource: 'interne Gap-Analyse Task 111 (Nuxony): code-verifizierter Abgleich Ist-System
    gegen Blueprint'
  title: Gap-Analyse Task 111
  author: human:bjoern
  last_modified: 2026-07-11
---

# D-015 — Deltas nicht persistieren — Reconnect über den Mindestvertrag

## Kontext

Sollen Streaming-Deltas (message.delta) gespeichert werden, damit ein Reconnect den bisherigen Text nachspielen kann?

## Alternativen

1. **Alle Deltas persistieren** — Speicher ohne Informationsgewinn: der Endzustand liegt vollständig in Audit-Payload bzw. Message.
2. **Nur Lifecycle persistieren** + kurzlebiger Ring-Buffer als *Optimierung*; Reconnect-Mindestvertrag: Lifecycle-Replay + Zustand „[Run](../glossary/run.md) läuft" + finale Inhalte nach `run.completed` via Adapter-Persistenz.

## Entscheidung

Variante 2. Der Mindestvertrag gilt für jede Implementierung — er folgt zwingend aus der Nicht-Persistenz.

## Konsequenzen

- Positiv: schlanker `LlmEventLog`; ehrliches, planbares Reconnect-Verhalten.
- Negativ: nach Reconnect fehlt der Zwischentext bis zum Run-Ende — bewusst („Antwort wird generiert").
