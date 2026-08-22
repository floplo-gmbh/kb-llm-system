---
id: blueprint:kap-07
type: blueprint
title: 'Schicht 3: Agent-Runtime'
description: 'Die chat-freie Loop: LLM-Invocation in Schleife mit Tool-Ausführung,
  definierten Abbruchbedingungen, persistiertem Zustand, Resume und Cancellation.'
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:chat-modes
- predicate: defines
  target: term:agent-team
- predicate: decided_in
  target: decision:D-032-ein-chat-dynamische-aufloesung
- predicate: decided_in
  target: decision:D-035-parallelitaet-per-flag
- predicate: decided_in
  target: decision:D-055-concurrency-kappe-pro-modell
- predicate: decided_in
  target: decision:D-056-parallelitaet-als-default
- predicate: uses
  target: concept:write-before-execute
- predicate: uses
  target: concept:step-state-machine
- predicate: uses
  target: concept:suspend-resume
- predicate: uses
  target: concept:cooperative-cancellation
- predicate: uses
  target: concept:reaper-pattern
- predicate: uses
  target: concept:sub-agent-delegation
- predicate: uses
  target: concept:declarative-agent-seeding
- predicate: decided_in
  target: decision:D-005-suspended-statt-auto-retry
- predicate: decided_in
  target: decision:D-006-kompaktierung-artefakte-persistieren
- predicate: decided_in
  target: decision:D-007-limits-als-failed
- predicate: decided_in
  target: decision:D-008-cancellation-kooperativ
- predicate: decided_in
  target: decision:D-009-write-before-execute
- predicate: decided_in
  target: decision:D-010-suspend-in-v1
- predicate: decided_in
  target: decision:D-011-datei-db-seeding
- predicate: decided_in
  target: decision:D-012-keine-freie-modellwahl
- predicate: decided_in
  target: decision:D-013-reaper-diagnostiziert
- predicate: decided_in
  target: decision:D-014-loop-ownership
- predicate: defines
  target: term:step
- predicate: defines
  target: term:run-state
- predicate: taught_in
  target: guide:schritt-07
- predicate: taught_in
  target: guide:schritt-08
- predicate: taught_in
  target: guide:schritt-09
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 7. Schicht 3: Agent-Runtime

### Zweck
Die chat-freie Loop: LLM-Invocation in Schleife mit Tool-Ausführung, definierten Abbruchbedingungen, persistiertem Zustand, Resume und Cancellation. Das architektonisch schwerste Kapitel.

