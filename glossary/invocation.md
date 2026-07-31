---
id: term:invocation
type: term
title: Invocation
term_de: Einzelaufruf
description: Ein einzelner Aufruf der LLM-Completion-Funktion — rein technisch, zustandslos.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-01
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Invocation

Ein **einzelner Aufruf der LLM-Completion-Funktion** — rein technisch, zustandslos. Meist erzeugt eine Invocation genau einen [Call](./call.md); Retries erzeugen mehrere. Die Trennung der beiden Begriffe hält das Audit präzise.
