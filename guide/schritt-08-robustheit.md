---
id: guide:schritt-08
type: guide
title: Schritt 8 — Robustheit — Steps, Cancel, Reaper
description: Step-Persistenz, Statusmaschine, kooperativer Cancel und Reaper gegen
  Zombie-Runs.
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-07
- predicate: uses
  target: concept:write-before-execute
- predicate: uses
  target: concept:step-state-machine
- predicate: uses
  target: concept:cooperative-cancellation
- predicate: uses
  target: concept:reaper-pattern
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
schritt: 8
serie: LLM-System von Grund auf
voraussetzung: Schritt 7
blueprint-kapitel: 5, 7
---

# Schritt 8 — Robustheit: Steps, Cancel, Reaper

## 1. Ausgangslage & Schmerz

Deine Schritt-7-Loop ist in Produktion ein Problem — und zwar messbar: Ein Deployment/Crash mitten im Lauf hinterlässt einen [Run](../glossary/run.md), der ewig `RUNNING` behauptet (Zombie), und niemand weiß, ob das [Tool](../glossary/tool.md) seinen Seiteneffekt schon hatte. Der Stop-Button? Kappt die SSE-Verbindung — serverseitig läuft alles weiter. Ein Placebo. Das ist kein Vorwurf an Schritt 7: Die simple Loop war der richtige Lernschritt. Jetzt lernst du, *warum* das Step-Modell existiert — nicht als Dogma, sondern als Antwort auf diese zwei Schmerzen.

## 2. Ziel dieses Schritts

Am Ende ist jeder Loop-Durchlauf als **persistierter [Step](../glossary/step.md)** abgebildet (write-before-execute), die Run-Statusmaschine kennt `CANCELLED`/`SUSPENDED`, Cancel wirkt garantiert an der nächsten Step-Grenze, und ein **Reaper** findet verwaiste Runs aktiv. Payoff: `kill -9` mitten im Lauf — und das System erklärt hinterher präzise, was passiert ist und was zu tun ist.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| Write-before-execute | Vorsatz committen → ausführen → Ergebnis committen — [Konzept](../concepts/write-before-execute.md) | Kap. 7 |
| Statusmaschine | Run: `RUNNING → COMPLETED | FAILED(code) | CANCELLED | SUSPENDED` — [Konzept](../concepts/step-state-machine.md) | Kap. 7 |
| Heartbeat / Reaper | Lebenszeichen + Scan nach Verwaisten — [Konzept](../concepts/reaper-pattern.md) | Kap. 7 |

## 4. Architektur dieses Schritts

**a) Step-Persistenz in die Loop:** Vor jeder LLM-Invocation und jeder Tool-Ausführung wird ein `LlmStep { runId, index, type, status: RUNNING }` committet; danach das Ergebnis. `LlmCall.stepId` und `LlmToolExecution.stepId` — seit Schritt 2 reserviert — werden jetzt gefüllt. (Single-Invocation-Runs bleiben step-los: [D-022](../decisions/D-022-single-invocation-runs.md).)

**b) Kontext aus Steps:** Die Loop baut ihren Message-Kontext ab jetzt **deterministisch aus den persistierten Steps** (`MessageBag = f(Input, Steps[])`) statt aus einer In-Memory-Liste. Das ist die eigentliche Umstellung — und die Voraussetzung für jedes Resume.

**c) Crash-Recovery typabhängig** ([Konzept](../concepts/step-state-machine.md)): `RUNNING`-LLM-Step → neu ausführen; `RUNNING`-Tool-Step → `idempotent: true` wiederholen, sonst `SUSPENDED(uncertain_tool_state)` ([D-005](../decisions/D-005-suspended-statt-auto-retry.md)). Der Idempotenz-Key aus dem Tool-Kontext (Schritt 7) bekommt jetzt seinen Zweck: Tools reichen ihn an externe APIs durch.

