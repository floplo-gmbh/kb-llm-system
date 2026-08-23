---
id: decision:D-065-zeitbasis-und-suspend-frist
type: decision
title: Timeout misst aktive Arbeitszeit, und ein wartender Run hat eine Frist
description: Timeout misst aktive Arbeitszeit, und ein wartender Run hat eine Frist
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:suspend-resume
- predicate: constrains
  target: concept:reaper-pattern
- predicate: depends_on
  target: decision:D-010-suspend-in-v1
- predicate: depends_on
  target: decision:D-007-limits-als-failed
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-09
status: stable
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
---

# D-065 — Timeout misst aktive Arbeitszeit, und ein wartender Run hat eine Frist

## Kontext

Die Abbruchbedingungen der Loop nennen einen `Timeout` (Kap. 7), ohne zu sagen, **was** er misst.
Solange [Runs](../glossary/run.md) nur laufen oder scheitern, ist das folgenlos. Mit `SUSPENDED` als regulärem Zustand
([D-010](./D-010-suspend-in-v1.md)) wird es zum Defekt: Ein Run, der korrekt auf eine menschliche
Freigabe wartet, verbraucht Wandzeit, die er nicht arbeitet. Eine Freigabe, die über Nacht liegt,
tötet ihn.

Die naheliegende Korrektur — Timeout misst aktive Arbeitszeit — ist für sich genommen
**gefährlich**: Sie entfernt die einzige Kraft, die einen ewig wartenden Run jemals beendet hätte.
Ohne Gegenstück entsteht ein Zustand, in dem ein Run unbegrenzt Ressourcen bindet, ohne dass
jemand ihn findet: Der Reaper sucht `RUNNING`-Runs mit überfälligem Heartbeat, ein suspendierter
Run ist keiner.

Beide Hälften sind heute außerdem nur indirekt spezifiziert. „Aktive Arbeitszeit" steht als
Nebensatz in einem Delegations-Bullet ([D-061](./D-061-suspend-propagation.md)) und gilt dort
dem Baum; die Vertagung der Frist steht im Guide (Schritt 9, „Was du bewusst NICHT baust") und
damit an einer Stelle, die ein abgeleitetes System nicht referenzieren kann.

## Alternativen

1. **Wall-Clock beibehalten** — Suspend und Timeout schließen einander aus; Approval wird
   unbenutzbar, sobald eine Freigabe länger dauert als das Zeitbudget.
2. **Nur die Messbasis korrigieren** — behebt das Symptom und erzeugt die schlimmere Lücke:
   wartende Runs ohne jede Frist.
3. **Beides zusammen:** Messbasis normieren **und** die Existenz einer Frist normieren.

## Entscheidung

Variante 3. Die beiden Hälften sind eine Entscheidung, weil keine von beiden einzeln
angewendet werden darf.

1. **Der Run-Timeout misst aktive Arbeitszeit.** Zeit in `SUSPENDED` zählt nicht. Dasselbe gilt
   für ein Zeitbudget über den [Delegationsbaum](../glossary/delegation-tree.md)
   ([D-057](./D-057-delegationsbaum-budget.md)). Andere Limits — `maxSteps`, Token, Kosten —
   sind von dieser Entscheidung unberührt; sie zählen Ereignisse, nicht Zeit.
2. **Der Heartbeat pausiert im Suspend**, und ein suspendierter Run ist für den Reaper kein
   Kandidat. Wartend ist nicht verwaist — das ist der Unterschied, den der Reaper künftig
   treffen muss ([D-013](./D-013-reaper-diagnostiziert.md)).
3. **Ein wartender Run hat eine Frist.** Normiert ist die *Existenz*, nicht die Länge: Jeder
   Übergang nach `SUSPENDED` legt einen Zeitpunkt fest, ab dem der Run als überfällig gilt.
   Was dann geschieht — verfallen als `FAILED(code=suspend_expired)`, eskalieren, oder nur
   melden — ist Host-Politik (Kap. 16). **Eine Ausnahme:** `awaiting_child_input` setzt keine
   eigene Frist. Ein Run, der nur wartet, weil sein Kind wartet, liest die Frist des wartenden
   Runs über `waitingRunId` ([D-061](./D-061-suspend-propagation.md)) — sonst könnte ein
   Orchestrator überfällig werden, während das Kind, auf das er wartet, völlig im Rahmen liegt.
4. **Ohne Durchsetzung bleibt die Sichtbarkeit.** Wird die Frist in V1 nicht durchgesetzt, ist
   sie trotzdem gesetzt und im Datenmodell vorhanden, und die Vertagung steht **im Blueprint**.
   Ein abgeleitetes System muss sich darauf verlassen können, dass die Runtime keine
   Verfallslogik hat — genau das kann es heute nicht.
5. **Was gemessen wird, steht am Run.** Aktive Arbeitszeit ist ableitbar, wenn der Zeitpunkt
   des Suspends und die kumulierte Wartezeit persistiert sind. Die Form ist Host-Sache; die
   Ableitbarkeit ist es nicht.

## Konsequenzen

- Positiv: Approval und Zeitbudget schließen einander nicht mehr aus. Das war die Vorbedingung
  für [D-061](./D-061-suspend-propagation.md) und ist damit nachgereicht.
- Positiv: Kap. 7 sagt an genau einer Stelle, was der Timeout misst, statt es in einem
  Delegations-Bullet zu verstecken.
- Positiv: Die Vertagung wird referenzierbar. „Die Runtime lässt wartende Runs nicht verfallen"
  ist eine Zusage, auf die ein Portal bauen kann.
- Negativ: Der Reaper braucht eine zweite Abfrage — überfällige Suspends sind eine andere
  Frage als überfällige Heartbeats. Ob sie derselbe Prozess beantwortet, ist Host-Sache.
- Negativ: Aktive Arbeitszeit ist nicht mehr `finishedAt - startedAt`. Jede Auswertung, die
  das annimmt, wird falsch — Reports und Dashboards sind mit zu prüfen.
- Grenze: Diese Entscheidung macht keinen wartenden Run kürzer. Sie sorgt dafür, dass die
  Frage nach seiner Dauer eine Antwort hat.
