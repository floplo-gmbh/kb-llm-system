---
id: term:provider
type: term
title: Provider
term_de: Anbieter
description: Anbieter eines LLM-Endpunkts (Anthropic, Mistral, OpenRouter, …).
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

# Provider

**Anbieter eines LLM-Endpunkts** (Anthropic, Mistral, OpenRouter, …). Jeder Provider wird über einen [Adapter](adapter.md) angebunden, der die sechs Pflichten der [Provider-SPI](../concepts/provider-spi.md) erfüllt — und nichts sonst. Ein Provider kann ein Aggregator sein und dasselbe Modell über mehrere [Endpoints](./endpoint.md) bedienen.