**d) Kooperative Cancellation** ([Konzept](../concepts/cooperative-cancellation.md)): `POST /runs/{id}/cancel` setzt das DB-Flag; die Loop pollt an jeder Step-Grenze; Garantie: Wirkung spätestens an der nächsten Grenze. Der Stop-Button im Chat wird echt.

**e) Heartbeat + Reaper** ([Konzept](../concepts/reaper-pattern.md)): Worker schreibt `heartbeatAt`/`workerId` (Step-Grenzen + Intervall); ein host-gescheduleter Reaper scannt, lockt, emittiert `run.orphan_detected` und delegiert die Recovery ([D-013](../decisions/D-013-reaper-diagnostiziert.md)) — LLM-Step → Re-Enqueue, unsicherer Tool-Step → `SUSPENDED`.

## 5. Datenmodell-Delta

Neu: `LlmStep { id, runId, index, type (llm|tool), status, startedAt, finishedAt? }`. Gefüllt (bisher reserviert): `LlmCall.stepId`, `LlmToolExecution.stepId`, `LlmRun.heartbeatAt`, `LlmRun.workerId`. Erweitert: Run-Status um `CANCELLED`, `SUSPENDED` + `cancelRequestedAt`.

## 6. Was du bewusst NICHT baust

- **Kein generisches Suspend/Resume mit Input** → Schritt 9. Heute existiert `SUSPENDED` nur als Crash-Recovery-Ausgang; die Resume-API für den `uncertain_tool_state`-Fall darfst du als „Admin entscheidet: wiederholen oder abbrechen" minimal halten.
- **Kein Approval** → Schritt 9 (läuft über denselben Suspend).
- **Keine Event-Persistenz/Policy** → W7; `run.orphan_detected` darf heute schlicht loggen + notifizieren.

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #6 | Lock-Backend | Reaper-Lock pro Run: DB-Row-Lock (`SELECT … FOR UPDATE SKIP LOCKED`) reicht meist; Redis nur bei Bedarf. |
| #7 | Reaper-Scheduling | Intervall (z. B. minütlich) + Heartbeat-Timeout **deutlich** über dem längsten legitimen Step (LLM-Calls können >60 s dauern). |
| #5 | Worker-Modell (Revision) | Spätestens jetzt klären: Recovery-Re-Enqueue braucht einen Ausführungsweg außerhalb des HTTP-Requests. |

## 8. Definition of Done — der manuelle Beweis

