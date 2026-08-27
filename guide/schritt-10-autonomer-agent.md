---
id: guide:schritt-10
type: guide
title: Schritt 10 — Der autonome Agent
description: Trigger, Idempotenz, Concurrency und Working Memory — Finale mit dem
  stündlichen E-Mail-Agenten.
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-09
- predicate: uses
  target: concept:working-memory-pattern
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
schritt: 10
serie: LLM-System von Grund auf
voraussetzung: Schritt 9 (W2 dringend empfohlen)
blueprint-kapitel: 8, 13
---

# Schritt 10 — Der autonome Agent

## 1. Ausgangslage & Schmerz

Alles, was dein System kann, braucht einen Menschen am Bildschirm, der es anstößt. Der eigentliche Traum — „schau stündlich in mein Postfach und melde dich nur, wenn es wichtig ist" — scheitert an drei fehlenden Teilen: einem Trigger ohne HTTP-Request, einem Schutz gegen doppelte und überlappende Läufe, und einem Gedächtnis, damit der [Agent](../glossary/agent.md) nicht jede Stunde dieselben Mails neu bewertet.

## 2. Ziel dieses Schritts

Am Ende existiert der **Background-Adapter**: `startRun()` mit Idempotenz-Key, Cron-Trigger über den Host, Concurrency-Schutz (`skip`), `AgentThread` als adapterübergreifender Anker und **Working Memory** mit `memory_update`. Das Finale: der stündliche E-Mail-Agent — das Referenzszenario der ganzen Serie, live. Payoff: Ein Agent arbeitet, während du schläfst — nachvollziehbar bis aufs Byte.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| [Trigger](../glossary/trigger.md) | Cron/Event/manuell — der Run-Auslöser | Kap. 2 |
| Idempotenz-Key (Run-Start) | dedupliziert doppelte Trigger-Zustellung | Kap. 13 |
| Concurrency-Mode | `skip \| queue \| parallel` pro Definition | Kap. 13 |
| [Working Memory](../glossary/working-memory.md) | fachlicher Zustand am [Thread](../glossary/thread.md) — [Konzept](../concepts/working-memory-pattern.md) | Kap. 8 |
| `resultSchema` | strukturiertes Run-Ergebnis als Output-Abstraktion | Kap. 13 |

## 4. Architektur dieses Schritts

**a) Die Trigger-API:**

```
startRun(definitionKey, input, trigger, idempotencyKey?) → RunRef
```

Gleicher Key → existierender [Run](../glossary/run.md) zurück (Unique-Constraint auf `(definitionKey, idempotencyKey)`). **Scheduling gehört dem Host** ([D-020](../decisions/D-020-kein-interner-scheduler.md)): Cron/systemd/Messenger ruft ein CLI-Kommando, das `startRun` aufruft — das System hat keinen eigenen Scheduler.

**b) Concurrency:** `AgentDefinition.concurrency: { mode: skip|queue|parallel, max? }`, Default `skip` mit `run.skipped`-Event, umgesetzt über einen Run-Lock pro `(definition, scope)` — dasselbe Lock-Backend wie beim Reaper ([D-021](../decisions/D-021-skip-concurrency-default.md)).

**c) `AgentThread` wird real:** das adapterübergreifende Thread-Entity (Schritt 6 hatte nur den Chat-FK). Der E-Mail-Agent bekommt einen Thread pro Postfach-Scope — dort hängt sein Gedächtnis.

**d) Working Memory** ([Konzept](../concepts/working-memory-pattern.md)): JSON-Dokument pro `(definition, scopeType, scopeId)`, optional schema-validiert. **Lesen injiziert** als Prompt-Sektion (die Assembly bekommt ihre dritte Sektion), **Schreiben via `memory_update`-Tool** — auditiert ([D-018](../decisions/D-018-injektion-beim-lesen.md)).

**e) Optional `resultSchema`:** deklariert die Definition eins, endet der Run mit validiertem strukturiertem Ergebnis (Schema-Maschinerie aus Schritt 4) — die V1-Schnittstelle zur späteren Workflow-Engine — validiert es nicht, gibt es eine beschränkte Feedback-Kette und danach `FAILED(code=result_schema_invalid)` ([D-069](../decisions/D-069-resultschema-verletzung.md)).

**f) Das Finale — der E-Mail-Agent** (Definition in Prosa; mit W6 als Markdown-Datei):

- Tools: `email_read` (`returnsUntrustedContent`), `notify_user`, `memory_update`, optional `send_email` (`requiresApproval`).
- Memory-Schema: `{ processedMessageIds: string[], lastRunAt }`.
- Ablauf pro Stunde: Trigger → skip-Check → Memory injiziert → Mails lesen (Envelope!) → neue bewerten → wichtige melden → `memory_update` → COMPLETED. Jeder Lauf ein Run, jede Bewertung nachlesbar.

## 5. Datenmodell-Delta

Neu: `AgentThread { id, adapterType, scope }`, `AgentWorkingMemory { definitionKey, scopeType, scopeId, document, updatedAt }`. Gefüllt: `LlmRun.idempotencyKey` (+ Unique-Constraint), `LlmRun.trigger`. Erweitert: `AgentDefinition.concurrency`, `.memoryConfig`, `.resultSchema?`, `.trigger?` (Doku/Seeding-Info).

