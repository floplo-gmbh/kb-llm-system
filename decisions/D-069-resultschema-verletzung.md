---
id: decision:D-069-resultschema-verletzung
type: decision
title: Ein verletztes resultSchema beendet den Run, nachdem die Kette erschöpft ist
description: Ein verletztes resultSchema beendet den Run, nachdem die Kette erschöpft ist
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: blueprint:kap-13
- predicate: depends_on
  target: decision:D-004-schema-strategiekette
- predicate: depends_on
  target: decision:D-007-limits-als-failed
- predicate: depends_on
  target: decision:D-057-delegationsbaum-budget
- predicate: taught_in
  target: guide:schritt-10
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: claude/opus-5, at: 2026-08-24 00:00:00+00:00 }
---

# D-069 — Ein verletztes `resultSchema` beendet den Run, nachdem die Kette erschöpft ist

## Kontext

`resultSchema` ist an drei Stellen aktiviert: als Feld der [Agent-Definition](../glossary/agent-definition.md) (Kap. 5), als Output-Abstraktion und V1-Schnittstelle zur Workflow-Engine (Kap. 13), und in [Sub-Agent-Delegation](../concepts/sub-agent-delegation.md) als *die* Härtung der Rückrichtung: *„Der Auftrag ist Freitext … Die Rückrichtung lässt sich härten — über das `resultSchema` der Delegate-Definition."*

Kein Knoten sagt, was geschieht, wenn das Endergebnis nicht validiert. Für den Delegationsfall ist das die interessantere Hälfte: Bekommt der Eltern-[Run](../glossary/run.md) den ungültigen Text, ein `FAILED` ToolResult, oder gar nichts? Eine Härtung, deren Bruch kein definiertes Verhalten hat, ist keine.

Der Plan hat diese Lehre gerade erst gezogen — beim [Endpoint](../glossary/endpoint.md)-Pin, wo `onViolation` eingeführt wurde, weil Existenz einer Zusage und Reaktion auf ihren Bruch zwei Entscheidungen sind.

## Alternativen

1. **Ungültiges Ergebnis durchreichen** und den Konsumenten prüfen lassen. Verschiebt das Problem an eine Stelle, die es schlechter behandeln kann — und beim Delegate vergiftet es den Kontext des Orchestrators mit etwas, das strukturell nicht ist, was es zu sein vorgibt.
2. **Sofort `FAILED`.** Sauber, aber verschenkt den billigsten Reparaturversuch: das Modell weiß oft selbst, was es falsch gemacht hat, wenn man es ihm sagt.
3. **Beschränkte Feedback-Kette, danach `FAILED`** — dieselbe Figur wie Strategie 3 der Schema-Kette ([D-004](./D-004-schema-strategiekette.md)).
4. **Ein `onViolation`-Schalter** wie beim Endpoint-Pin.

## Entscheidung

Variante 3. Ausdrücklich **nicht** Variante 4.

1. **Lokal validiert wird immer** — die Linie aus D-004 gilt am Run-Ende genauso wie am [Call](../glossary/call.md).
2. **Bei Verletzung greift eine beschränkte Feedback-Kette:** Validierungsfehler zurück ans Modell, erneuter Versuch, endliche Zahl (Kap. 16 #51). Jeder Versuch ist ein regulärer [Step](../glossary/step.md) und zählt gegen `maxSteps` und das Baum-Budget — es gibt keinen Freischuss.
3. **Danach `FAILED(code=result_schema_invalid)`.** Kein neuer Status; Ziel nicht erreicht heißt gescheitert ([D-007](./D-007-limits-als-failed.md)).
4. **Ein Delegate liefert dem Eltern-Run ein `FAILED`-ToolResult, nie das ungültige Ergebnis** — dieselbe Behandlung wie beim gerissenen Baum-Budget ([D-057](./D-057-delegationsbaum-budget.md)). Der Orchestrator sieht einen gescheiterten Auftrag und kann darauf reagieren; er sieht nie Daten, die dem deklarierten Vertrag widersprechen.
5. **Kein `onViolation`-Schalter.** Beim Endpoint-Pin gab es zwei Motivlagen — Cache-Affinität (Verletzung ist ärgerlich) und Datenresidenz (Verletzung ist ein Vorfall) —, und deshalb zwei Reaktionen. Hier gibt es nur eine: Ein Ergebnis, das sein Schema nicht erfüllt, ist für jeden Konsumenten unbrauchbar. Ein Schalter wäre eine Entscheidung, die der Host nicht braucht.

## Konsequenzen

- Positiv: `resultSchema` ist jetzt eine Zusage statt einer Absicht. Ein Workflow-Step darf sich auf die Struktur verlassen, die er deklariert hat.
- Positiv: Die Delegationsgrenze hält in beide Richtungen — Vertrauen über [D-060](./D-060-delegation-erbt-untrusted.md), Struktur über diesen ADR.
- Negativ: Ein Delegate mit engem Schema und schwachem Tier scheitert häufiger sichtbar. Das ist die gewollte Sichtbarkeit eines Problems, das vorher stumm war.
- Negativ: Die Feedback-Versuche kosten Steps und Tokens im Baum-Budget. Wer das nicht will, setzt die Kettenlänge auf 1.
- Grenze: Der ADR sagt nichts über die Qualität eines Ergebnisses, nur über seine Form.
