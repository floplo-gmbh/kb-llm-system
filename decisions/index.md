# Entscheidungen — Warum X statt Y?

* [auditContext als Pflichtparameter — Audit im Vertrag statt daneben](D-001-audit-im-vertrag.md) - auditContext als Pflichtparameter — Audit im Vertrag statt daneben
* [Payloads byte-exakt im Wire-Format persistieren](D-002-payloads-byte-exakt.md) - Payloads byte-exakt im Wire-Format persistieren
* [Thinking als normalisierter Parameter trotz Lossy-Mapping](D-003-thinking-normalisiert.md) - Thinking als normalisierter Parameter trotz Lossy-Mapping
* [JSON-Schema als Strategie-Kette mit immer-lokaler Validierung](D-004-schema-strategiekette.md) - JSON-Schema als Strategie-Kette mit immer-lokaler Validierung
* [SUSPENDED statt Auto-Retry bei unsicherem Tool-Zustand](D-005-suspended-statt-auto-retry.md) - SUSPENDED statt Auto-Retry bei unsicherem Tool-Zustand
* [Kompaktierungs-Artefakte persistieren statt beim Resume neu berechnen](D-006-kompaktierung-artefakte-persistieren.md) - Kompaktierungs-Artefakte persistieren statt beim Resume neu berechnen
* [Limit-Überschreitung ist FAILED(code=limit_reached), kein eigener Status](D-007-limits-als-failed.md) - Limit-Überschreitung ist FAILED(code=limit_reached), kein eigener Status
* [Kooperative Cancellation mit Step-Grenzen-Garantie](D-008-cancellation-kooperativ.md) - Kooperative Cancellation mit Step-Grenzen-Garantie
* [Write-before-execute statt Transaktion um die Ausführung](D-009-write-before-execute.md) - Write-before-execute statt Transaktion um die Ausführung
* [Generisches Suspend/Resume in V1 statt V2](D-010-suspend-in-v1.md) - Generisches Suspend/Resume in V1 statt V2
* [Deklarative Agents: Datei ist Quelle, DB ist Laufzeitwahrheit](D-011-datei-db-seeding.md) - Deklarative Agents: Datei ist Quelle, DB ist Laufzeitwahrheit
* [Modell-Heterogenität über Delegation — nie freie Modellwahl des LLM](D-012-keine-freie-modellwahl.md) - Modell-Heterogenität über Delegation — nie freie Modellwahl des LLM
* [Der Reaper diagnostiziert und delegiert — er führt nie selbst aus](D-013-reaper-diagnostiziert.md) - Der Reaper diagnostiziert und delegiert — er führt nie selbst aus
* [Die Agent-Loop gehört der Runtime — Fremd-SDKs nur unterhalb der L1-Naht](D-014-loop-ownership.md) - Die Agent-Loop gehört der Runtime — Fremd-SDKs nur unterhalb der L1-Naht
* [Deltas nicht persistieren — Reconnect über den Mindestvertrag](D-015-deltas-nicht-persistieren.md) - Deltas nicht persistieren — Reconnect über den Mindestvertrag
* [returnsUntrustedContent ist eine Tool-Eigenschaft, keine MCP-Eigenschaft](D-016-returns-untrusted-content.md) - returnsUntrustedContent ist eine Tool-Eigenschaft, keine MCP-Eigenschaft
* [Tool-Approval ist ein Runtime-Feature, kein Tool-Feature](D-017-approval-in-runtime.md) - Tool-Approval ist ein Runtime-Feature, kein Tool-Feature
* [Working Memory: Lesen injiziert, Schreiben explizit per Tool](D-018-injektion-beim-lesen.md) - Working Memory: Lesen injiziert, Schreiben explizit per Tool
* [Regenerate in V1, Edit (Branching) in V2 — Revision-Feld ab Tag 1](D-019-edit-als-v2.md) - Regenerate in V1, Edit (Branching) in V2 — Revision-Feld ab Tag 1
* [Scheduling gehört dem Host — kein interner Scheduler](D-020-kein-interner-scheduler.md) - Scheduling gehört dem Host — kein interner Scheduler
* [Concurrency-Default skip — mit run.skipped-Event](D-021-skip-concurrency-default.md) - Concurrency-Default skip — mit run.skipped-Event
* [Single-Invocation-Runs ohne Step-Maschinerie](D-022-single-invocation-runs.md) - Single-Invocation-Runs ohne Step-Maschinerie
* [Payload-Blob-Entity als Empfehlung, nicht als Vorgabe](D-023-payload-blob-empfehlung.md) - Payload-Blob-Entity als Empfehlung, nicht als Vorgabe
* [Modul-Prefixe — und die gesamte Ausführungskette im Llm-Modul](D-024-kette-im-llm-modul.md) - Modul-Prefixe — und die gesamte Ausführungskette im Llm-Modul
* [Events sind der einzige sanktionierte Querschnitt — Envelope im Shared Kernel](D-025-events-als-querschnitt.md) - Events sind der einzige sanktionierte Querschnitt — Envelope im Shared Kernel
* [Prompt Assembly ohne Template-Engine — SectionBuilder statt Platzhalter-Sprache](D-027-keine-template-engine.md) - Prompt Assembly ohne Template-Engine — SectionBuilder statt Platzhalter-Sprache
* [Action-Parität — der Agent kann, was der Mensch kann](D-028-action-paritaet.md) - Action-Parität — der Agent kann, was der Mensch kann
* [Exposure Flags — Sichtbarkeit per Flag statt getrennter Implementierung](D-029-expositions-flags.md) - Exposure Flags — Sichtbarkeit per Flag statt getrennter Implementierung
* [Audit mit Caller-Dimension — wer hat gehandelt, Mensch oder Agent?](D-030-audit-aufrufer-dimension.md) - Audit mit Caller-Dimension — wer hat gehandelt, Mensch oder Agent?
* [Skills mit progressiver Offenlegung statt großem System-Prompt](D-031-progressive-offenlegung.md) - Skills mit progressiver Offenlegung statt großem System-Prompt
* [Ein Chat statt vieler Bots — dynamische Auflösung pro Turn](D-032-ein-chat-dynamische-aufloesung.md) - Ein Chat statt vieler Bots — dynamische Auflösung pro Turn
* [Agent-Resources als ein Datentyp mit Scope-Kaskade](D-033-resource-scope-kaskade.md) - Agent-Resources als ein Datentyp mit Scope-Kaskade
* [Approval als Prädikat statt Boolean — und fail closed](D-034-approval-praedikat.md) - Approval als Prädikat statt Boolean — und fail closed
* [Parallele Tool-Calls per Flag statt pauschaler Vertagung](D-035-parallelitaet-per-flag.md) - Parallele Tool-Calls per Flag statt pauschaler Vertagung
* [Output-Schema auf Tool-Ebene mit Fehlerstrategie](D-036-output-schema-tool-ebene.md) - Output-Schema auf Tool-Ebene mit Fehlerstrategie
* [Modellwahl durch den Nutzer erlaubt — durch das LLM weiterhin nicht](D-037-nutzer-modellwahl.md) - Modellwahl durch den Nutzer erlaubt — durch das LLM weiterhin nicht
* [Eval-Gate in CI — Evals sind kein Nicht-Ziel mehr](D-038-eval-gate-in-ci.md) - Eval-Gate in CI — Evals sind kein Nicht-Ziel mehr
* [Das System ist MCP-Server und A2A-Peer, nicht nur Client](D-039-mcp-server-und-a2a.md) - Das System ist MCP-Server und A2A-Peer, nicht nur Client
* [Learnings-Erfassung als Skill statt automatischer Extraktion](D-040-learnings-als-skill.md) - Learnings-Erfassung als Skill statt automatischer Extraktion
* [Run-Inspector mit drei Sichtbarkeitsstufen — Rollenzuordnung beim Host](D-041-inspector-sichtbarkeitsstufen.md) - Run-Inspector mit drei Sichtbarkeitsstufen — Rollenzuordnung beim Host
* [OKF v0.2 als Zielformat — typisierte Relationen als deklarierte Erweiterung](D-042-okf-v02-zielformat.md) - OKF v0.2 als Zielformat — typisierte Relationen als deklarierte Erweiterung
* [Modus als exklusive, zustandslose Prompt-Sektion](D-043-modus-als-prompt-sektion.md) - Modus als exklusive, zustandslose Prompt-Sektion
* [Cache-Grenze im System-Prompt — stabil vor volatil](D-044-cache-grenze.md) - Cache-Grenze im System-Prompt — stabil vor volatil
* [User Specifications als eigene Sektion — Instructions sind nicht überschreibbar](D-045-user-specifications.md) - User Specifications als eigene Sektion — Instructions sind nicht überschreibbar
* [Der Agent entscheidet die Verarbeitung, die Pipeline die Einspeisung](D-046-agent-entscheidet-verarbeitung.md) - Der Agent entscheidet die Verarbeitung, die Pipeline die Einspeisung
* [Audit-Leseschnittstelle ist agent-konsumierbar — Actions statt Extraprogramm](D-047-audit-leseschnittstelle-agent.md) - Audit-Leseschnittstelle ist agent-konsumierbar — Actions statt Extraprogramm
* [Abgeleitete Kennzahlen als Default, Rohpayload als eigene Operation](D-048-abgeleitete-kennzahlen-default.md) - Abgeleitete Kennzahlen als Default, Rohpayload als eigene Operation
* [Cache-Klassen im Call statt Token-Summen](D-049-cache-klassen-im-call.md) - Cache-Klassen im Call statt Token-Summen
* [Berechnete und gemeldete Kosten getrennt führen — die Abweichung ist die Kennzahl](D-050-kostenabgleich-provider.md) - Berechnete und gemeldete Kosten getrennt führen — die Abweichung ist die Kennzahl
* [Skill-Format ist der offene Standard; eigene Felder ausschliesslich unter metadata](D-051-skill-format-offener-standard.md) - Skill-Format ist der offene Standard; eigene Felder ausschliesslich unter metadata
* [allowed-tools eines Skills verengt, erweitert nie — und erzwingt nichts](D-052-allowed-tools-verengt-nur.md) - allowed-tools eines Skills verengt, erweitert nie — und erzwingt nichts
* [Rückmeldung ist eine Action auf Resource plus Version](D-053-feedback-als-action.md) - Rückmeldung ist eine Action auf Resource plus Version
* [Meldungen werden aufgelöst, nicht gelöscht](D-054-aufloesung-statt-loeschung.md) - Meldungen werden aufgelöst, nicht gelöscht
* [Concurrency-Kappe pro Modell statt globaler Konstante](D-055-concurrency-kappe-pro-modell.md) - Concurrency-Kappe pro Modell statt globaler Konstante
* [Parallelität ist der Default; serialisiert wird über den Geltungsbereich](D-056-parallelitaet-als-default.md) - Parallelität ist der Default; serialisiert wird über den Geltungsbereich
* [Der Delegationsbaum ist die Budget- und Limit-Einheit](D-057-delegationsbaum-budget.md) - Der Delegationsbaum ist die Budget- und Limit-Einheit
* [Delegationstiefe — Default 1, und am Limit wird das Tool entzogen](D-058-delegationstiefe.md) - Delegationstiefe — Default 1, und am Limit wird das Tool entzogen
* [Handoff ist ein Modus-Wechsel — Delegation gibt die Kontrolle nie ab](D-059-handoff-ist-modus-wechsel.md) - Handoff ist ein Modus-Wechsel — Delegation gibt die Kontrolle nie ab
* [Delegations-Tools tragen returnsUntrustedContent per Default](D-060-delegation-erbt-untrusted.md) - Delegations-Tools tragen returnsUntrustedContent per Default
* [Suspend propagiert entlang des Delegationsbaums](D-061-suspend-propagation.md) - Suspend propagiert entlang des Delegationsbaums
* [Beobachteter Endpoint am Call — angefordert ist nicht bedient](D-062-served-endpoint-am-call.md) - Beobachteter Endpoint am Call — angefordert ist nicht bedient
* [Cache-Affinität — thread-stabiler Schlüssel, vom Adapter übersetzt](D-063-affinitaetsschluessel-am-thread.md) - Cache-Affinität — thread-stabiler Schlüssel, vom Adapter übersetzt
* [Routing-Policy pro Einsatzzweck — minimaler Vertrag, Rest Passthrough](D-064-routing-policy-pro-einsatzzweck.md) - Routing-Policy pro Einsatzzweck — minimaler Vertrag, Rest Passthrough
* [Timeout misst aktive Arbeitszeit, und ein wartender Run hat eine Frist](D-065-zeitbasis-und-suspend-frist.md) - Timeout misst aktive Arbeitszeit, und ein wartender Run hat eine Frist
* [Wartezeit an einem Limiter ist keine Arbeitszeit — und Einreihen hat eine Frist](D-066-wartezeit-an-limitern.md) - Wartezeit an einem Limiter ist keine Arbeitszeit — und Einreihen hat eine Frist
* [Die Retry-Kette ist beschränkt, sichtbar und baumweit verrechnet](D-067-retry-kette-beschraenkt.md) - Die Retry-Kette ist beschränkt, sichtbar und baumweit verrechnet
* [Das Kontextbudget rechnet gegen den konservativsten zulässigen Endpoint](D-068-kontextbudget-konservativer-endpoint.md) - Das Kontextbudget rechnet gegen den konservativsten zulässigen Endpoint
* [Ein verletztes resultSchema beendet den Run, nachdem die Kette erschöpft ist](D-069-resultschema-verletzung.md) - Ein verletztes resultSchema beendet den Run, nachdem die Kette erschöpft ist
* [Aufgabenfortschritt ist eine Erhaltungspflicht, keine Schutzzone](D-070-erhaltungspflicht-kompaktierung.md) - Aufgabenfortschritt ist eine Erhaltungspflicht, keine Schutzzone
* [Telemetrie folgt dem Standardvokabular; Eigenes steht im eigenen Namensraum](D-071-telemetrie-standardvokabular.md) - Telemetrie folgt dem Standardvokabular; Eigenes steht im eigenen Namensraum
* [Telemetrie trägt Referenzen auf Payloads, nie die Payloads selbst](D-072-telemetrie-ohne-inhalte.md) - Telemetrie trägt Referenzen auf Payloads, nie die Payloads selbst
* [Das Frontmatter-Vokabular ist abgeschlossen und vollständig dokumentiert](D-073-frontmatter-vokabular-abgeschlossen.md) - Das Frontmatter-Vokabular ist abgeschlossen und vollständig dokumentiert
* [Die Delegationskante hängt am Step, nicht am Run](D-074-delegationskante-am-step.md) - Die Delegationskante hängt am Step, nicht am Run

> **D-026 ist nicht vergeben.** ADR-Nummern sind eindeutige Kennungen, keine lückenlose Folge — eine fehlende Nummer bedeutet nicht, dass ein Knoten entfernt wurde. Kein Knoten des Bundles verweist auf D-026.
