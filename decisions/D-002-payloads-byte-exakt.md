---
id: decision:D-002-payloads-byte-exakt
type: decision
title: Payloads byte-exakt im Wire-Format persistieren
description: Payloads byte-exakt im Wire-Format persistieren
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-02
status: stable
generated: { by: claude/opus-5, at: 2026-07-09 00:00:00+00:00 }
---

# D-002 — Payloads byte-exakt im Wire-Format persistieren

## Kontext

Beim Debuggen sitzt der Fehler fast immer in der Lücke zwischen dem, was man meinte zu senden, und dem, was über die Leitung ging. Eine normalisierte, hübsche Kopie verdeckt genau diese Lücke.

## Alternativen

1. **Strukturierte Kopie** (Messages schön gespeichert) — debuggt eine Übersetzung statt der Wahrheit.
2. **Beides speichern** — doppelter Speicher, Drift-Risiko.
3. **Nur das Wire-Format, unverändert** — strukturierte Sichten sind jederzeit rekonstruierbar.

## Entscheidung

Variante 3. Request wird **vor** dem Senden persistiert, Response unverändert danach; der Reader gibt beides wörtlich aus.

## Konsequenzen

- Positiv: Replay-Fähigkeit; die Anzeige „genau wie gesendet" ist trivial wahr.
- Negativ: [Payloads](../glossary/payload.md) sind provider-spezifisch zu lesen — akzeptiert, dafür gibt es normalisierte Sichten oberhalb.