### Festgelegt
- Die Runtime ist **eigenständig und adapter-frei** — Chat, Cron und Orchestrator konsumieren sie.
- **Die Loop gehört der Runtime:** Fremd-SDKs (Symfony AI, Vercel AI SDK, …) dürfen unterhalb der L1-Naht helfen (Wire-Protokoll, SPI-Implementierung), aber **nie den Kontrollfluss oberhalb besitzen**. Eine geliehene Loop kann Step-Grenzen, Cancel-Poll und Suspend nicht garantieren.
- **Die Loop:** (1) Kontext bauen (Steps → MessageBag, [Context Processors](../glossary/context-processor.md)), (2) LLM-Step, (3) bei `finishReason: tool_calls` → Tool-Steps, (4) Abbruchbedingungen prüfen (`maxSteps`, Token-/Kostenbudget, Timeout, Cancel-Flag), (5) → (1). Sie gilt für Runtime-Runs; Single-Invocation-Runs laufen ohne Loop direkt über L1 (→ Kap. 5).
- **Run-Status:** terminal sind `COMPLETED`, `FAILED` (mit Reason-Code — auch Limit-Überschreitung: `FAILED(code=limit_reached)`) und `CANCELLED`. `SUSPENDED` ist **kein** Endzustand, sondern ein wartender: der Run wird per Resume fortgesetzt und endet erst danach terminal (siehe Suspend/Resume unten).
- **Step-Persistenz:** Status `RUNNING` schreiben + committen → ausführen → Ergebnis schreiben + committen (write-before-execute). Keine DB-Transaktion über LLM-/Tool-Ausführung hinweg.
- **Crash-Recovery nach Step-Typ:** `RUNNING`-LLM-Step ohne Ergebnis → gefahrlos neu ausführen. `RUNNING`-Tool-Step → **Tools deklarieren Idempotenz**; idempotente werden wiederholt, nicht-idempotente führen zu `SUSPENDED(reason=uncertain_tool_state)` mit expliziter Entscheidung (Mensch/Policy). Jeder Tool-Step erhält einen **Idempotenz-Key** über den Tool-Kontext (Exactly-Once durchreichbar an externe APIs).
- **Kontext-Rekonstruktion deterministisch:** `MessageBag = f(Input, Steps[], persistierte Kompaktierungs-Artefakte)`. Kompaktierung wird beim Resume **nie neu berechnet** — Summaries/Trimmings sind persistierte Run-State-Artefakte; Resume ist ein reiner Lese-und-Weiter-Vorgang.
- **Cancellation kooperativ mit Garantie:** Cancel-Flag am [Run](../glossary/run.md); Prüfung an jeder Step-Grenze + Abbruch laufender HTTP-Calls, wo möglich. Garantie: Wirkung **spätestens an der nächsten Step-Grenze**. Laufende nicht-idempotente Tools werden zu Ende geführt, nicht abgewürgt.
- **Retry-Ebenen getrennt:** Transiente LLM-Fehler → L1-Wrapper (mehrere *[Calls](../glossary/call.md)*, kein neuer *Step*). Tool-Fehler → `FAILED`-Tool-Step als Ergebnis zurück ans LLM (Selbstkorrektur); Tools mit Flag `critical` brechen stattdessen den Run ab. Default: Selbstkorrektur.
- **Suspend/Resume generisch in V1:** Ein Tool-Step kann statt eines Ergebnisses ein **Suspend-Signal** zurückgeben („brauche externen Input") mit typisiertem Payload-Schema. Run → `SUSPENDED(reason=awaiting_input)`; die Resume-API nimmt den Input entgegen, der wartende Tool-Step wird damit abgeschlossen, die Loop läuft weiter. **Drei Fälle, ein Mechanismus:** Tool-Approval, Rückfrage an den User, Crash-Recovery-Suspension. Wer den Input liefert, ist Adapter-Sache; die Runtime kennt nur „warte auf [Payload](../glossary/payload.md), der Schema X erfüllt". (Konsequenz: `run.suspended`-Event mit Input-Schema in Kap. 11; Anzeige in Kap. 12/13.)
- **Zwei Authoring-Modi:** programmatisch und deklarativ (Markdown + Frontmatter); deklarativ ist eine **Ladeschicht**, keine zweite Runtime.
- **Deklaratives Format:** Frontmatter (key, name, model *oder* tier, tools, ui, limits, thinking, memory, contextProcessors, optional trigger) + Prosa = [Instructions](../glossary/instructions.md). **Datei ist Quelle, DB ist Laufzeitwahrheit:** idempotenter Sync-Befehl seedet Dateien in die Agent-Definition-Registry; geänderter Content-Hash erzeugt eine neue Instructions-Version (alte → RETIRED). Audit referenziert immer die DB-Version. Programmatische und deklarative Agents landen in derselben Registry.
- **Modell-Heterogenität läuft über Delegation, nie über freie Modellwahl des LLM:** Ein Orchestrator (großer Tier) delegiert an Sub-Agent-Tools, deren Definitionen kleine Tiers pinnen. Das LLM entscheidet *dass* und *an wen* delegiert wird — nie das rohe Modell. (Tier-Eskalation als Retry-Strategie = V2, opt-in.)
- **Sub-Agents als [Tool](../glossary/tool.md)** mit `parentRunId` → Logging-Baum, Kostenzuordnung, Beobachtbarkeit strukturell.
- **Watchdog/Reaper — verwaiste Runs werden aktiv gefunden:** Der ausführende Worker schreibt periodisch (an jeder Step-Grenze + Intervall während langer Calls) `heartbeatAt` + `workerId` an den Run. Ein **Reaper-Prozess** (host-gescheduled, wie alles) scannt periodisch nach `RUNNING`-Runs mit überfälligem Heartbeat, emittiert `run.orphan_detected`, nimmt einen **Lock pro Run** (Schutz gegen Doppel-Recovery und gegen noch lebende Worker) und stößt die normale Recovery an: LLM-Step → Re-Enqueue in die Worker-Queue; nicht-idempotenter Tool-Step → `SUSPENDED(uncertain_tool_state)`. Der Reaper führt **nie selbst aus** — er diagnostiziert und delegiert. Ohne dieses Stück ist Resumability ein Feature, das nie ausgelöst wird.
- L3 emittiert `run.*` / `step.*`-Events (→ Kap. 3).

**V2:** Tier-Eskalation als Retry-Strategie (opt-in).


**dynamische Auflösung, Agent-Teams, Parallelität**

- **Auflösung pro Turn statt statisch pro Definition:** [Skills](../glossary/skill.md) und Tool-Sichtbarkeit werden situativ aufgelöst; die [Agent-Definition](../glossary/agent-definition.md) beschreibt den *Rahmen* (Identität, Guardrails, Limits, erlaubte Tiers), nicht mehr den Anwendungsfall ([D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md)). **Statisch bleiben Identität, Guardrails und Limits** — dynamisch ist nur, was der [Agent](../glossary/agent.md) *weiß* und *tun kann*.
- **[Agent-Teams](../glossary/agent-team.md):** Sub-Agent-Profile (`agents/<slug>.md`, → Kap. 8) sind benannte Delegationsziele mit Rolle, Beschreibung und optionalem Tier — für den Orchestrator wählbar, für Menschen adressierbar. Technisch unverändert Delegation über Tools mit `parentRunId`.
- **Parallelität ist der Default, nicht die Ausnahme:** Die Tool-Calls einer Runde werden nebenläufig ausgeführt. Serialisiert wird genau dort, wo zwei Aufrufe **denselben Geltungsbereich schreiben** — die `writes` aus der Deklaration `scope(args)` schneiden sich (→ Kap. 6). Lesen kollidiert nicht. Über die Ausnahme entscheidet **die Runtime, nie der [Agent](../glossary/agent.md)**: Reihenfolgebedarf drückt er aus, indem er zwei Runden nimmt; ein Signal innerhalb einer Runde existiert nicht und wird nicht eingeführt ([D-056](../decisions/D-056-parallelitaet-als-default.md)). Kein Toolname steht dafür im Loop-Code.
- **Ergebnisreihenfolge ist unabhängig von der Ausführungsreihenfolge:** Tool-Ergebnisse gehen **immer in der Eingangsreihenfolge der `tool_calls`** zurück ans Modell, egal welcher Aufruf zuerst fertig war.
- **Wie viele gleichzeitig laufen, entscheidet nicht der Scheduler:** Er startet; begrenzt wird an der Ressource — durch die Concurrency-Kappe des tatsächlich aufgerufenen Modells ([D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)). Ein wartender Aufruf ist trotzdem ein nebenläufiger Aufruf.
- **Die Crash-Recovery bleibt pro Tool-Step konservativ.** Mehrere gleichzeitig unsichere Tool-Zustände einer Runde sind mehrere Steps mit je eigenem Ergebnis, kein Sonderfall: `SUSPENDED(reason=uncertain_tool_state)` gilt pro Step. Das war der Einwand, mit dem Parallelität ursprünglich vertagt wurde ([D-035](../decisions/D-035-parallelitaet-per-flag.md), abgelöst).

**Modus-Auflösung**

- **Der aktive [Modus](../glossary/mode.md) ist Teil der Auflösung pro Turn**, eine Stufe grober als Skills: Skills sind additiv, genau ein Modus ist aktiv. Beim Sitzungsstart gilt `defaultModeKey`.
- **`switch_mode` ist ein gewöhnlicher Tool-Step** — kein Sonderpfad in der Loop, keine eigene Statusmaschine. Danach wird der [System-Prompt](../glossary/system-prompt.md) neu komponiert (Kap. 10); die Historie bleibt unverändert.
- **Kein automatischer Rückfall und kein Modus-Ende.** Gewechselt wird, wenn eine Nutzeräußerung es semantisch motiviert — auch direkt von Modus zu Modus. Die Wechsel-Politik (`modeSwitch`) legt fest, wer wechseln darf; `fixed` bindet einen Agenten dauerhaft an einen Modus und ist die von [D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md) offengelassene Einstiegsstufe „abgegrenzter Spezialagent".
- **Guardrails bleiben statisch.** Ein Modus, der Identität, Guardrails oder Berechtigungen verschiebt, ist ein Verstoß gegen die Schichtung, kein Konfigurationsfall.

### Decision Log
- **Loop-Eigentümerschaft als Prinzip (Feedback Task 111):** Die Nuxony-Gap-Analyse zeigte, dass eine von einem Fremd-SDK besessene Tool-Schleife nicht dekorierbar ist — Step-Grenzen, Cancel-Poll und Suspend erfordern eigenen Kontrollfluss. Der teuerste Migrationsposten wäre vermeidbar gewesen, wäre dieses Prinzip von Anfang an explizit gewesen.
- **Limits als `FAILED(code=limit_reached)`, kein eigener Status:** Ziel nicht erreicht = gescheitert, auch wenn kontrolliert; hält die Statusmaschine klein.
- **Write-before-execute statt Transaktion:** Langlebige HTTP-Calls verbieten offene DB-Transaktionen; der `RUNNING`-Marker ist die Crash-Evidenz.
- **`SUSPENDED` statt Auto-Retry bei unsicherem Tool-Zustand:** Kein System kann von außen wissen, ob der Seiteneffekt (E-Mail, Buchung) bereits eintrat; doppelte Seiteneffekte sind schlimmer als ein wartender Run. Notification via [Event-Sink](../glossary/event-sink.md) kompensiert die Unbequemlichkeit.
- **Kompaktierungs-Artefakte persistieren statt neu berechnen:** LLM-Summarization ist nichtdeterministisch und kostet; Resume muss deterministisch und gratis sein.
- **Kooperative Cancellation:** harte Abbrüche mitten im Tool erzeugen genau die inkonsistenten Zustände, die das Step-Modell verhindern soll.
- **Suspend in V1 statt V2:** `SUSPENDED` existiert wegen Crash-Recovery ohnehin; die Verallgemeinerung ist billig, und Tool-Approval ist für seiteneffekt-behaftete Agents (E-Mail-Versand) Grundausstattung, kein Luxus.
- **Datei → DB-Seeding statt zwei Wahrheiten:** Git-Diffs für Prompts + genau eine Runtime-Wahrheit + Audit-Referenzierbarkeit.
- **Parallelität — von der Vertagung über das Flag zum Default:** Ursprünglich verschoben (geringer Latenzgewinn in den Referenz-Use-Cases vs. mehrere gleichzeitig unsichere Tool-Zustände in der Crash-Recovery), dann per `parallelSafe` opt-in geöffnet ([D-035](../decisions/D-035-parallelitaet-per-flag.md)), heute Default mit Serialisierung über den Geltungsbereich ([D-056](../decisions/D-056-parallelitaet-als-default.md)). Der Einwand, der beide Zwischenstufen erledigt: Innerhalb einer Runde kann es gar keine Datenabhängigkeit geben — das Modell setzt alle `tool_calls` ab, bevor es ein Ergebnis gesehen hat. Übrig bleiben Schreibkonflikte, und die hängen am Argument, nicht am Tool.
- **Keine freie Modellwahl durch das LLM:** Ein Agent, der sich selbst hochstufen kann, sprengt sein eigenes Budget; Modellwahl muss aus der Definition erklärbar bleiben. Delegation über vordefinierte Sub-Agent-Tools erreicht dasselbe sauber.
- **Reaper diagnostiziert, führt nicht aus:** Recovery-Ausführung gehört in die normale Worker-Infrastruktur (Locks, Nebenläufigkeit, Monitoring inklusive); ein ausführender Reaper wäre ein zweiter, schlechter Worker.

- **Dynamisch ist das Wissen, statisch bleibt die Identität:** Ein Agent, dessen Guardrails situativ nachgeladen würden, wäre nicht mehr sicher beschreibbar. Die Grenze verläuft exakt zwischen dem, was er darf (statisch), und dem, was er gerade weiß (dynamisch).

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [chat-modes](../concepts/chat-modes.md) · [cooperative-cancellation](../concepts/cooperative-cancellation.md) · [declarative-agent-seeding](../concepts/declarative-agent-seeding.md) · [reaper-pattern](../concepts/reaper-pattern.md) · [step-state-machine](../concepts/step-state-machine.md) · [sub-agent-delegation](../concepts/sub-agent-delegation.md) · [suspend-resume](../concepts/suspend-resume.md) · [write-before-execute](../concepts/write-before-execute.md)

**Entscheidungen (Warum so?):** [D-005](../decisions/D-005-suspended-statt-auto-retry.md) · [D-006](../decisions/D-006-kompaktierung-artefakte-persistieren.md) · [D-007](../decisions/D-007-limits-als-failed.md) · [D-008](../decisions/D-008-cancellation-kooperativ.md) · [D-009](../decisions/D-009-write-before-execute.md) · [D-010](../decisions/D-010-suspend-in-v1.md) · [D-011](../decisions/D-011-datei-db-seeding.md) · [D-012](../decisions/D-012-keine-freie-modellwahl.md) · [D-013](../decisions/D-013-reaper-diagnostiziert.md) · [D-014](../decisions/D-014-loop-ownership.md) · [D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md) · [D-035](../decisions/D-035-parallelitaet-per-flag.md) · [D-043](../decisions/D-043-modus-als-prompt-sektion.md) · [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md) · [D-056](../decisions/D-056-parallelitaet-als-default.md)

**Begriffe:** [agent-team](../glossary/agent-team.md) · [mode](../glossary/mode.md) · [run-state](../glossary/run-state.md) · [step](../glossary/step.md)

**Im Guide:** [schritt-07](../guide/schritt-07-tools-und-loop.md) · [schritt-08](../guide/schritt-08-robustheit.md) · [schritt-09](../guide/schritt-09-mensch-in-der-schleife.md)
