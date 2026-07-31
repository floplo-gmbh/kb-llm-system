---
id: decision:D-014-loop-ownership
type: decision
title: Die Agent-Loop gehört der Runtime — Fremd-SDKs nur unterhalb der L1-Naht
description: Die Agent-Loop gehört der Runtime — Fremd-SDKs nur unterhalb der L1-Naht
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:step-state-machine
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-01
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

# D-014 — Loop-Eigentümerschaft

## Kontext

Agent-SDKs (Symfony AI, Vercel AI SDK, …) bringen eigene Tool-Schleifen mit: Man konfiguriert [Tools](../glossary/tool.md), das SDK ruft das LLM in Schleife auf und dispatcht Tool-Calls intern. Das ist bequem — und kollidiert frontal mit den Robustheits-Anforderungen einer eigenen Runtime: Step-Grenzen (write-before-execute), Cancel-Polling an Step-Grenzen und Suspend-Signale aus Tool-Steps erfordern Kontrolle *zwischen* den Schleifendurchläufen, die eine fremde Loop nicht hergibt.

## Alternativen

1. **SDK-Loop dekorieren/instrumentieren** (Events abgreifen, außen herum persistieren) — real erprobt; scheitert, weil die entscheidenden Kontrollpunkte (vor Tool-Ausführung anhalten, zwischen Antwort und Dispatch persistieren) im SDK-Inneren liegen.
2. **SDK forken** — Wartungslast auf Dauer, Update-Pfad tot.
3. **Eigene Loop, SDK nur unterhalb der L1-Naht** (Wire-Protokoll, HTTP, ggf. SPI-Hilfen).

## Entscheidung

Variante 3. **Die Loop gehört der Runtime.** Konsequenz für den L1-Vertrag: Tool-Calls kommen als *Result* (`finishReason: tool_calls`), nie als Callback — der Completion-Client besitzt keinen Kontrollfluss.

## Konsequenzen

- Positiv: Step-Grenzen, Cancel, Suspend, Sub-Agents und Audit-Vollständigkeit sind garantierbar; Providerwechsel bleibt unterhalb der Naht.
- Negativ: Tool-Dispatching selbst bauen (~ der Aufwand, den das SDK versprach zu sparen).
- Empirie: In der Nuxony-Migration war die nachträgliche Loop-Übernahme der teuerste Einzelposten (Task 111, P2.1). Wer die Regel ab Tag 1 kennt, zahlt stattdessen ~eine Stunde rohes HTTP in Schritt 1.
