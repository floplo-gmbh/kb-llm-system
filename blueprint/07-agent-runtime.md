---
id: blueprint:kap-07
type: blueprint
title: 'Schicht 3: Agent-Runtime'
description: 'Die chat-freie Loop: LLM-Invocation in Schleife mit Tool-Ausführung,
  definierten Abbruchbedingungen, persistiertem Zustand, Resume und Cancellation.'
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
  target: concept:endpoint-affinity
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
- predicate: decided_in
  target: decision:D-063-affinitaetsschluessel-am-thread
- predicate: decided_in
  target: decision:D-065-zeitbasis-und-suspend-frist
- predicate: decided_in
  target: decision:D-066-wartezeit-an-limitern
- predicate: decided_in
  target: decision:D-067-retry-kette-beschraenkt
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
- predicate: decided_in
  target: decision:D-074-delegationskante-am-step
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
source: llm-blueprint.md v2.9.0 (konsolidiert)
---

## 7. Schicht 3: Agent-Runtime

### Zweck
Die chat-freie Loop: LLM-Invocation in Schleife mit Tool-Ausführung, definierten Abbruchbedingungen, persistiertem Zustand, Resume und Cancellation. Das architektonisch schwerste Kapitel.

### Festgelegt
- Die Runtime ist **eigenständig und adapter-frei** — Chat, Cron und Orchestrator konsumieren sie.
- **Die Loop gehört der Runtime:** Fremd-SDKs (Symfony AI, Vercel AI SDK, …) dürfen unterhalb der L1-Naht helfen (Wire-Protokoll, SPI-Implementierung), aber **nie den Kontrollfluss oberhalb besitzen**. Eine geliehene Loop kann Step-Grenzen, Cancel-Poll und Suspend nicht garantieren.
- **Die Loop:** (1) Kontext bauen (Steps → MessageBag, [Context Processors](../glossary/context-processor.md)), (2) LLM-Step, (3) bei `finishReason: tool_calls` → Tool-Steps, (4) Abbruchbedingungen prüfen (`maxSteps`, Token-/Kostenbudget, Timeout — misst **aktive Arbeitszeit**, siehe unten —, Cancel-Flag), (5) → (1). Sie gilt für Runtime-Runs; Single-Invocation-Runs laufen ohne Loop direkt über L1 (→ Kap. 5).
- **Run-Status:** terminal sind `COMPLETED`, `FAILED` (mit Reason-Code — auch Limit-Überschreitung: `FAILED(code=limit_reached)`) und `CANCELLED`. `SUSPENDED` ist **kein** Endzustand, sondern ein wartender: der Run wird per Resume fortgesetzt und endet erst danach terminal (siehe Suspend/Resume unten).
- **Step-Persistenz:** Status `RUNNING` schreiben + committen → ausführen → Ergebnis schreiben + committen (write-before-execute). Keine DB-Transaktion über LLM-/Tool-Ausführung hinweg.
- **Crash-Recovery nach Step-Typ:** `RUNNING`-LLM-Step ohne Ergebnis → gefahrlos neu ausführen. `RUNNING`-Tool-Step → **Tools deklarieren Idempotenz**; idempotente werden wiederholt, nicht-idempotente führen zu `SUSPENDED(reason=uncertain_tool_state)` mit expliziter Entscheidung (Mensch/Policy). Jeder Tool-Step erhält einen **Idempotenz-Key** über den Tool-Kontext (Exactly-Once durchreichbar an externe APIs). **Der Key ist aus der Step-Identität abgeleitet, nicht pro Versuch erzeugt** — sonst sieht die externe API bei jeder Wiederholung einen neuen Vorgang und die Zusage ist wertlos. Er ist stabil über Crash-Recovery, Reaper-Wiederaufnahme und Resume hinweg.
- **Kontext-Rekonstruktion deterministisch:** `MessageBag = f(Input, Steps[], persistierte Kompaktierungs-Artefakte)`. Kompaktierung wird beim Resume **nie neu berechnet** — Summaries/Trimmings sind persistierte Run-State-Artefakte; Resume ist ein reiner Lese-und-Weiter-Vorgang.
- **Cache-Affinität über einen thread-stabilen Schlüssel:** Die Runtime führt einen Affinitätsschlüssel am [Thread](../glossary/thread.md) — abgeleitet, opak, stabil über die Lebensdauer des Threads — und reicht ihn an jeden [Call](../glossary/call.md) durch; der [Adapter](../glossary/adapter.md) übersetzt ihn in den Mechanismus des [Providers](../glossary/provider.md) ([Cache-Affinität](../concepts/endpoint-affinity.md), [D-063](../decisions/D-063-affinitaetsschluessel-am-thread.md)).
- **Cancellation kooperativ mit Garantie:** Cancel-Flag am [Run](../glossary/run.md); Prüfung an jeder Step-Grenze + Abbruch laufender HTTP-Calls, wo möglich. Garantie: Wirkung **spätestens an der nächsten Step-Grenze**. Laufende nicht-idempotente Tools werden zu Ende geführt, nicht abgewürgt.
- **Retry-Ebenen getrennt:** Transiente LLM-Fehler → L1-Wrapper (mehrere *[Calls](../glossary/call.md)*, kein neuer *Step*). Tool-Fehler → `FAILED`-Tool-Step als Ergebnis zurück ans LLM (Selbstkorrektur); Tools mit Flag `critical` brechen stattdessen den Run ab. Default: Selbstkorrektur. Die L1-Kette ist beschränkt, jeder Versuch ist ein sichtbarer Call, und verbrauchte Tokens zählen gegen das Baum-Budget ([D-067](../decisions/D-067-retry-kette-beschraenkt.md)).
- **Zeit wird als aktive Arbeitszeit gemessen, und Warten hat eine Frist:** Der Run-Timeout zählt **nicht** die Wandzeit — Zeit in `SUSPENDED` zählt nicht mit, und der Heartbeat pausiert; ein suspendierter Run ist für den Reaper kein Kandidat (wartend ist nicht verwaist). Ereigniszählende Limits (`maxSteps`, Token, Kosten) sind davon unberührt. **Warten am Limiter zählt ebenfalls nicht.** Die Modell-Kappe ([D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)), die Fan-out-Kappe ([D-058](../decisions/D-058-delegationstiefe.md)), der Run-Lock bei `concurrency: queue` ([D-021](../decisions/D-021-skip-concurrency-default.md)) und die Serialisierung bei Schreibkonflikt ([D-056](../decisions/D-056-parallelitaet-als-default.md)) reihen ein, statt zu arbeiten. Die Grenze verläuft zwischen **Warten auf eine interne Ressource** (zählt nicht) und **Warten auf eine Antwort des [Providers](../glossary/provider.md)** (zählt). Anders als beim Suspend bleibt der Run `RUNNING` und **der Heartbeat läuft weiter** — ein einreihender Run hat einen lebenden Worker und ist für den Reaper kein Kandidat, weil er nicht verwaist aussieht. Auch das Einreihen hat eine Frist; reißt sie, gibt der Wartende mit einem `TransientError` auf und fällt in die beschränkte Retry-Kette ([D-066](../decisions/D-066-wartezeit-an-limitern.md), [D-067](../decisions/D-067-retry-kette-beschraenkt.md), Kap. 16 #52). Umgekehrt gilt: **jeder Übergang nach `SUSPENDED` mit eigener Wartequelle setzt einen Zeitpunkt, ab dem der Run als überfällig gilt** — die Ausnahme ist der propagierte Suspend, siehe unten. Normiert ist die Existenz der Frist, nicht ihre Länge und nicht die Reaktion darauf — Verfall, Eskalation oder bloße Meldung sind Host-Politik (Kap. 16 #50). Beide Hälften gelten nur zusammen: die Messbasis allein entfernt die einzige Kraft, die einen ewig wartenden Run je beendet hätte ([D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md)).
- **Suspend/Resume generisch in V1:** Ein Tool-Step kann statt eines Ergebnisses ein **Suspend-Signal** zurückgeben („brauche externen Input") mit typisiertem Payload-Schema. Run → `SUSPENDED(reason=awaiting_input)`; die Resume-API nimmt den Input entgegen, der wartende Tool-Step wird damit abgeschlossen, die Loop läuft weiter. **Vier Fälle, ein Mechanismus:** Tool-Approval, Rückfrage an den User, Crash-Recovery-Suspension und **Suspend eines Kind-Runs** ([D-061](../decisions/D-061-suspend-propagation.md)). Wer den Input liefert, ist Adapter-Sache. **Resume ist eine schreibende, berechtigungsgeprüfte und auditierte Aktion** — festgehalten wird, wer entschieden hat, wann und mit welchem Input. **Wer** freigeben darf, ist Host-Politik (Kap. 16 #54); dass die Prüfung stattfindet und protokolliert wird, ist es nicht. Die Runtime kennt nur „warte auf [Payload](../glossary/payload.md), der Schema X erfüllt". (Konsequenz: `run.suspended`-Event mit Input-Schema in Kap. 11; Anzeige in Kap. 12/13.)
- **Suspend propagiert entlang des Delegationsbaums:** Suspendiert ein Kind-Run, geht der wartende Tool-Step des Eltern-Runs ebenfalls nach `SUSPENDED` — Grund `awaiting_child_input`, Kette bis zur Wurzel. **Welcher Step das ist, steht am Kind:** `parentStepId` benennt ihn. Delegiert ein Eltern-Run in derselben Runde mehrfach, suspendiert **nur** dieser eine Step; die übrigen laufen weiter, bis sie selbst warten ([D-074](../decisions/D-074-delegationskante-am-step.md)). Nur der auslösende Run trägt den ursprünglichen Grund; `run.suspended` nennt den `runId` des tatsächlich wartenden Runs (→ Kap. 11), und die Resume-API adressiert diesen, nicht die Wurzel. **Für jeden Run der Kette gilt: im Suspend läuft keine Uhr** — die allgemeine Regel aus [D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md) wirkt auf jeder Ebene des Baums, nicht nur an der Wurzel. **Eine eigene Frist setzt ein propagierter Suspend aber nicht:** `awaiting_child_input` liest die Frist des über `waitingRunId` benannten Runs, statt eine zweite danebenzustellen — überfällig ist im Baum immer genau ein Run ([D-061](../decisions/D-061-suspend-propagation.md)).
- **Zwei Authoring-Modi:** programmatisch und deklarativ (Markdown + Frontmatter); deklarativ ist eine **Ladeschicht**, keine zweite Runtime.
- **Deklaratives Format:** Frontmatter (key, name, model *oder* tier, tools, ui, limits, thinking, memory, contextProcessors, optional trigger, optional maxDelegationDepth — Default `1` — und maxChildConcurrency, → [D-058](../decisions/D-058-delegationstiefe.md), optional routingPolicy, → [D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)) + Prosa = [Instructions](../glossary/instructions.md). **Datei ist Quelle, DB ist Laufzeitwahrheit:** idempotenter Sync-Befehl seedet Dateien in die Agent-Definition-Registry; geänderter Content-Hash erzeugt eine neue Instructions-Version (alte → RETIRED). Audit referenziert immer die DB-Version. Programmatische und deklarative Agents landen in derselben Registry.
- **Modell-Heterogenität läuft über Delegation, nie über freie Modellwahl des LLM:** Ein Orchestrator (großer Tier) delegiert an Sub-Agent-Tools, deren Definitionen kleine Tiers pinnen. Das LLM entscheidet *dass* und *an wen* delegiert wird — nie das rohe Modell. (Tier-Eskalation als Retry-Strategie = V2, opt-in.)
- **Sub-Agents als [Tool](../glossary/tool.md)** mit `parentRunId` → Logging-Baum, Kostenzuordnung, Beobachtbarkeit strukturell. Die Menge aus Wurzel-Run und allen daran hängenden Kind-Runs ist der **[Delegationsbaum](../glossary/delegation-tree.md)**.
- **Der Baum ist die Budget-Einheit, nicht der Run:** Limits eines Kind-Runs sind ein **Schnitt** mit dem verbleibenden Budget der Wurzel, nie additiv — ein Delegate kann sein Budget verkleinern, nie vergrößern. Mindestens Steps, Token und Kosten sind baumweit aggregierbar; ein Zeitbudget misst aktive Arbeitszeit, nicht Wandzeit. Wer das Baum-Budget reißt, endet mit `FAILED(code=limit_reached)`, und der Eltern-Run erhält das als `FAILED`-ToolResult ([D-057](../decisions/D-057-delegationsbaum-budget.md)).
- **Delegationstiefe: Default 1.** Ein Delegate delegiert nicht weiter, solange seine Definition es nicht ausdrücklich erlaubt. **Am Tiefenlimit wird das Delegations-Tool aus der aufgelösten Allowlist entfernt statt einen Fehler zu werfen** — ein fehlendes Tool erzeugt eine Zusammenfassung, ein Fehler erzeugt Retries ([D-058](../decisions/D-058-delegationstiefe.md)).
- **Fan-out ist eine eigene Kappe:** maximale Zahl gleichzeitig laufender direkter Kind-Runs, gekeyed pro Eltern-Run. Sie ist **unabhängig** von der Concurrency-Kappe pro Modell ([D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)) — ein Delegations-Tool-Call ist kein Modell-Call, er belegt einen Worker und einen Run-Lock. **Ohne Deklaration gibt es keine Fan-out-Kappe** — anders als bei der Tiefe und bei `maxConcurrent`, die beide auf `1` zurückfallen. Das ist Absicht: Unbeschränkte Tiefe wächst in der Art, unbeschränkter Fan-out nur im Grad, und der ist bereits durch die Zahl der `tool_calls` einer Runde und durch das Baum-Budget gedeckelt. Ein Rückfall auf `1` würde [D-056](../decisions/D-056-parallelitaet-als-default.md) für Delegation aufheben. Wer Worker-Erschöpfung fürchtet, setzt die Kappe — die Frage steht in Kap. 16 #45, die Worker-Kapazität in #5.
- **Watchdog/Reaper — verwaiste Runs werden aktiv gefunden:** Der ausführende Worker schreibt periodisch (an jeder Step-Grenze + Intervall während langer Calls) `heartbeatAt` + `workerId` an den Run. Ein **Reaper-Prozess** (host-gescheduled, wie alles) scannt periodisch nach `RUNNING`-Runs mit überfälligem Heartbeat, emittiert `run.orphan_detected`, nimmt einen **Lock pro Run** (Schutz gegen Doppel-Recovery und gegen noch lebende Worker) und stößt die normale Recovery an: LLM-Step → Re-Enqueue in die Worker-Queue; nicht-idempotenter Tool-Step → `SUSPENDED(uncertain_tool_state)`. Der Reaper führt **nie selbst aus** — er diagnostiziert und delegiert. Ohne dieses Stück ist Resumability ein Feature, das nie ausgelöst wird.
- L3 emittiert `run.*` / `step.*`-Events (→ Kap. 3).

**V2:** Tier-Eskalation als Retry-Strategie (opt-in). — **Durchsetzung der Suspend-Frist** (automatischer Verfall oder Eskalation überfälliger wartender Runs): Die Frist wird in V1 **gesetzt und angezeigt**, aber nicht durchgesetzt; die Admin-Warteschlange macht überfällige Runs sichtbar ([D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md)). Ein abgeleitetes System darf sich darauf verlassen, dass die Runtime keinen wartenden Run von selbst beendet.


**dynamische Auflösung, Agent-Teams, Parallelität**

- **Auflösung pro Turn statt statisch pro Definition:** [Skills](../glossary/skill.md) und Tool-Sichtbarkeit werden situativ aufgelöst; die [Agent-Definition](../glossary/agent-definition.md) beschreibt den *Rahmen* (Identität, Guardrails, Limits, erlaubte Tiers), nicht mehr den Anwendungsfall ([D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md)). **Statisch bleiben Identität, Guardrails und Limits** — dynamisch ist nur, was der [Agent](../glossary/agent.md) *weiß* und *tun kann*.
- **[Agent-Teams](../glossary/agent-team.md):** Sub-Agent-Profile (`agents/<slug>.md`, → Kap. 8) sind benannte Delegationsziele mit Rolle, Beschreibung und optionalem Tier — für den Orchestrator wählbar, für Menschen adressierbar. Technisch unverändert Delegation über Tools mit `parentRunId`.
- **Es gibt keine Kontrollübergabe.** Rollenwechsel ohne Kontextverlust ist ein [Modus](../glossary/mode.md)-Wechsel im selben Run; Beauftragung mit isoliertem Kontext ist Delegation über einen Kind-Run. Ein drittes Konstrukt — ein Run, der seine Verantwortung an einen anderen überträgt und selbst terminal wird — existiert nicht und wird nicht eingeführt ([D-059](../decisions/D-059-handoff-ist-modus-wechsel.md)). *Modus wechselt die Rolle, Delegation wechselt den Kontext, und nichts wechselt den Besitzer.*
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
- **Suspend propagiert, statt Delegates das Suspendieren zu verbieten:** Der einfachere Weg wäre gewesen, approval-pflichtige Tools aus Delegate-Allowlists zu verbannen — das nimmt der Delegation aber genau die Fälle, für die sie existiert. Die Propagation ist der vierte Fall desselben Mechanismus, keine neue Maschinerie.
- **Baum statt Run als Summationseinheit:** Pro-Run-Limits sind mit Delegation keine Grenze mehr, sondern eine Multiplikationsbasis. Der Plan sagte bisher, *was* begrenzt wird, aber nicht, *worüber summiert wird* — derselbe Defekt wie bei der Messbasis von Timeout und Fehlerzählern.
- **Tool-Entzug statt Fehler am Tiefenlimit:** Ein Fehler ist für das Modell eine Einladung zum Wiederholen. Die dynamische Auflösung pro Turn ([D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md)) kann das Tool schlicht nicht anbieten — ohne Sonderpfad in der Loop.
- **„Handoff" ist ein Bedarf, kein Mechanismus:** Im Feld steht der Begriff für Kontrollübergabe zwischen Agenten. Der Bedarf wird von Modus-Wechsel und Delegation vollständig gedeckt; ein drittes Konstrukt hätte einen Kostenbaum ohne eindeutigen Verantwortlichen erzeugt.
- **Messbasis und Frist sind eine Entscheidung, nicht zwei:** Den Timeout auf aktive Arbeitszeit umzustellen behebt ein Symptom und erzeugt ein schlimmeres Problem — wartende Runs ohne jede Frist. Beide Hälften einzeln anzuwenden verschlechtert das Verhalten; deshalb ein ADR statt zwei ([D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md)).
- **Vertagung gehört in den Blueprint:** Dass die Suspend-Frist in V1 nicht durchgesetzt wird, stand nur im Guide („Was du bewusst NICHT baust"). Ein abgeleitetes System kann eine didaktische Notiz nicht referenzieren — die Zusage, dass die Runtime keinen wartenden Run von selbst beendet, ist normativ oder wertlos.
- **Die Frist wird gelesen, nicht kopiert:** Ein mitwartender Eltern-Run mit eigener Deadline könnte überfällig werden, während sein Kind im Rahmen liegt. Der Verweis über `waitingRunId` hält die Frist an genau einer Stelle — dieselbe Linie wie beim Baum-Budget: abgeleitet statt zweitgeführt.
- **Warten am Limiter ist die zweite Hälfte von D-065:** Die Zeitbasis war nur gegenüber `SUSPENDED` definiert. Vier weitere Warteschlangen zählten per Auslassung als Arbeit — mit einer Rückkopplung, die `SUSPENDED` nicht hat: Last erzeugt Queue, Queue verbraucht Timeout, Timeout erzeugt Wiederholung, Wiederholung erzeugt Last. Kein neuer Status, weil in diesem Zustand niemand von außen etwas tun kann.
- **Die Retry-Schranke stand nur im Guide:** Check 3.5 forderte sie, kein normativer Knoten sagte sie zu. Dasselbe Muster wie bei der Vertagung der Suspend-Frist — und diesmal mit Folgen, weil D-066 den Timeout als letzten Backstop entfernt.

- **Dynamisch ist das Wissen, statisch bleibt die Identität:** Ein Agent, dessen Guardrails situativ nachgeladen würden, wäre nicht mehr sicher beschreibbar. Die Grenze verläuft exakt zwischen dem, was er darf (statisch), und dem, was er gerade weiß (dynamisch).

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [chat-modes](../concepts/chat-modes.md) · [cooperative-cancellation](../concepts/cooperative-cancellation.md) · [declarative-agent-seeding](../concepts/declarative-agent-seeding.md) · [endpoint-affinity](../concepts/endpoint-affinity.md) · [reaper-pattern](../concepts/reaper-pattern.md) · [step-state-machine](../concepts/step-state-machine.md) · [sub-agent-delegation](../concepts/sub-agent-delegation.md) · [suspend-resume](../concepts/suspend-resume.md) · [write-before-execute](../concepts/write-before-execute.md)

**Entscheidungen (Warum so?):** [D-005](../decisions/D-005-suspended-statt-auto-retry.md) · [D-006](../decisions/D-006-kompaktierung-artefakte-persistieren.md) · [D-007](../decisions/D-007-limits-als-failed.md) · [D-008](../decisions/D-008-cancellation-kooperativ.md) · [D-009](../decisions/D-009-write-before-execute.md) · [D-010](../decisions/D-010-suspend-in-v1.md) · [D-011](../decisions/D-011-datei-db-seeding.md) · [D-012](../decisions/D-012-keine-freie-modellwahl.md) · [D-013](../decisions/D-013-reaper-diagnostiziert.md) · [D-014](../decisions/D-014-loop-ownership.md) · [D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md) · [D-035](../decisions/D-035-parallelitaet-per-flag.md) · [D-043](../decisions/D-043-modus-als-prompt-sektion.md) · [D-055](../decisions/D-055-concurrency-kappe-pro-modell.md) · [D-056](../decisions/D-056-parallelitaet-als-default.md) · [D-057](../decisions/D-057-delegationsbaum-budget.md) · [D-058](../decisions/D-058-delegationstiefe.md) · [D-059](../decisions/D-059-handoff-ist-modus-wechsel.md) · [D-061](../decisions/D-061-suspend-propagation.md) · [D-063](../decisions/D-063-affinitaetsschluessel-am-thread.md) · [D-065](../decisions/D-065-zeitbasis-und-suspend-frist.md) · [D-066](../decisions/D-066-wartezeit-an-limitern.md) · [D-067](../decisions/D-067-retry-kette-beschraenkt.md) · [D-074](../decisions/D-074-delegationskante-am-step.md)

**Begriffe:** [agent-team](../glossary/agent-team.md) · [delegation-tree](../glossary/delegation-tree.md) · [mode](../glossary/mode.md) · [run-state](../glossary/run-state.md) · [step](../glossary/step.md)

**Im Guide:** [schritt-07](../guide/schritt-07-tools-und-loop.md) · [schritt-08](../guide/schritt-08-robustheit.md) · [schritt-09](../guide/schritt-09-mensch-in-der-schleife.md)
