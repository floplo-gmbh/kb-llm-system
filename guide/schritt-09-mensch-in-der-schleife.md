---
id: guide:schritt-09
type: guide
title: Schritt 9 — Der Mensch in der Schleife
description: 'Generisches Suspend/Resume mit Tool-Approval: der Agent fragt, bevor
  er handelt.'
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-08
- predicate: uses
  target: concept:suspend-resume
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
schritt: 9
serie: LLM-System von Grund auf
voraussetzung: Schritt 8
blueprint-kapitel: 6, 7, 12
---

# Schritt 9 — Der Mensch in der Schleife

## 1. Ausgangslage & Schmerz

Du willst dem Agenten ein `send_email`-Tool geben — und zögerst zu Recht: Ein LLM, das ungefragt E-Mails an echte Menschen sendet, ist ein Betriebsrisiko. Gleichzeitig steht da seit Schritt 8 ein `SUSPENDED`-Status mit einer Mini-Resume-Mechanik für den Crash-Fall — zwei Probleme, die nach derselben Lösung riechen.

## 2. Ziel dieses Schritts

Am Ende ist Suspend/Resume **generisch**: Ein Tool-Step kann auf typisierten externen Input warten; `requiresApproval` suspendiert *vor* der Ausführung; die Resume-API schließt wartende Steps ab; der Chat zeigt Approval-Anfragen mit Approve/Reject. Payoff: Der [Agent](../glossary/agent.md) *fragt*, bevor er die E-Mail sendet — und der Lauf geht danach nahtlos weiter.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| Suspend-Signal | Tool-Step-Ergebnisvariante: „brauche Input nach Schema X" — [Konzept](../concepts/suspend-resume.md) | Kap. 7 |
| Resume-API | nimmt den Input entgegen, schließt den wartenden [Step](../glossary/step.md), Loop läuft weiter | Kap. 7 |
| Approval | `requiresApproval`-Flag → Suspend *vor* Ausführung mit Args als [Payload](../glossary/payload.md) | Kap. 6 |

## 4. Architektur dieses Schritts

**a) Der generische Mechanismus** ([Konzept](../concepts/suspend-resume.md)) — vier Fälle, eine Mechanik:

| Fall | Auslöser | reason | Resume-Input |
|---|---|---|---|
| Approval | Runtime, vor Tool-Ausführung (`requiresApproval`) | `awaiting_approval` | `{ approved: bool, comment? }` |
| Rückfrage | [Tool](../glossary/tool.md) gibt Suspend-Signal zurück (z. B. `ask_user`) | `awaiting_input` | tool-definiertes Schema |
| Crash | Recovery bei unsicherem Tool-Zustand (Schritt 8) | `uncertain_tool_state` | `{ action: retry\|skip\|fail }` |
| Delegation | Kind-Run suspendiert (z. B. Approval im Delegate); propagiert bis zur Wurzel | `awaiting_child_input` (Eltern-Run) | Resume adressiert den wartenden Run ([D-061](../decisions/D-061-suspend-propagation.md), vertieft in W8) |

**b) Ablauf Approval:** Loop erreicht Tool-Step mit `requiresApproval` → Step wird mit Status `SUSPENDED` + erwartetem Input-Schema + den Tool-Args als Payload persistiert → [Run](../glossary/run.md) `SUSPENDED(awaiting_approval)` → Event `run.suspended { schema, payload }` → Prozess endet. **Resume:** `POST /runs/{id}/resume { input }` → Input gegen das Schema validieren → bei `approved` Tool ausführen, sonst FAILED-Result ans LLM („vom Nutzer abgelehnt" — das LLM kann reagieren) → Loop läuft weiter (neuer Prozess, Kontext aus Steps — genau dafür war Schritt 8b).

**c) Adapter-Darstellung (Pflicht, kein `render_*`-Tool):** Der Chat rendert `run.suspended(awaiting_approval)` als Standard-Karte: Tool-Key, Argumente lesbar, Approve/Reject. Für Background-Agents (Schritt 10) übernimmt die Admin-Warteschlange suspendierter Runs dieselbe Rolle.

**d) `send_email` als erstes Approval-Tool:** `flags: { idempotent: false, critical: false, requiresApproval: true }` — und damit ist das Referenzszenario von Schritt 10 vorbereitet.

**e) `requiresApproval` ist nicht nur ein Boolean:** Das Feld akzeptiert auch ein Prädikat `(args, ctx) => bool`, damit „Freigabe ab 10.000 €" nicht als `if` im Tool landet. Es wird **fail closed** ausgewertet — wirft oder scheitert das Prädikat, gilt Approval als erforderlich ([D-034](../decisions/D-034-approval-praedikat.md), Blueprint Kap. 6).

## 5. Datenmodell-Delta

Erweitert: `LlmStep.suspendReason?`, `LlmStep.suspendPayloadRef?`, `LlmStep.resumeInputRef?`, `LlmStep.expectedInputSchema?`; `LlmRun.statusReason` nutzt die vier Suspend-Reasons. (Alternativ als `LlmRunArtifact(type=suspend_request)` — beides blueprint-konform; wichtig ist: Schema + Payload persistiert, Input auditiert.) Zusätzlich am Run: `suspendedAt?`, `suspendedMsTotal`, `suspendDueAt?` — die Zeitbasis des Timeouts (Kap. 5, [D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md)).

## 6. Was du bewusst NICHT baust

