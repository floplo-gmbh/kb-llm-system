---
id: term:payload
type: term
title: Payload
term_de: Nutzlast
description: Der Request-/Response-Körper im Wire-Format, unverändert und byte-exakt
  persistiert (D-002).
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-02
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Payload

Der **Request-/Response-Körper im Wire-Format**, unverändert und byte-exakt persistiert ([D-002](../decisions/D-002-payloads-byte-exakt.md)). Payloads enthalten per Definition *alles* — ihre Einsicht ist deshalb eine eigene, auditierte Berechtigung.
