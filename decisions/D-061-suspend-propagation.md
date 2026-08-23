---
id: decision:D-061-suspend-propagation
type: decision
title: Suspend propagiert entlang des Delegationsbaums
description: Suspend propagiert entlang des Delegationsbaums
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:suspend-resume
- predicate: constrains
  target: concept:sub-agent-delegation
- predicate: depends_on
  target: decision:D-010-suspend-in-v1
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-061 — Suspend propagiert entlang des Delegationsbaums

## Kontext

Ein Sub-Agent läuft als Kind-[Run](../glossary/run.md); der Eltern-Run wartet währenddessen in einem Tool-Step
([Sub-Agent-Delegation](../concepts/sub-agent-delegation.md)). Geht das Kind nach
`SUSPENDED(reason=awaiting_input)` — etwa weil eines seiner [Tools](../glossary/tool.md) `requiresApproval` trägt
([D-017](./D-017-approval-in-runtime.md)) — ist unspezifiziert, was mit dem Eltern-Run geschieht.

Der Zustand ist heute nicht offen, sondern implizit falsch: Der Eltern-Tool-Step bleibt `RUNNING`,
während Timeout und Heartbeat des Eltern-Runs weiterlaufen. Eine Freigabe, die einen Arbeitstag
dauert, tötet den Orchestrator, obwohl niemand einen Fehler gemacht hat.

## Alternativen

1. **Kind-Runs dürfen nicht suspendieren** — approval-pflichtige Tools werden aus Delegate-Allowlists
   verbannt. Einfach, aber es nimmt der Delegation genau die Fälle, für die sie gebaut wurde
   (ein Delegate, der E-Mails versendet, braucht Approval).
2. **Der Eltern-Run wartet weiter** — der Status quo. Der Eltern-Run stirbt am Timeout oder wird
   vom Reaper als verwaist eingesammelt, obwohl er korrekt wartet.
3. **Suspend propagiert:** Suspendiert ein Kind-Run, suspendiert der wartende Tool-Step des
   Eltern-Runs mit; die Kette läuft bis zur Wurzel.

## Entscheidung

Variante 3.

- **Die Kette ist vollständig.** Jeder Run auf dem Pfad von der Suspend-Quelle zur Wurzel geht nach
  `SUSPENDED(reason=awaiting_child_input)`; nur der auslösende Run trägt den ursprünglichen Grund.
- **Resume adressiert den wartenden Run, nicht die Wurzel.** Das `run.suspended`-Event trägt
  zusätzlich zum Input-Schema den `runId` des tatsächlich wartenden Runs (→ Kap. 11).
  Die Resume-API schließt dessen [Step](../glossary/step.md) ab; der Baum läuft von unten nach oben wieder an.
- **Ein vierter Fall, kein vierter Mechanismus.** Aus „drei Fälle, ein Mechanismus"
  ([D-010](./D-010-suspend-in-v1.md)) werden vier: Tool-Approval, Rückfrage, Crash-Recovery,
  **Delegation**. Die Statusmaschine bleibt unverändert.
- **Keine Uhr läuft im Suspend.** Für jeden Run der Kette gilt: Timeout misst aktive Arbeitszeit,
  nicht Wandzeit; der Heartbeat pausiert. Ein suspendierter Run ist für den Reaper kein Kandidat.
  Diese Regel ist **nicht optional** — ohne sie ist die Propagation wertlos.
- **Ein propagierter Suspend hat keine eigene Frist.** `awaiting_child_input` ist der einzige
  Suspend-Grund ohne eigene Wartequelle: Der Run wartet nicht auf einen Menschen, sondern auf
  einen Run, der seinerseits schon eine Frist hat. Also setzt er selbst kein `suspendDueAt`,
  sondern verweist über `waitingRunId` auf den wartenden Run und liest dessen Frist
  ([D-065](./D-065-zeitbasis-und-suspend-frist.md)). Eine mitpropagierte Kopie wäre driftend —
  wird die Frist unten verlängert, müssten alle Vorfahren nachgezogen werden. Dieselbe Linie
  wie beim Baum-Budget: abgeleitet, nicht zweitgeführt
  ([D-057](./D-057-delegationsbaum-budget.md)).

## Konsequenzen

- Positiv: Eine Freigabe tief im Baum ist ein normaler Vorgang statt eines Timeouts.
  Delegation und Approval sind gleichzeitig benutzbar.
- Positiv: Der Baum ist aus den Statuszuständen rekonstruierbar — jeder wartende Run ist sichtbar,
  nicht nur die Wurzel.
- Negativ: Der Reaper braucht die Unterscheidung „wartet legitim" vs. „ist verwaist" jetzt auch für
  Kind-Runs. Das ist dieselbe Unterscheidung wie in Kap. 7, nur auf mehr Zeilen angewandt.
- Negativ: Ein suspendierter Baum belegt Zustand, aber keinen Worker. Wie lange ein Baum wartend
  bleiben darf, ist eine Host-Entscheidung (Kap. 16).
- **Abhängigkeit:** Diese Entscheidung ist ohne die Korrektur „Timeout misst aktive Arbeitszeit"
  nicht wirksam und ohne eine Suspend-Deadline nicht sicher. Sie gehört in dasselbe
  Arbeitspaket, nicht in ein späteres.
- Nicht Teil dieser Entscheidung: ob eine Delegate-Definition approval-pflichtige Tools führen
  *darf*. Das ist Definitions- und Host-Sache.
- Konsequenz für die Anzeige: „Überfällig" ist im Baum eine Eigenschaft **eines** Runs, nicht
  aller. Der [Run-Inspector](../glossary/run-inspector.md) muss den wartenden Run zeigen, nicht
  die Kette der Mitwartenden als gleichermaßen überfällig markieren.