## 6. Was du bewusst NICHT baust

- **Keinen Scheduler** — bewusst ([D-020](../decisions/D-020-kein-interner-scheduler.md)).
- **Keine Workflow-Engine** → V2; `resultSchema` ist die vorbereitete Naht.
- **Keine automatische Memory-Extraktion** → V2; explizites `memory_update` deckt das Szenario.
- **Kein `queue`-Modus zwingend** — `skip` reicht fürs Referenzszenario; `queue`/`parallel` sind definierte Opt-ins.

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #10 | Scheduler des Hosts | Cron vs. Messenger-Schedule vs. systemd-Timer; Monitoring, dass der Trigger überhaupt feuert. |
| #5/#6 | Worker + Locks | Background-Läufe brauchen den Worker-Pfad endgültig; Concurrency-Lock = Reaper-Lock-Backend. |

## 8. Definition of Done — der manuelle Beweis

Cron feuert (oder manuell: `agent:run email-watchdog --trigger cron`) → Lauf 1 bewertet das Test-Postfach und meldet die wichtige Mail; Lauf 2 eine Minute später: **keine Doppelmeldung** (Memory) ; Lauf während Lauf: `run.skipped`. Doppelter Trigger mit gleichem Idempotenz-Key: ein Run. Und die Königsdisziplin: `run:show` eines Laufs erzählt die komplette Geschichte — Memory-Injektion im [Payload](../glossary/payload.md), Envelope um die Mail-Inhalte, `memory_update` als Tool-Step.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 10.1 | `startRun` mit Idempotenz-Key: gleicher Key → existierender Run, kein Duplikat | Doppelaufruf-Test + Unique-Constraint im Schema | ja |
| 10.2 | Kein interner Scheduler: Suche nach Timer-/Schedule-Logik im System liefert nur die Trigger-API + CLI | Negativ-Suche | ja |
| 10.3 | Concurrency `skip` wirkt über Run-Lock; übersprungener Lauf emittiert `run.skipped` | Parallel-Test | ja |
| 10.4 | `AgentThread` existiert adapterübergreifend; Background-Runs tragen `threadId` | Schema + DB-Prüfung | ja |
| 10.5 | Working Memory wird als Prompt-Sektion injiziert (Payload-Beweis) und **nur** via `memory_update` geschrieben | Payload-Inspektion + Negativ-Suche nach direkten Memory-Writes außerhalb des Tools | ja |
| 10.6 | Jede Memory-Änderung ist ein auditierter Tool-Step | `run:show` | ja |
| 10.7 | `email_read`-Ergebnisse laufen durch den Untrusted-Envelope | Payload-Inspektion | ja |
| 10.8 | Bei deklariertem `resultSchema` endet der Run mit validiertem strukturiertem Ergebnis oder FAILED | Testdefinition mit Schema | ja |
| 10.9 | Szenario-Ende-zu-Ende: zwei aufeinanderfolgende Läufe ohne Doppelbewertung derselben Mail | Doppellauf-Test | ja |

## 10. Entscheidungen dieses Schritts — und warum

**Idempotenz im Vertrag, nicht im [Adapter](../glossary/adapter.md):** Doppelte Zustellung (Webhooks, Cron-Retries, Queues) ist Alltag — jede andere Stelle für die Deduplizierung hieße, sie in jedem Adapter neu zu bauen.

**`skip` als Default:** Ein übersprungener Stunden-Lauf ist harmlos; ein doppelt laufender E-Mail-Agent nicht ([D-021](../decisions/D-021-skip-concurrency-default.md)).

**Memory asymmetrisch:** Lesen gratis (Injektion), Schreiben auditiert ([Tool](../glossary/tool.md)) — [D-018](../decisions/D-018-injektion-beim-lesen.md); genau das Muster, das der Doppelbewertungs-Test beweist.

**Der E-Mail-Agent ist das Curriculum in einem Lauf:** Trigger (10), Lock (10), Memory (10), Envelope (7), Approval-fähiges Senden (9), [Steps](../glossary/step.md) + Recovery (8), Streaming-Monitoring (5/W7), Kosten (3), Audit (2), der eine [Call](../glossary/call.md) (1). Wenn dieser Lauf sauber im `run:show` steht, ist die Serie bestanden.

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| startRun, Concurrency, Scheduling, resultSchema | Kap. 13 |
| Working Memory, Scoping | Kap. 8 |
| Referenzszenario | Kap. 13 / [Beispiel](../examples/email-agent-szenario.md) |

## 12. Ausblick

Der Hauptpfad ist zu Ende — dein System ist ein self-contained LLM-System nach Blueprint. Was jetzt kommt, bestimmst du über die Wahlmodule: **W2 (Kontext-Management)** ist die dringendste Empfehlung, wenn du sie übersprungen hast — lange Agent-Läufe werden sie brauchen. Danach: W7 (Events systematisieren), W8 (Delegation), W5 (MCP), W1 (Admin-UI). Und wenn du das System auf ein bestehendes abbilden willst: die [Gap-Analyse-Vorlage](../examples/gap-analyse-vorlage.md).
