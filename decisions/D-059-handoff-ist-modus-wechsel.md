---
id: decision:D-059-handoff-ist-modus-wechsel
type: decision
title: Handoff ist ein Modus-Wechsel — Delegation gibt die Kontrolle nie ab
description: Handoff ist ein Modus-Wechsel — Delegation gibt die Kontrolle nie ab
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:sub-agent-delegation
- predicate: constrains
  target: concept:chat-modes
- predicate: depends_on
  target: decision:D-043-modus-als-prompt-sektion
- predicate: specified_in
  target: blueprint:kap-07
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-059 — Handoff ist ein Modus-Wechsel — Delegation gibt die Kontrolle nie ab

## Kontext

Im Feld haben sich zwei Muster für Multi-Agent-Systeme etabliert, und sie werden regelmäßig
verwechselt: **Agent-as-Tool** (ein Orchestrator ruft einen Spezialisten, behält die Verantwortung
für die Antwort) und **Handoff** (der Spezialist übernimmt die Konversation, der Rufer ist fertig).

Das Bundle spezifiziert Agent-as-Tool ([Sub-Agent-Delegation](../concepts/sub-agent-delegation.md))
und den Rollenwechsel innerhalb eines Laufs ([Modus](../glossary/mode.md),
[D-043](./D-043-modus-als-prompt-sektion.md)) — sagt aber **nirgends**, dass es kein drittes
Konstrukt gibt. Diese Auslassung ist teuer: Wer eine Kontrollübergabe braucht und in der Norm
keine findet, baut eine.

## Alternativen

1. **Handoff als eigenes Primitiv einführen** — ein dritter Kontrollflusspfad neben Loop und
   Delegation, mit eigener Statusfrage („wem gehört der Run jetzt?"), eigener Audit-Semantik
   und einem Kostenbaum, der nicht mehr stimmt.
2. **Offenlassen** — der Status quo. Jedes abgeleitete System löst es anders.
3. **Explizit abgrenzen:** Handoff ist die Beschreibung eines Bedarfs, nicht eines Mechanismus.
   Der Bedarf wird vollständig von zwei vorhandenen Mitteln gedeckt.

## Entscheidung

Variante 3.

- **Rollenwechsel ohne Kontextverlust ist ein Modus-Wechsel** innerhalb desselben
  [Runs](../glossary/run.md): `switch_mode` als gewöhnlicher Tool-Step, Historie bleibt,
  [System-Prompt](../glossary/system-prompt.md) wird neu komponiert
  ([D-043](./D-043-modus-als-prompt-sektion.md)).
- **Beauftragung mit isoliertem Kontext ist Delegation:** Kind-Run mit `parentRunId`,
  Ergebnis als ToolResult. **Die Kontrolle wird dabei nie abgegeben** — der Eltern-Run bleibt
  für die Antwort verantwortlich.
- **Ein drittes Konstrukt wird nicht eingeführt.** Kein Mechanismus, mit dem ein Run seine
  Verantwortung an einen anderen Run überträgt und selbst terminal wird.
- Formulierungshilfe für die Abgrenzung: *Modus wechselt die Rolle, Delegation wechselt den
  Kontext, und nichts wechselt den Besitzer.*

## Konsequenzen

- Positiv: Der Kostenbaum, der Logging-Baum und die Caller-Dimension im Audit bleiben gültig,
  weil jede Antwort genau einen verantwortlichen Run hat.
- Positiv: Die Statusmaschine bekommt keinen Zustand „übergeben".
- Negativ: Ein Muster, das anderswo billig aussieht (Triage-Agent reicht an den Fachagenten
  weiter und ist fertig), kostet hier einen wartenden Eltern-Run. Das ist der Preis dafür,
  dass jemand die Antwort verantwortet.
- Grenze: Ein eingehender Auftrag über A2A (Kap. 13) ist **kein** Handoff — er startet einen
  eigenen Wurzel-Run mit `caller: a2a`. Die Systemgrenze trennt die Bäume.
