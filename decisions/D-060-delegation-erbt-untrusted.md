---
id: decision:D-060-delegation-erbt-untrusted
type: decision
title: Delegations-Tools tragen returnsUntrustedContent per Default
description: Delegations-Tools tragen returnsUntrustedContent per Default
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:sub-agent-delegation
- predicate: constrains
  target: concept:untrusted-content-envelope
- predicate: depends_on
  target: decision:D-016-returns-untrusted-content
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-060 — Delegations-Tools tragen `returnsUntrustedContent` per Default

## Kontext

[D-016](./D-016-returns-untrusted-content.md) hält fest: Vertrauen ist eine Eigenschaft der
Datenquelle, nicht des Transportwegs. Ein Delegations-Tool gibt den Text eines Kind-Runs zurück.
Hatte dieser `web_fetch`, `email_read` oder ein MCP-Tool in seiner Allowlist, ist dieser Text
aus fremdem Inhalt abgeleitet — nur eine Ebene weiter weg und ohne den
[Envelope](../concepts/untrusted-content-envelope.md), den derselbe Inhalt eine Ebene tiefer
durchlaufen hätte.

Das ist der klassische Wäscheeffekt: Eine Zusammenfassung durch ein Modell macht fremden Inhalt
nicht vertrauenswürdig, sondern nur schwerer erkennbar.

## Alternativen

1. **Nichts tun** — der Envelope endet an der Delegationsgrenze; jede Delegation ist ein
   Injektionspfad in den Orchestrator-Kontext.
2. **Aus der Kind-Allowlist ableiten** — technisch elegant, aber unzuverlässig: Die Allowlist wird
   **pro Turn dynamisch aufgelöst** ([D-032](./D-032-ein-chat-dynamische-aufloesung.md)); was zum
   Zeitpunkt der Schema-Ableitung gilt, gilt zur Laufzeit nicht zwingend.
3. **Konservativer Default mit expliziter Abwahl.**

## Entscheidung

Variante 3.

- **Ein Delegations-Tool trägt `returnsUntrustedContent` per Default.** Sein Ergebnis läuft durch
  den Daten-Envelope wie jedes andere fremde Tool-Ergebnis.
- **Abwahl nur explizit** an der Delegate-Definition, und nur, wenn deren **statischer** Rahmen
  keine untrusted Quelle zulässt — also weder Web-, Mail- noch MCP-Tools und keine Weiterdelegation
  an einen Delegate, der sie hätte. Die Abwahl ist zu begründen und reviewpflichtig, wie das Setzen
  von `publicAgent` ([D-029](./D-029-expositions-flags.md)).
- Derselbe Reflex wie „MCP default nicht-idempotent" (Kap. 6): Fremdheit unterstellen ist die
  Annahme, die keine Buchung doppelt auslöst.

## Konsequenzen

- Positiv: Der Envelope hört nicht an der Delegationsgrenze auf. Der teuerste Weg — Orchestrator
  liest fremden Inhalt aus zweiter Hand ohne Markierung — ist geschlossen.
- Positiv: Die Regel ist ohne Laufzeitanalyse prüfbar (Deskriptor-Inspektion), also
  CI-tauglich.
- Negativ: Delegationsergebnisse tragen Envelope-Rauschen, auch wo es unnötig ist. Der Preis
  ist Kontext, nicht Korrektheit.
- Grenze: Der Envelope schützt die Instruktions-Ebene. Er ersetzt weder Tool-Allowlists im Kind
  noch Approval für seiteneffekt-behaftete Aktionen — und er macht die Ausgabe eines Delegates
  nicht inhaltlich vertrauenswürdig.
