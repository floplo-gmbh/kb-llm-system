---
id: term:run-inspector
type: term
title: Run-Inspector
term_de: Run-Inspektor
description: Die Ansicht der Audit-Kette am Ort der Antwort — aufrufbar direkt an
  einer Chat-Nachricht statt in einer separaten Betreiber-Oberfläche.
maturity: final
tags: [begriff]
relations:
- predicate: uses
  target: concept:audit-chain
- predicate: decided_in
  target: decision:D-041-inspector-sichtbarkeitsstufen
- predicate: specified_in
  target: blueprint:kap-12
- predicate: taught_in
  target: guide:modul-w14
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
---

# Run-Inspector

Die **Ansicht der [Audit-Kette](../concepts/audit-chain.md) am Ort der Antwort** — aufrufbar direkt an einer Chat-Nachricht statt in einer separaten Betreiber-Oberfläche. Zeigt je nach Sichtbarkeitsstufe Modell, Tokens, Kosten, Dauer, Schritt-Timeline, Tool-Aufrufe, geladene [Skills](./skill.md), Tool-Argumente und -Ergebnisse bis hin zu [System-Prompt](./system-prompt.md) und rohen [Payloads](./payload.md).

Die Stufen und ihre Trennung legt der Blueprint fest ([D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md)); **welche Rolle welche Stufe sieht, entscheidet der Host** — von „nur Administratoren" bis „jeder sieht die eigene Stufe 1".
