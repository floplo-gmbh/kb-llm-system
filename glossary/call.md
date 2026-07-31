---
id: term:call
type: term
title: Call
term_de: Provider-Aufruf
description: Ein Provider-HTTP-Roundtrip.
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

# Call

Ein **Provider-HTTP-Roundtrip**. Im Datenmodell trägt jeder Call `attempt`, Token-Zahlen und die [Payload](./payload.md)-Referenzen — Retries werden dadurch als mehrere Calls pro [Invocation](./invocation.md) sichtbar, mit Tokens pro Roundtrip und ohne NULL-Lücken.