1. **Crash-Test LLM:** Prozess mitten im LLM-Step killen → Reaper findet den Run, Re-Enqueue, der Run läuft zu Ende. 
2. **Crash-Test Tool:** Kill während eines nicht-idempotenten Tools → Run steht `SUSPENDED(uncertain_tool_state)`; Admin-Entscheid führt ihn weiter oder beendet ihn. 
3. **Cancel:** Stop-Button während eines langen Laufs → Run `CANCELLED` spätestens an der nächsten Step-Grenze; `run:show` zeigt saubere Step-Timeline.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`. Die Crash-Tests aus Abschnitt 8 sind als automatisierte Tests oder dokumentierte manuelle Läufe nachzuweisen.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 8.1 | Jeder Loop-Durchlauf schreibt den Step **vor** der Ausführung und committet (keine Transaktion über LLM-/Tool-I/O) | Code-Reihenfolge + Transaktions-Analyse | ja |
| 8.2 | Kontext wird aus persistierten Steps rekonstruiert, nicht aus In-Memory-Zustand | Code-Inspektion; Resume-Test: Kontext nach Recovery identisch (Payload-Vergleich) | ja |
| 8.3 | Crash-Recovery LLM-Step: re-execute; Ergebnis konsistent | Crash-Test 1 | ja |
| 8.4 | Crash-Recovery nicht-idempotenter Tool-Step: `SUSPENDED(uncertain_tool_state)` — **kein Auto-Retry** | Crash-Test 2; Negativ-Suche nach Auto-Retry für Tool-Steps | ja |
| 8.5 | Idempotente Tool-Steps werden bei Recovery wiederholt; Idempotenz-Key stabil über Versuche | Test mit deklariert idempotentem Tool | ja |
| 8.6 | Cancel: DB-Flag + Poll an jeder Step-Grenze; Wirkung ≤ nächste Grenze; laufende nicht-idempotente Tools werden zu Ende geführt | Cancel-Test + Code-Inspektion | ja |
| 8.7 | Heartbeat wird an Step-Grenzen + Intervall geschrieben (`heartbeatAt`, `workerId`) | DB-Beobachtung während eines langen Laufs | ja |
| 8.8 | Reaper: findet überfällige Runs, nimmt Lock, emittiert `run.orphan_detected`, **führt nie selbst aus** | Code-Inspektion + Crash-Tests; Negativ: keine LLM-/Tool-Aufrufe im Reaper | ja |
| 8.9 | Doppel-Reaper-Schutz: zwei parallele Reaper-Läufe recovern denselben Run nicht doppelt | Test oder Lock-Analyse | ja |
| 8.10 | `FAILED(code=limit_reached)` bleibt der Limit-Ausgang — kein neuer Status eingeführt | Statusmaschinen-Inspektion ([D-007](../decisions/D-007-limits-als-failed.md)) | ja |
| 8.11 | Wartezeit am Modell-Limiter geht in `queuedMsTotal` ein und **nicht** in die Timeout-Rechnung | Testlauf mit `maxConcurrent: 1` und zwei Runs; Timeout-Rechnung inspizieren | ja |
| 8.12 | Ein einreihender Run bleibt `RUNNING` und **schreibt weiter Heartbeats** — der Reaper greift ihn nicht ab | DB-Beobachtung während der Wartephase + Reaper-Lauf | ja |
| 8.13 | Eine gerissene Warte-Frist erzeugt einen `TransientError`, keinen neuen Status | Testlauf mit Mini-Frist; Statusmaschinen-Inspektion | ja |
| 8.14 | **Negativ:** `finishedAt − startedAt` wird nirgends als Arbeitszeit interpretiert | Suche in Reports/Dashboards/Aggregaten: keine Treffer | ja |

## 10. Entscheidungen dieses Schritts — und warum

**Der Umbau von Schritt 7 ist Lehrinhalt, kein Versehen.** Wer das Step-Modell zuerst baut, versteht es als Zeremonie; wer den Zombie-Run einmal *hatte*, versteht es als Notwendigkeit. Die Serie nimmt den kleinen Umbau (In-Memory-Liste → Steps) bewusst in Kauf.

**Warum `SUSPENDED` statt cleverer Heuristiken:** [D-005](../decisions/D-005-suspended-statt-auto-retry.md) — niemand kann von außen wissen, ob die E-Mail raus ist. Doppelte Seiteneffekte sind schlimmer als ein wartender Run.

**Warum der Reaper nicht ausführt:** [D-013](../decisions/D-013-reaper-diagnostiziert.md) — ein ausführender Reaper wäre ein zweiter, schlechterer Worker.

**Cancel als DB-Flag:** funktioniert identisch für Sync- und Worker-Ausführung und überlebt Prozessgrenzen — ein Prozess-Signal täte beides nicht ([D-008](../decisions/D-008-cancellation-kooperativ.md)).

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| Statusmaschine, Recovery, Cancel, Reaper | Kap. 7 |
| Step im Datenmodell, Single-Invocation-Ausnahme | Kap. 5 |

## 12. Ausblick

Robust — aber autoritär: Der [Agent](../glossary/agent.md) führt jedes Tool sofort aus. Bevor er E-Mails *senden* darf, braucht es den Menschen in der Schleife. **Schritt 9** verallgemeinert `SUSPENDED` zum generischen Suspend/Resume mit Approval. Ab jetzt freigeschaltet: **W7 (Event-Bus & Policy)**, **W8 (Tiers & Sub-Agents)**, **W2 (Kontext-Management)** und **W3 ([Attachments](../glossary/attachment.md))** — die letzten beiden brauchen die Step-Timeline, die du gerade gebaut hast.
