---
id: decision:D-023-payload-blob-empfehlung
type: decision
title: Payload-Blob-Entity als Empfehlung, nicht als Vorgabe
description: Payload-Blob-Entity als Empfehlung, nicht als Vorgabe
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: specified_in
  target: blueprint:kap-05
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

# D-023 — Payload-Blob-Entity als Empfehlung, nicht als Vorgabe

## Kontext

Der Blueprint fordert Speicherneutralität — und schrieb zugleich ein konkretes LlmPayloadBlob-Entity vor. Eine reale Umsetzung (Inline-Refs + S3-Sync) erfüllte den Zweck ohne das Entity.

## Alternativen

1. **Entity als Pflicht** — verletzt das eigene Prinzip; erzwingt Schema ohne Mehrwert.
2. **Anforderung statt Schema:** [Payloads](../glossary/payload.md) als austauschbare, verschlüsselte Storage-Referenz, entkoppelt von [Call](../glossary/call.md)/ToolExecution; das Blob-Entity als Empfehlung bei Payload-Sharing/Dedup, Inline-Refs zulässig.

## Entscheidung

Variante 2.

## Konsequenzen

- Positiv: der Blueprint ist konsistent mit sich selbst; reale Umsetzungen sind konform statt „akzeptierte Abweichung".
- Negativ: keine — die Anforderung (Entkopplung, Verschlüsselung, Austauschbarkeit) bleibt voll bestehen.
