---
id: concept:improvement-loop
type: concept
title: Verbesserungsschleife
description: Wie aus einzelnen Fehlschlägen belegte Muster und daraus bessere Resource-Versionen
  werden — der Rückkanal des Systems.
maturity: final
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:agent-resource-scoping
- predicate: uses
  target: concept:action-parity
- predicate: uses
  target: concept:audit-as-tooling
- predicate: decided_in
  target: decision:D-053-feedback-als-action
- predicate: decided_in
  target: decision:D-054-aufloesung-statt-loeschung
- predicate: specified_in
  target: blueprint:kap-14
- predicate: taught_in
  target: guide:modul-w16
status: stable
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
---

# Verbesserungsschleife

**Problem:** Ein [Skill](../glossary/skill.md) wird geschrieben, ausgeliefert — und dann nie wieder angefasst, obwohl er im Betrieb regelmäßig danebenliegt. Die Fehlschläge sind sichtbar: der Nutzer merkt sie, der [Agent](../glossary/agent.md) merkt sie manchmal selbst, und die Audit-Kette hat sie ohnehin aufgezeichnet. Nur führt kein Weg von dieser Beobachtung zurück in eine bessere Version. Wissen fließt nur in eine Richtung.

**Mechanismus — vier Schritte:**

1. **Erfassen.** Eine [Action](../glossary/action.md), drei Aufrufer: Agent, Nutzer, System. Die Meldung zeigt auf eine [Agent-Resource](../glossary/agent-resource.md) **mit Version** und trägt `runId` als Beleg.
2. **Verdichten.** Einzelmeldungen sind Rauschen. Interessant wird eine Gruppe: gleiches Ziel, gleiche Version, gleiche Kategorie. Das ist eine Abfrage, keine Entity.
3. **Belegen.** Aus dem Muster entsteht ein Eval-Szenario — **vor** der Änderung. Es beweist, dass das Problem real ist, und beantwortet später, ob die Änderung geholfen hat.
4. **Auflösen.** Jede Meldung endet mit Zustand und Begründung. Auch „verworfen, weil bewusst so gewollt" ist ein Ergebnis.

**Warum die Versionsbindung tragend ist:** Feedback gegen „den Angebots-Skill" altert nicht mit seinem Gegenstand — es sieht noch gültig aus, wenn das Problem längst behoben ist. Feedback gegen `angebot-pruefen@7` **verfällt von selbst**, sobald Version 8 aktiv ist. Ohne diese Eigenschaft wächst der Bestand schneller, als ihn jemand abarbeiten kann, und die Schleife stirbt an ihrem eigenen Rauschen.

**Die Zahl, die zählt, ist ein Bruch:** Fünf Meldungen gegen einen Skill, der zehnmal geladen wurde, sind ein Notfall; fünf gegen einen, der zehntausendmal geladen wurde, sind Grundrauschen. Der Nenner steht schon in der Audit-Kette, weil jedes Laden ein auditierter Schritt ist ([Progressive Offenlegung](./progressive-disclosure.md)) — die Fehlerrate kostet keine Zusatzerfassung.

**Verhalten schlägt Selbsteinschätzung.** Ein Modell zu fragen, ob es gerade schlecht war, liefert unzuverlässige Antworten in beide Richtungen. Der Verlauf ist ehrlicher: Umformulierung derselben Frage, Korrektur durch den Nutzer, Abbruch, Regenerieren, `maxSteps`, wiederholt derselbe Tool-Fehler. Das sind Zähler und Diffs — deterministisch abgeleitet, wie in [D-048](../decisions/D-048-abgeleitete-kennzahlen-default.md). Was der Agent dagegen zuverlässig kann, ist das bewusste Scheitern melden: *„hier steht nicht, was ich bräuchte."*

**Die Grenze, die nicht verhandelbar ist:** Eine Meldung ist Nutzertext, der auf etwas zielt, das zu [Instructions](../glossary/instructions.md) wird. Zwischen Meldung und wirksamem Körper muss ein Freigabeschritt stehen. Andernfalls entsteht ein Weg von jedem beliebigen Nutzer in den [System-Prompt](../glossary/system-prompt.md) aller anderen im selben Scope — dieselbe Grenze, die [D-045](../decisions/D-045-user-specifications.md) für [User Specifications](../glossary/user-specifications.md) zieht.

**Garantie:** Was eine Meldung behauptet, ist aus [Run](../glossary/run.md), [Steps](../glossary/step.md) und [Payloads](../glossary/payload.md) nachprüfbar. Kein zweiter Datenpfad.

**Prüfbar:** Zu jeder aufgelösten Meldung existiert eine Begründung, und zu jeder als umgesetzt markierten eine Zielversion, die von der gemeldeten abweicht.
