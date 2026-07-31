---
id: concept:json-schema-strategiekette
type: concept
title: JSON-Schema-Strategiekette
description: Nativ, Tool-Trick oder Prompt-Retry — mit lokaler Validierung als unverhandelbarer
  Konstante.
maturity: final
tags: [mechanismus]
relations:
- predicate: decided_in
  target: decision:D-004-schema-strategiekette
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-04
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# JSON-Schema-Strategiekette

**Problem:** Structured Output soll garantiert schema-konform sein — aber Provider-Support variiert von nativ über halbherzig bis gar nicht.

**Mechanismus — drei Stufen, absteigend nach Qualität:**

1. **Natives `response_format`**, wenn die Capability vorhanden ist.
2. **Tool-Trick:** ein erzwungener Single-Tool-Call, dessen Parameter-Schema das gewünschte Schema ist — funktioniert überall, wo [Tools](../glossary/tool.md) funktionieren.
3. **Prompt-Anweisung + Feedback-Retry:** Schema in den Prompt, Antwort lokal validieren, Fehler als Feedback zurück, maximal N Versuche.

**Die eine unverhandelbare Regel: lokal validiert wird immer** — auch bei Stufe 1. Der Client-Vertrag lautet „schema-konformes `structured`-Feld oder `SchemaValidationError`" und darf nicht vom [Provider](../glossary/provider.md) abhängen ([D-004](../decisions/D-004-schema-strategiekette.md)).

**Grenzen:** Stufe 3 kostet Tokens (begrenzt durch N); Streaming von partiellem strukturiertem JSON ist bewusst V2.
