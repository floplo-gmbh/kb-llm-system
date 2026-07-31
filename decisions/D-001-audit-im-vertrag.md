---
id: decision:D-001-audit-im-vertrag
type: decision
title: auditContext als Pflichtparameter — Audit im Vertrag statt daneben
description: auditContext als Pflichtparameter — Audit im Vertrag statt daneben
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-01
status: stable
generated: { by: claude/opus-5, at: 2026-07-09 00:00:00+00:00 }
---

# D-001 — auditContext als Pflichtparameter — Audit im Vertrag statt daneben

## Kontext

Auditierbarkeit ist Kernprinzip. Ein Audit, das [Caller](../glossary/caller.md) freiwillig benutzen, erodiert: der schnelle Debug-Aufruf, das Skript vom Kollegen — und es gibt dunkle Runs.

## Alternativen

1. **Audit-Service per Konvention** — erodiert erfahrungsgemäß.
2. **Statische Analyse/Linting** gegen Direktaufrufe — Pflaster auf dem Symptom.
3. **`auditContext` als Pflichtparameter der Signatur** — unauditierte Aufrufe sind technisch unmöglich.

## Entscheidung

Variante 3. `LlmRequest` trägt `auditContext` ([Topic](../glossary/topic.md), optional [Subject](../glossary/subject.md)/[Thread](../glossary/thread.md)/[Run](../glossary/run.md)) als Pflichtfeld; der Client schreibt Run und [Call](../glossary/call.md) selbst.

## Konsequenzen

- Positiv: kein unauditierter Pfad existiert; das Prinzip ist mechanisch statt disziplinarisch.
- Negativ: auch Wegwerf-Aufrufe brauchen ein Topic (dafür gibt es `playground`).
- Didaktik: Der Parameter existiert ab Guide-Schritt 1 (nur Log), Persistenz folgt in Schritt 2 — Signaturen sind teuer zu ändern, Speicher nicht.
