---
id: decision:D-066-wartezeit-an-limitern
type: decision
title: Wartezeit an einem Limiter ist keine Arbeitszeit — und Einreihen hat eine Frist
description: Wartezeit an einem Limiter ist keine Arbeitszeit — und Einreihen hat eine Frist
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: blueprint:kap-07
- predicate: depends_on
  target: decision:D-065-zeitbasis-und-suspend-frist
- predicate: depends_on
  target: decision:D-055-concurrency-kappe-pro-modell
- predicate: depends_on
  target: decision:D-058-delegationstiefe
- predicate: depends_on
  target: decision:D-067-retry-kette-beschraenkt
- predicate: constrains
  target: concept:suspend-resume
- predicate: constrains
  target: concept:reaper-pattern
- predicate: taught_in
  target: guide:schritt-08
status: stable
generated: { by: claude/opus-5, at: 2026-08-24 00:00:00+00:00 }
---

# D-066 — Wartezeit an einem Limiter ist keine Arbeitszeit — und Einreihen hat eine Frist

## Kontext

[D-065](./D-065-zeitbasis-und-suspend-frist.md) hat den [Run](../glossary/run.md)-Timeout auf aktive Arbeitszeit umgestellt und dabei genau eine Wartequelle behandelt: `SUSPENDED`. Die Definition ist rein negativ — alles, was nicht `SUSPENDED` ist, gilt als Arbeit.

Inzwischen kennt der Plan vier weitere Stellen, an denen ein Run im Status `RUNNING` wartet, ohne zu arbeiten:

1. die **Concurrency-Kappe pro Modell** ([D-055](./D-055-concurrency-kappe-pro-modell.md)) — ausdrücklich als Limiter beschrieben, an dem eingereiht wird: *„wer wartet, bleibt trotzdem ein nebenläufiger Aufruf";*
2. die **Fan-out-Kappe** ([D-058](./D-058-delegationstiefe.md)) — *„mehrere Delegations-Calls einer Runde werden am Limiter eingereiht";*
3. der **Run-Lock bei `concurrency: queue`** ([D-021](./D-021-skip-concurrency-default.md));
4. die **Serialisierung bei Schreibkonflikt im Geltungsbereich** ([D-056](./D-056-parallelitaet-als-default.md)).

Dazu kommt die Backoff-Pause der Retry-Kette ([D-067](./D-067-retry-kette-beschraenkt.md)).

Alle fünf zählen heute per Auslassung gegen den Timeout. Das ist derselbe Defekt, den D-065 eine Ebene höher behoben hat — mit einem Verstärkungseffekt, den `SUSPENDED` nicht hat: Last erzeugt Warteschlangen, Warteschlangen verbrauchen Timeout, Timeouts erzeugen Wiederholungen, und Wiederholungen erzeugen Last.

## Alternativen

1. **So lassen.** Wartezeit gilt als Arbeit. Ehrlich in dem Sinn, dass die Wanduhr läuft — aber ein Run scheitert dann an einer Ressourcenknappheit, die er nicht verursacht hat, und die Rückkopplung unter Last bleibt.
2. **Nur die Messbasis ändern.** Wartezeit zählt nicht. Erzeugt exakt das Problem, das D-065 an `SUSPENDED` beschrieben hat: einen Wartenden, den nichts mehr beendet.
3. **Einen eigenen Warteschlangen-Status einführen.** Macht die Wartezeit sichtbar, kostet aber einen Zustand in der Statusmaschine, einen Übergang in jedem [Adapter](../glossary/adapter.md) und eine zweite Recovery-Frage — für einen Zustand, in dem niemand von außen etwas tun kann.
4. **Messbasis und Frist zusammen**, ohne neuen Status.

## Entscheidung

Variante 4. Wie bei D-065 sind die beiden Hälften eine Entscheidung, weil keine von beiden einzeln angewendet werden darf.

1. **Wartezeit an einem Limiter zählt nicht als aktive Arbeitszeit.** Das betrifft die fünf oben genannten Quellen. Die Grenze ist scharf zu ziehen: **Warten auf eine interne Ressource zählt nicht, Warten auf eine Antwort des [Providers](../glossary/provider.md) zählt.** Die Laufzeit eines offenen HTTP-Calls ist Arbeit, auch wenn der Prozess dabei nichts tut.

2. **Kein neuer Status.** Ein einreihender Run bleibt `RUNNING`. Anders als bei `SUSPENDED` gibt es keine Wartequelle im Sinne von D-065: keinen externen Input, kein Resume-Schema, niemanden, der handeln müsste. Ein Zustand, den kein Adapter bedienen kann, gehört nicht in die Statusmaschine ([D-007](./D-007-limits-als-failed.md)).

3. **Der Heartbeat pausiert *nicht*.** Das ist der Unterschied zu `SUSPENDED`: Ein einreihender Run hat einen lebenden Worker, der einen Slot hält. Er muss für den Reaper weiterhin lebend aussehen, sonst recovert der Reaper einen Run, der gerade völlig in Ordnung ist ([D-013](./D-013-reaper-diagnostiziert.md)).

4. **Die Wartezeit ist messbar.** Der Run führt `queuedMsTotal` analog zu `suspendedMsTotal`; der Timeout rechnet gegen `now − startedAt − suspendedMsTotal − queuedMsTotal`. Der Limiter meldet seine Wartedauer nach oben, die Runtime führt die Summe. Die Form ist Host-Sache, die Ableitbarkeit ist es nicht.

5. **Einreihen hat eine Frist.** Jeder Eintritt in eine Warteschlange setzt einen Zeitpunkt, ab dem der Wartende aufgibt. Normiert ist die *Existenz* der Frist, nicht ihre Länge und nicht, ob alle vier Warteschlangen dieselbe haben (Kap. 16 #52). **Aufgeben ist ein `TransientError`** — die Ressource war belegt, beim nächsten Versuch kann es klappen. Damit fällt der Fall in die Retry-Kette und ist über deren Schranke beschränkt ([D-067](./D-067-retry-kette-beschraenkt.md)); ohne diese Schranke wäre die Frist eine Endlosschleife statt einer Grenze.

6. **Baumweit gilt dasselbe.** Das Zeitbudget des [Delegationsbaums](../glossary/delegation-tree.md) ([D-057](./D-057-delegationsbaum-budget.md)) misst aktive Arbeitszeit im hier definierten Sinn.

## Konsequenzen

- Positiv: Ein Run scheitert nicht mehr an fremder Auslastung. Die Rückkopplung Last → Timeout → Wiederholung → Last ist unterbrochen.
- Positiv: Die Zeitbasis ist jetzt vollständig definiert statt nur gegenüber `SUSPENDED`. Es gibt keine dritte Wartesorte, die stillschweigend anders behandelt wird.
- Positiv: Die Wartezeit ist ein Betriebssignal. Ein hoher `queuedMsTotal` sagt „Kappe zu klein oder Last zu hoch" — eine Information, die vorher als Latenz getarnt war.
- Negativ: `finishedAt − startedAt` war seit D-065 nicht die Arbeitszeit; jetzt ist der Abstand noch größer. Jede Auswertung, die das annimmt, ist zu prüfen — dieselbe Warnung, zweite Runde.
- Negativ: Unter Sättigung produziert das System langlebige Runs statt schneller Fehler. Genau deshalb ist die Frist Pflicht und nicht optional.
- Grenze: Diese Entscheidung macht keine Warteschlange kürzer. Sie sorgt dafür, dass Warten weder unbemerkt noch unbegrenzt ist.
