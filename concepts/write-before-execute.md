---
id: concept:write-before-execute
type: concept
title: Write-before-execute
description: Vorsatz persistieren, dann ausführen, dann Ergebnis persistieren — die
  Grundlage jeder Crash-Recovery.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:step
- predicate: decided_in
  target: decision:D-009-write-before-execute
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Write-before-execute

**Problem:** Ein LLM-Call oder ein Tool-Aufruf ist ein langlebiger externer Vorgang. Crasht der Prozess mittendrin, muss das System hinterher wissen: *Was war unterwegs, als es starb?* Eine DB-Transaktion um den Vorgang zu legen scheitert — niemand hält eine Transaktion über einen sekundenlangen HTTP-Call offen.

**Mechanismus:** Vor jeder Ausführung wird der Vorsatz persistiert und committet; erst dann wird ausgeführt; danach wird das Ergebnis persistiert und committet.

```
step = persist(Step{ status: RUNNING, type, input })   // commit
result = execute(step)                                  // langlebig, kann crashen
persist(step{ status: COMPLETED, result })              // commit
```

**Die Garantie:** Es gibt keinen Zustand, in dem etwas ausgeführt wurde, wovon keine Spur existiert. Ein [Step](../glossary/step.md) im Status `RUNNING` ohne Ergebnis ist die **Crash-Evidenz** — die [Step-Zustandsmaschine](./step-state-machine.md) entscheidet dann typabhängig über Recovery (LLM-Step: neu ausführen; nicht-idempotenter Tool-Step: suspendieren, siehe [D-005](../decisions/D-005-suspended-statt-auto-retry.md)).

**Embryonale Form:** Das Muster taucht zuerst beim Audit auf ([Guide Schritt 2](../guide/schritt-02-audit.md)): Der Request-Payload wird *vor* dem Senden geschrieben. Die Step-Persistenz ([Guide Schritt 8](../guide/schritt-08-robustheit.md)) ist dieselbe Idee, zum tragenden Prinzip erhoben.
