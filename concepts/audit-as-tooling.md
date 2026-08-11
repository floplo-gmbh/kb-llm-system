---
id: concept:audit-as-tooling
type: concept
title: Audit-Kette als Werkzeug der Entwickler-KI
description: Warum die Audit-Kette zwei Konsumenten hat — Mensch und Entwickler-KI —
  und was die zweite braucht, um Prompts gegen echtes Verhalten zu optimieren.
maturity: final
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:audit-chain
- predicate: uses
  target: concept:action-parity
- predicate: decided_in
  target: decision:D-047-audit-leseschnittstelle-agent
- predicate: decided_in
  target: decision:D-048-abgeleitete-kennzahlen-default
- predicate: constrains
  target: concept:prompt-assembly-pipeline
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:modul-w15
status: stable
generated: { by: claude/opus-5, at: 2026-08-07 00:00:00+00:00 }
---

# Audit-Kette als Werkzeug der Entwickler-KI

**Problem:** Der Guide setzt durchgehend eine **Entwickler-KI** voraus — sie führt die Konformitätsprüfungen report-first gegen den Code aus. Damit prüft sie den *Code gegen den Plan*. Niemand prüft das *Verhalten gegen die Rechnung*. Genau dort liegt aber die Arbeit, sobald ein System läuft: Warum ist dieser Verlauf teuer geworden? Warum greift die Cache-Grenze nicht? Warum hat der [Agent](../glossary/agent.md) an dieser Stelle das falsche [Tool](../glossary/tool.md) gewählt?

Diese Fragen sind mit der Audit-Kette exakt beantwortbar — aber nur, wenn die Kette für eine KI **erreichbar und verwertbar** ist. Ein Reader, der schön formatiert, zwingt sie zum Parsen von Prosa. Ein Reader, der Rohdaten schüttet, sprengt ihr Kontextfenster.

**Mechanismus — eine Kette, zwei Konsumenten:**

| | Mensch | Entwickler-KI |
|---|---|---|
| Wo | [Run-Inspector](../glossary/run-inspector.md) an der Nachricht, Admin-UI | außerhalb der laufenden Anwendung |
| Wann | im Moment des Zweifels, ein Vorgang | über Kohorten, im Nachhinein |
| Was | gerenderte Timeline, lesbare [Payload](../glossary/payload.md) | strukturierte Ausgabe, berechnete Kennzahlen |
| Wozu | „warum hat der Bot *das* geantwortet?" | „was ändere ich, damit es billiger oder besser wird?" |

Beide lesen **dieselbe** Kette. Der Unterschied liegt in Ausgabeformat, Adressierung und Verdichtung — nicht in den Daten. Ein zweiter Datenpfad wäre derselbe Fehler, den [D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md) für den Inspector bereits ausgeschlossen hat.

**Drei Bausteine:**

1. **Stabile Selektoren.** `runId`, `threadId`, [Topic](../glossary/topic.md), `definitionKey` + `instructionsVersion`, Zeitraum, [Run State](../glossary/run-state.md). Ohne sie kann eine KI keine Kohorte bilden — und „die letzten zwanzig [Run](../glossary/run.md)s dieser [Agent-Definition](../glossary/agent-definition.md) seit Instructions-Version 7" ist die Grundform fast jeder Optimierungsfrage.
2. **Abgeleitete Kennzahlen aus der Pipeline.** Präfix-Diff bis zur Cache-Grenze, Cache-Kennzahlen, Token und Kosten je [Step](../glossary/step.md), Struktur-Fingerprint. Deterministisch berechnet, klein zurückgeliefert ([D-048](../decisions/D-048-abgeleitete-kennzahlen-default.md)).
3. **Exposition per Flag statt per Extraprogramm.** Die Leseoperationen sind [Actions](../glossary/action.md); ob sie über CLI, MCP oder beides erreichbar sind, entscheidet ein [Exposure Flag](../glossary/exposure-flag.md) ([D-029](../decisions/D-029-expositions-flags.md), [D-047](../decisions/D-047-audit-leseschnittstelle-agent.md)). Der [Caller](../glossary/caller.md) landet ohnehin im Audit.

**Der Diff ist keine Modellaufgabe.** „Wo weicht das Präfix zwischen zwei Turns ab" beantwortet ein Byte-Vergleich exakt und kostenlos; ein Modell beantwortet es teuer und manchmal falsch. Die Leseoperationen sollen **rechnen**, nicht schütten — das Modell interpretiert das Ergebnis und schlägt Änderungen vor.

**Die Kontamination, die man leicht übersieht:** Payloads enthalten fremden Nutzertext. Wandert er ungefiltert in den Kontext der Entwickler-KI, ist das eine Prompt-Injection-Fläche — und der [Untrusted-Content-Envelope](./untrusted-content-envelope.md) greift dort *nicht*, weil die Entwickler-KI außerhalb des Systems steht. Der Reader muss deshalb selbst kennzeichnen und optional redigiert ausliefern.

**Garantie:** Was die Entwickler-KI sieht, ist aus [Runs](../glossary/run.md), Steps, [Calls](../glossary/call.md) und Artefakten rekonstruierbar — dieselbe Invariante wie beim Inspector. Die Sichtbarkeitsstufen aus D-041 gelten unverändert; der Kanal ändert keine Berechtigung.

**Prüfbar:** Jede Leseoperation liefert auf Anforderung maschinenlesbar, und dieselbe Frage über CLI und über MCP liefert dieselbe Antwort. Weicht sie ab, existiert ein zweiter Datenpfad.
