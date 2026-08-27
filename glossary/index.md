# Glossar — Was bedeutet X?

* [Action](action.md) - Eine Operation der Host-Anwendung mit Namen, Eingabe-Schema und einer Implementierung — definiert einmal, konsumiert von mehreren Channels: UI, Agent (als Tool), HTTP, MCP, CLI.
* [Adapter](adapter.md) - Ein Konsument der Agent-Runtime: Chat, Background/Cron, Orchestrator, CLI.
* [Agent-Definition](agent-definition.md) - Die Konfiguration eines Agents: Instructions-Referenz, ModelRef oder Tier, Tool-/UI-Allowlists, Limits, Context Processors, Concurrency, optional resultSchema; ab v2.2 defaultModeKey und modeSwitch; ab v2.7 die Delegations-Parameter maxDelegationDepth und maxChildConcurrency; ab v2.8 die Routing-Policy routingPolicy.
* [Agent-Resource](agent-resource.md) - Der gemeinsame Datentyp aller anpassbaren Agent-Bestandteile: { path, scope, owner?, content }.
* [Agent-Team](agent-team.md) - Eine Menge benannter Sub-Agent-Profile (Agent-Definitionen mit Rolle, Beschreibung und optionalem Tier), die ein Orchestrator gezielt beauftragen kann und die für Menschen adressierbar sind…
* [Agent](agent.md) - Ausführungsform, bei der das LLM den Kontrollfluss entscheidet: Tool-Wahl und Iteration bis zu einer Stop-Bedingung.
* [Attachment](attachment.md) - Eine Datei als Input oder Output eines Runs (Bild, PDF, Audio, Text …) — First-Class-Konzept, symmetrisch für beide Richtungen: Upload im Chat, E-Mail-Anhang beim Background-Agent, vom Agent…
* [Call](call.md) - Ein Provider-HTTP-Roundtrip.
* [Caller](caller.md) - Der Channel, über den eine Operation tatsächlich ausgelöst wurde — als Pflichtfeld am Ausführungssatz: frontend, tool, http, cli, mcp, a2a, system.
* [Channel](channel.md) - Der Weg, über den eine Action ausgelöst wird — frontend, tool, http, cli, mcp, a2a, system.
* [Context Processor](context-processor.md) - Ein Glied der Pipeline, die vor jedem LLM-Call den Message-Kontext transformiert: process(messages, budget, runContext) → messages.
* [Conversation History](conversation-history.md) - Die persistierten Chat-Nachrichten eines Chats — ein Konzept des Chat-Adapters, nicht der Runtime.
* [Delegation Tree](delegation-tree.md) - Die transitive Hülle eines Wurzel-Runs und aller über parentRunId daran hängenden Kind-Runs — die Einheit, über die Budgets, Kosten und Limits summiert werden.
* [Endpoint](endpoint.md) - Die konkrete, vom Provider bediente Ausführungsstelle eines Modells — bei Aggregatoren der Upstream-Anbieter samt Variante und Region, bei Direktanbindung meist implizit.
* [Event-Sink](event-sink.md) - Ein Konsument des Event-Busses (Logging, Frontend-Stream, Monitoring).
* [Exposure Flag](exposure-flag.md) - Ein Flag am Tool-/Action-Deskriptor, das steuert, an welchen Channels eine Operation angeboten wird — nicht, wer sie aufrufen darf.
* [Instructions](instructions.md) - Der statische, versionierte Prompt-Kern einer Agent-Definition (Status ACTIVE/RETIRED).
* [Invocation](invocation.md) - Ein einzelner Aufruf der LLM-Completion-Funktion — rein technisch, zustandslos.
* [Mode](mode.md) - Die aktuell aktive Funktion eines Chats als eigene Prompt-Sektion — genau einer ist aktiv, der nächste ersetzt ihn.
* [ModelRef](model-ref.md) - Wertobjekt (providerKey, modelId) — macht „Modellwahl' zu einer präzisen Angabe statt eines Strings irgendwo.
* [ModelTier](model-tier.md) - Semantischer Modell-Alias (fast, standard, reasoning), vom Modellkatalog zur Laufzeit in einen konkreten ModelRef aufgelöst — pro Umgebung/Mandant konfigurierbar.
* [Payload](payload.md) - Der Request-/Response-Körper im Wire-Format, unverändert und byte-exakt persistiert (D-002).
* [Pricing](pricing.md) - Zeitlich versionierte Preiszeile pro Modell (Input-/Output-Preis pro Million Tokens, validFrom).
* [Provider](provider.md) - Anbieter eines LLM-Endpunkts (Anthropic, Mistral, OpenRouter, …).
* [Quantization](quantization.md) - Präzision der Modellgewichte an einem Endpoint — eine eigene Achse, die nicht verlässlich im Endpoint-Slug steckt und sich ohne Slug-Änderung ändern kann.
* [Resource Feedback](resource-feedback.md) - Eine belegte Meldung, dass eine Agent-Resource in einer bestimmten Version im Betrieb nicht getragen hat.
* [Run-Inspector](run-inspector.md) - Die Ansicht der Audit-Kette am Ort der Antwort — aufrufbar direkt an einer Chat-Nachricht statt in einer separaten Betreiber-Oberfläche.
* [Run State](run-state.md) - Der technische Ausführungszustand eines Runs: seine Steps, Artefakte und Statusmaschine.
* [Run](run.md) - Ein logischer Vorgang mit Topic (warum existiert er), Subject (womit hängt er fachlich zusammen), Status und Token-/Kostensummen.
* [Semantic Recall](semantic-recall.md) - Das Wiederfinden relevanter älterer Informationen per Embedding-Suche — im Kern RAG über die eigene Historie.
* [Skill](skill.md) - Eine abrufbare Wissenseinheit für den Agenten: ein Verzeichnis mit einer SKILL.md (Frontmatter name/description plus Anleitungs-Körper) und optionalem Beiwerk.
* [Step](step.md) - Die atomare Einheit der Agent-Loop und zugleich die Resume-Grenze: Ein Step ist entweder ein *LLM-Step* (eine Invocation samt Ergebnis) oder ein *Tool-Step* (eine Tool-Ausführung samt Ergebn…
* [Subject](subject.md) - Polymorphe Verknüpfung an einem Run: *womit* hängt er fachlich zusammen (subjectType + subjectId, z.
* [System-Prompt](system-prompt.md) - Das komponierte Endergebnis der Prompt-Assembly-Pipeline: Instructions + dynamische Sektionen (Tool-/UI-Doku, Memory-Auszug, Laufzeitkontext) + optionale Overrides.
* [Telemetrie](telemetrie.md) - Die verdichtete, exportierbare Projektion der Audit-Kette in ein herstellerneutrales Vokabular.
* [Thread](thread.md) - Der langlebige, adapterübergreifende Kontext, in dem Runs stattfinden: im Chat-Adapter der Chat, bei Background-Agents die Agent-Instanz über Zeit.
* [Tool](tool.md) - Eine vom LLM aufrufbare Fähigkeit — intern (native Klasse/Funktion des Hosts) oder extern (MCP via Gateway).
* [Topic](topic.md) - Pflicht-Klassifikator an jedem Run: *warum* existiert er (chat_message, classification, chat_title, attachment_description, …).
* [Trigger](trigger.md) - Der Auslöser eines Runs: HTTP (Chat), Cron/Schedule, Event oder manuell (API/CLI).
* [User Specifications](user-specifications.md) - Die vom Nutzer selbst gesetzten Form-Vorgaben als eigene Prompt-Sektion — Anrede, Ton, Sprache, Länge; niemals Identität oder Guardrails.
* [Workflow](workflow.md) - Ausführungsform, bei der Code den Kontrollfluss entscheidet — das LLM ist ein Step darin.
* [Working Memory](working-memory.md) - Fachlicher, agent-sichtbarer Zustand — vom Agent les- und schreibbar, lebt am Thread (oder User-Scope) und überlebt Runs: „diese 3 E-Mails habe ich schon bewertet'.