- **Keine Approval-Policies** (wer darf freigeben, Vier-Augen) → Host-Sache; die Resume-API prüft Berechtigung über die bestehende AuthZ-Invariante.
- **Keine *Durchsetzung* der Suspend-Frist** → V2. Gesetzt und angezeigt wird sie schon jetzt: Ein Suspend mit eigener Wartequelle schreibt `suspendDueAt`, ein propagierter (`awaiting_child_input`) verweist stattdessen über `waitingRunId` auf den wartenden Run ([D-061](../decisions/D-061-suspend-propagation.md)); die Admin-Warteschlange sortiert danach und markiert Überfälliges. Was fehlt, ist der Prozess, der daraus eine Konsequenz zieht. Die Vertagung ist normativ festgehalten ([D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md), Kap. 7 „V2") — du darfst dich darauf verlassen, dass die Runtime keinen wartenden Run von selbst beendet.
- **Kein Notification-Kanal-Ausbau** → ein Log/Webhook auf `run.suspended` genügt heute; W7 systematisiert das.

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #17 | Wer darf resumen? | Resume ist eine schreibende, auditierte Aktion — Berechtigungsprüfung + Protokollierung des Entscheiders. |

## 8. Definition of Done — der manuelle Beweis

Im Chat: „Schreib Max eine E-Mail, dass das Meeting auf 15 Uhr verschoben ist." → Approval-Karte mit Empfänger/Betreff/Body → **Approve** → Mail geht raus (Test-Postfach), Antwort bestätigt. Zweiter Lauf mit **Reject** → der Agent reagiert („okay, ich sende nicht — soll ich etwas ändern?"). `run:show` zeigt den suspendierten Step, den Resume-Input und den Entscheider.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 9.1 | `requiresApproval` suspendiert **vor** der Tool-Ausführung; das Tool selbst enthält keinen Approval-Code | Testlauf + Code-Inspektion des Tools ([D-017](../decisions/D-017-approval-in-runtime.md)) | ja |
| 9.2 | Suspend persistiert erwartetes Input-Schema + Payload; der Prozess endet (kein Warten im Speicher) | DB-Prüfung + Prozess-Beobachtung | ja |
| 9.3 | Resume validiert den Input gegen das Schema; ungültiger Input → 422, Run bleibt SUSPENDED | Testaufruf mit kaputtem Input | ja |
| 9.4 | Resume läuft in neuem Prozess weiter; Kontext deterministisch aus Steps (kein In-Memory-Rest) | Resume nach Prozessende; Payload-Vergleich | ja |
| 9.5 | Reject → FAILED-Tool-Result ans LLM; der Run endet mit sinnvoller Antwort, nicht mit Absturz | Reject-Testlauf | ja |
| 9.6 | Alle vier Suspend-Fälle nutzen denselben Mechanismus (ein Codepfad, vier Reasons) | Code-Inspektion: keine vier Parallel-Implementierungen | ja |
| 9.7 | Chat rendert `awaiting_approval` als Standard-Darstellung mit Args + Approve/Reject | UI-Test | ja |
| 9.8 | Resume ist berechtigungsgeprüft und auditiert (wer, wann, welcher Input) | `run:show` + AuthZ-Test | ja |
| 9.9 | Ein Prädikat als `requiresApproval` wird fail closed ausgewertet: wirft es, wird suspendiert statt ausgeführt | Testlauf mit absichtlich werfendem Prädikat ([D-034](../decisions/D-034-approval-praedikat.md)) | ja |
| 9.10 | Ein Run, der länger suspendiert war als sein Zeitbudget, ist nach dem Resume **nicht** abgelaufen | Suspend auslösen, Wartezeit > Timeout verstreichen lassen, resumen — der Run läuft weiter | ja |
| 9.11 | **Negativ:** Die Runtime beendet keinen wartenden Run von selbst, auch nicht nach `suspendDueAt` | Überfälligen Suspend stehen lassen; Status bleibt `SUSPENDED` | ja |

## 10. Entscheidungen dieses Schritts — und warum

**Ein Mechanismus für vier Fälle** ([D-010](../decisions/D-010-suspend-in-v1.md), [D-061](../decisions/D-061-suspend-propagation.md)): Approval, Rückfrage, Crash-Entscheidung und Suspend-Propagation im Delegationsbaum sind dieselbe Frage — „warte auf Payload, der Schema X erfüllt". Vier Implementierungen wären vierfache Wartung für eine Idee.

**Approval in der Runtime, nicht im Tool** ([D-017](../decisions/D-017-approval-in-runtime.md)): Policy und Fähigkeit getrennt — nachträglich auf jedes Tool legbar, auch auf MCP-Tools, ohne eine Zeile Tool-Code.

**Reject als Tool-Result statt Run-Abbruch:** Der abgelehnte Agent soll *reagieren* können (Alternative anbieten, nachfragen) — Abbruch würde die Konversation töten, wo sie am wertvollsten ist.

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| Generischer Suspend, Resume-API | Kap. 7 |
| `requiresApproval` | Kap. 6 |
| Standard-Darstellung im Chat | Kap. 12 |

## 12. Ausblick

Der Agent kann alles — solange ein Mensch am Bildschirm sitzt und ihn anstößt. **Schritt 10: Der autonome Agent** löst das: `startRun` mit Idempotenz-Key, Cron-Trigger, Concurrency, [Working Memory](../glossary/working-memory.md) — und als Finale der stündliche E-Mail-Agent, der dich nur noch ruft, wenn es wichtig ist.
