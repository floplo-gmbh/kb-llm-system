---
id: term:step
type: term
title: Step
term_de: Schritt
description: 'Die atomare Einheit der Agent-Loop und zugleich die Resume-Grenze: Ein
  Step ist entweder ein *LLM-Step* (eine Invocation samt Ergebnis) oder ein *Tool-Step*
  (eine Tool-Ausführung samt Ergebn…'
maturity: final
tags: [begriff]
relations:
- predicate: part_of
  target: term:run
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Step

Die **atomare Einheit der Agent-Loop** und zugleich die **Resume-Grenze**: Ein Step ist entweder ein *LLM-Step* (eine [Invocation](invocation.md) samt Ergebnis) oder ein *Tool-Step* (eine Tool-Ausführung samt Ergebnis).

Steps existieren nur bei Runtime-[Runs](./run.md) (Agent-Loop) — Single-Invocation-Runs kommen ohne aus. Warum die Grenze *zwischen* LLM-Antwort und Tool-Ausführung liegen können muss (und der Begriff deshalb nicht „Turn" oder „Round" heißt), erklärt die [Step-Zustandsmaschine](../concepts/step-state-machine.md).
