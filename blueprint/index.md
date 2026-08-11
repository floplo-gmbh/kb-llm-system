# Blueprint — Kapitel

* [Zielbild & Prinzipien](01-zielbild.md) - Definiert, was das System ist, für wen der Plan gilt und welche nicht verhandelbaren Prinzipien alle Folgeentscheidungen binden.
* [Glossar](02-glossar.md) - Kanonisches Vokabular.
* [Schichtenmodell & Modulschnitt](03-schichtenmodell.md) - Definiert die Schichten des Systems, ihre Verantwortlichkeiten und die erlaubten Abhängigkeitsrichtungen (deterministisch prüfbar, z.
* [Schicht 1: LLM-Invocation](04-llm-invocation.md) - Die eine fundamentale Funktion des Systems: Input an ein LLM, Output zurück — modell- und provider-abstrakt, synchron oder gestreamt, mit optionalem JSON-Schema.
* [Schicht 1b: Audit, Logging, Token & Kosten](05-audit-datenmodell.md) - Vollständige, einsehbare, replay-fähige Aufzeichnung jedes LLM-Vorgangs inklusive Token- und Kostenerfassung — plus das logische Datenmodell des Gesamtsystems.
* [Schicht 2: Tools](06-tools.md) - Interne und externe Fähigkeiten, die das LLM aufrufen kann — Registry, Kontext, Sicherheit, MCP-Anbindung.
* [Schicht 3: Agent-Runtime](07-agent-runtime.md) - Die chat-freie Loop: LLM-Invocation in Schleife mit Tool-Ausführung, definierten Abbruchbedingungen, persistiertem Zustand, Resume und Cancellation.
* [Context Processors & Memory](08-context-memory.md) - Was zwischen den Steps mit dem Kontext passiert (Kompaktierung, Trimming) und welche Zustandsarten es über den Run hinaus gibt.
* [Input-Pipeline: Attachments & Multimodalität](09-attachments.md) - Dateien als Input (Chat-Upload, E-Mail-Anhänge bei Background-Agents) und Output (vom Agent erzeugte Artefakte): Speicherung, Preprocessing, Einspeisung in den LLM-Kontext, capabil…
* [Prompt Assembly](10-prompt-assembly.md) - Wie aus versionierten Instructions, dynamischen Sektionen und Overrides der tatsächlich gesendete System-Prompt entsteht.
* [Streaming & Event-Protokoll](11-events-streaming.md) - Transportunabhängiges Event-Protokoll für laufende Runs — konsumiert vom Chat-Frontend, von Agent-Monitoren und vom Logging.
* [Adapter A: Chat & Generative UI](12-adapter-chat.md) - Der Chat-Adapter: Persistenz, HTTP-Verträge, Message-Parts, Generative UI und Frontend-Anforderungen.
* [Adapter B: Background-Agents & Orchestrierung](13-adapter-background.md) - Agents ohne Chat-UI: Trigger, Monitoring, Orchestrierung, Sub-Agents.
* [Verbesserungsschleife — Rückmeldung, Triage, Beleg](14-verbesserungsschleife.md) - Der Rückkanal des Systems — wie Fehler an Skills, Modi und Instructions erfasst, belegt, aufgelöst und in eine bessere Version überführt werden.
* [Vergleich mit dem Feld](15-vergleich.md) - Einordnung gegen Mastra, Vercel AI SDK, Symfony AI und Pydantic AI: was übernommen wird, was bewusst anders gemacht wird — mit Begründung.
* [Umsetzungs-Checkliste: Technikentscheidungen pro Zielsystem](16-umsetzungs-checkliste.md) - Der Plan ist system-agnostisch — bei jeder Umsetzung (Nuxony, Node.js, anderes) müssen dieselben Technikfragen beantwortet werden.
* [Gap-Analyse & Migrations-Roadmap (Nuxony)](17-gap-analyse.md) - Mapping des Plans auf das Nuxony-Ist: was bleibt, was wird refaktoriert, was fehlt — priorisiert.
