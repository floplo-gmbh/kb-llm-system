# Guide — Hauptpfad

* [Serien-Übersicht — LLM-System von Grund auf](00-uebersicht.md) - Inhaltsverzeichnis des Wegs: zehn Hauptschritte, sechzehn Wahlmodule, Abhängigkeitsgraph und Konzeptverteilung.
* [Schritt 1 — Der eine Call](schritt-01-der-eine-call.md) - Eine Funktion als einziger Weg zum LLM — rohes HTTP, Pflicht-auditContext, Provider-Adapter.
* [Schritt 2 — Nichts geht verloren — Audit](schritt-02-audit.md) - Run und Call mit byte-exakten Payloads: aus der Logzeile wird eine nachlesbare Spur.
* [Schritt 3 — Modelle, Fehler & Geld](schritt-03-modelle-fehler-geld.md) - Modellkatalog, zweiter Provider samt SPI, Retry-Wrapper und Kosten in Euro pro Call.
* [Schritt 4 — Das LLM als Funktion](schritt-04-llm-als-funktion.md) - Structured Output über die Strategiekette: typisierte Rückgabewerte statt Prosa-Parsing.
* [Schritt 5 — Es tippt — Streaming](schritt-05-streaming.md) - Normalisierte Deltas, Thinking und ein SSE-Endpunkt — das erste sichtbare Lebenszeichen.
* [Schritt 6 — Der Chatbot](schritt-06-chatbot.md) - Chat- und Message-Persistenz, versionierte Instructions, Historie als Kontext.
* [Schritt 7 — Hände — Tools & die eigene Loop](schritt-07-tools-und-loop.md) - Tool-Deskriptor mit vier Flags und die eigene while-Loop — die wichtigste Architekturlektion der Serie.
* [Schritt 8 — Robustheit — Steps, Cancel, Reaper](schritt-08-robustheit.md) - Step-Persistenz, Statusmaschine, kooperativer Cancel und Reaper gegen Zombie-Runs.
* [Schritt 9 — Der Mensch in der Schleife](schritt-09-mensch-in-der-schleife.md) - Generisches Suspend/Resume mit Tool-Approval: der Agent fragt, bevor er handelt.
* [Schritt 10 — Der autonome Agent](schritt-10-autonomer-agent.md) - Trigger, Idempotenz, Concurrency und Working Memory — Finale mit dem stündlichen E-Mail-Agenten.
* [<Kurztitel>](template.md) - Vorlage für eine Schritt-Datei der Serie, inklusive Aufbau der Konformitätsprüfung.

# Guide — Wahlmodule

* [W1 — Admin-UI & Quotas](module/w1-admin-ui-quotas.md) - Run-Liste, Payload-Viewer, Usage-Dashboard und Tagesbudgets pro Nutzer.
* [W2 — Kontext-Management](module/w2-kontext-management.md) - Limiter, Trimmer und Compactor für Gespräche und Läufe beliebiger Länge.
* [W3 — Attachments & Multimodalität](module/w3-attachments.md) - Upload, Repräsentations-Pipeline und capability-geroutete Einspeisung von Dateien.
* [W4 — Generative UI](module/w4-generative-ui.md) - Buttons, Formulare und Diagramme im Chat über abgefangene Stub-Tools.
* [W5 — MCP-Gateway](module/w5-mcp-gateway.md) - Externe Tools über ein Gateway mit Vertrauensstufen und konservativen Defaults.
* [W6 — Deklarative Agents](module/w6-deklarative-agents.md) - Agents als Markdown-Datei mit idempotentem Seeding und CI-Validierung.
* [W7 — Event-Bus & Routing-Policy](module/w7-event-bus.md) - Envelope, Sinks, Routing-Policy und der Reconnect-Mindestvertrag.
* [W8 — ModelTiers & Sub-Agents](module/w8-tiers-sub-agents.md) - Semantische Modell-Tiers und Delegation an Sub-Agenten mit Kostenbaum.
* [W9 — Action-Parität & Exposure Flags](module/w9-action-paritaet.md) - Operationsschicht, Exposure Flags und Caller-Attribution im Audit.
* [W10 — Skills & progressive Offenlegung](module/w10-skills.md) - Skill-Format, Katalog-Sektion, load_skill und das Eval-Gate in CI.
* [W11 — Agent-Resources & Scope-Kaskade](module/w11-agent-resources.md) - Ein Resource-Entity mit Pfadkonventionen und dreistufiger Scope-Kaskade.
* [W12 — Outbound-Interop — MCP-Server & A2A](module/w12-outbound-interop.md) - MCP-Server-Endpunkt und A2A-Eingang auf Basis der Action-Parität.
* [W13 — UI-Kontext & Agent-Oberflächen](module/w13-agent-oberflaechen.md) - Angedockt oder Vollbild, view_screen und navigate, selektive Modellwahl.
* [W14 — Chat-Produktoberfläche](module/w14-chat-produktoberflaeche.md) - Auswahlmodul für den Funktionsumfang der Chat-Oberfläche inklusive Run-Inspector.
* [W15 — Runs mit der Entwickler-KI analysieren](module/w15-run-analyse.md) - Die Audit-Kette agent-erreichbar machen — Selektoren, Kennzahlen, Kanal, und die Cache-Wirkung messbar statt vermutet.
* [W16 — Die Verbesserungsschleife bauen](module/w16-verbesserungsschleife.md) - Rückmeldungen belegt erfassen, zu Mustern verdichten, mit einem Eval-Szenario belegen und mit Begründung auflösen.
