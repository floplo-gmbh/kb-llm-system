# Konzepte — Wie funktioniert X?

* [Action-Parität — eine Operation, viele Channels](action-parity.md) - Eine Anwendungsoperation, viele Channels — das Agent-Tool ist Projektion, nicht Zweitimplementierung.
* [Agent-Resources & Scope-Kaskade](agent-resource-scoping.md) - Ein Datentyp für Instructions, Skills, Memory und Profile, aufgelöst über drei Vererbungsebenen.
* [Attachment-Pipeline](attachment-pipeline.md) - Dateien als First-Class-Konzept: Repräsentationen, capability-geroutete Einspeisung, Preprocessing als eigene Runs.
* [Audit-Kette als Werkzeug der Entwickler-KI](audit-as-tooling.md) - Warum die Audit-Kette zwei Konsumenten hat — Mensch und Entwickler-KI — und was die zweite braucht, um Prompts gegen echtes Verhalten zu optimieren.
* [Die Audit-Kette](audit-chain.md) - Die Kette Run → Step → Call/ToolExecution, die jeden LLM-Vorgang lückenlos und replay-fähig aufzeichnet.
* [Modi — exklusive Funktionsabschnitte in einem Chat](chat-modes.md) - Ein Chat, viele Funktionen — der Modus ist die gröbere Körnung der dynamischen Auflösung, exklusiv statt additiv.
* [Kontext-Kompaktierung](context-compaction.md) - Prozessor-Pipeline aus Limiter, Trimmer und Compactor — mit Schutzzonen und persistierten Artefakten.
* [Kooperative Cancellation](cooperative-cancellation.md) - Cancel als DB-Flag mit garantierter Wirkung an der nächsten Step-Grenze statt als Prozess-Kill.
* [Deklarative Agents & Seeding](declarative-agent-seeding.md) - Agents als Markdown-Datei mit idempotentem Seeding: Datei ist Quelle, DB ist Laufzeitwahrheit.
* [Cache-Affinität über einen thread-stabilen Schlüssel](endpoint-affinity.md) - Ein thread-stabiler, opaker Affinitätsschlüssel verhindert Endpoint-Hopping — die Runtime führt ihn, der Adapter übersetzt ihn in den Mechanismus des Providers.
* [Event-Bus & Routing-Policy](event-routing-policy.md) - Dezentral emittierte Events, zentral gesammelt; eine deklarative Policy entscheidet über Sichtbarkeit und Persistenz.
* [Verbesserungsschleife](improvement-loop.md) - Wie aus einzelnen Fehlschlägen belegte Muster und daraus bessere Resource-Versionen werden — der Rückkanal des Systems.
* [JSON-Schema-Strategiekette](json-schema-strategiekette.md) - Nativ, Tool-Trick oder Prompt-Retry — mit lokaler Validierung als unverhandelbarer Konstante.
* [OKF-Konformität dieses Bundles](okf-conformance.md) - Wie das Bundle das Open Knowledge Format v0.2 erfüllt — und wo es es bewusst erweitert.
* [Outbound-Interop — MCP-Server sein und A2A](outbound-interop.md) - MCP-Server sein und A2A-Peer werden: zwei weitere Projektionen derselben Operationsmenge.
* [Das dreistufige Parametermodell](parameter-modell.md) - Dreistufiges Modell aus normalisiertem Kern, Capability-Flags und Provider-Passthrough.
* [Progressive Offenlegung — Skills](progressive-disclosure.md) - Skill-Katalog dauerhaft im Prompt, Skill-Körper auf Abruf: Kontext-Expansion als Gegenstück zur Kompaktierung.
* [Progressive Materialisierung](progressive-materialization.md) - Undurchsichtige Inputs zuerst billig beschreiben, die teure Materialisierung wählt der Agent situativ und cachebar.
* [Prompt-Assembly-Pipeline](prompt-assembly-pipeline.md) - Wie aus versionierten Instructions und dynamischen Sektionen der tatsächlich gesendete System-Prompt entsteht.
* [Die Provider-SPI](provider-spi.md) - Die sechs Pflichten, die ein Provider-Adapter erfüllen muss — und nichts darüber hinaus.
* [Watchdog/Reaper](reaper-pattern.md) - Heartbeat und Scan finden verwaiste Runs aktiv; der Reaper diagnostiziert und delegiert, führt aber nie selbst aus.
* [Step-Zustandsmaschine](step-state-machine.md) - Zustände und typabhängige Crash-Recovery der Agent-Loop; Resume ist ein Zustands-, kein Logging-Feature.
* [Sub-Agent-Delegation](sub-agent-delegation.md) - Modell-Heterogenität über Tiers und Sub-Agent-Tools statt über freie Modellwahl des LLM.
* [Suspend/Resume](suspend-resume.md) - State persistieren, Prozess beenden, später rehydrieren: ein Mechanismus für Approval, Rückfrage und Crash.
* [Tool-Katalog-Skalierung](tool-catalog-scaling.md) - Schnitt, Sichtbarkeit und Katalog-Stufen halten die Tool-Menge klein genug für gute Modellauswahl.
* [Tool-Interception](tool-interception.md) - Generative UI über abgefangene Stub-Tools — Mechanismus generisch, Semantik im Chat-Adapter.
* [UI-Kontext-Awareness](ui-context-awareness.md) - Der Agent liest den Bildschirmzustand und navigiert darin — abgerufen statt injiziert.
* [Untrusted-Content-Envelope](untrusted-content-envelope.md) - Ergebnisse fremder Datenquellen werden als Daten verpackt, flag-gesteuert entlang der Quelle statt des Transportwegs.
* [Working-Memory-Muster](working-memory-pattern.md) - Fachlicher Agent-Zustand am Thread: Lesen wird injiziert, Schreiben läuft auditiert über ein Tool.
* [Write-before-execute](write-before-execute.md) - Vorsatz persistieren, dann ausführen, dann Ergebnis persistieren — die Grundlage jeder Crash-Recovery.
