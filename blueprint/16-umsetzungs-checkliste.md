---
id: blueprint:kap-16
type: blueprint
title: 'Umsetzungs-Checkliste: Technikentscheidungen pro Zielsystem'
description: Der Plan ist system-agnostisch — bei jeder Umsetzung (Nuxony, Node.js,
  anderes) müssen dieselben Technikfragen beantwortet werden.
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: reference:chat-feature-katalog
- predicate: uses
  target: concept:action-parity
- predicate: uses
  target: concept:agent-resource-scoping
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
source: llm-blueprint.md v2.9.0 (konsolidiert)
---

## 16. Umsetzungs-Checkliste: Technikentscheidungen pro Zielsystem

### Zweck
Der Plan ist system-agnostisch — bei jeder Umsetzung (Nuxony, Node.js, anderes) müssen dieselben Technikfragen beantwortet werden. Diese Checkliste macht sie explizit: Wer alle Fragen beantwortet hat, kann bauen. Die **Nuxony-Antworten** sind in der Gap-Analyse (Kap. 17 / Task 111) als ausgefüllte Instanz dokumentiert.

### Die Checkliste

Diese Entscheidungen trifft der Host, nicht der Plan. Ohne sie ist keine Umsetzung vollständig.

| # | Entscheidung | Leitfrage | Kapitel |
|---|---|---|---|
| 1 | **Primärdatenbank** | Wo liegen Katalog, Definitionen und die Ausführungskette (`LlmRun`/`Step`/`Call`/…)? Relationale DB empfohlen (Relationen + Locks). | 5 |
| 2 | **Payload-Storage** | Storage-Referenzen → DB-Spalte, Objektspeicher (S3) oder Blob-Entity? Ab welcher Größe auslagern? | 5 |
| 3 | **Verschlüsselung & Key-Management** | Wie werden [Payloads](../glossary/payload.md) at rest verschlüsselt, wer verwaltet Schlüssel? | 5 |
| 4 | **Retention** | Aufbewahrungsfristen für Payloads, Events, Aggregate? Löschmechanik? | 5 |
| 5 | **Worker-Modell** | Wie laufen Runs? (Sync im Request, Queue/Messenger, Prozess pro [Run](../glossary/run.md)?) Wie viele parallel? | 7 |
| 6 | **Lock-Backend** | Run-Locks (Concurrency, Reaper) über DB-Locks, Redis, andere? | 7, 13 |
| 7 | **Reaper-Scheduling** | Wer ruft den Reaper auf, in welchem Intervall, welcher Heartbeat-Timeout? | 7 |
| 8 | **Event-Bus** | In-Process-Dispatcher oder externer Bus? Backing für Reconnect (DB-EventLog, Redis)? | 11 |
| 9 | **SSE-Endpoint** | Wie wird der Stream ausgeliefert (Framework-Support, Proxy-/Timeout-Konfiguration)? | 11 |
| 10 | **Scheduler** | Host-Mechanismus für Cron-Trigger (Cron, Messenger-Schedule, systemd-Timer)? | 13 |
| 11 | **[Provider](../glossary/provider.md) & SPI** | Welche Provider zuerst? SDK oder direkte HTTP-Anbindung — unterhalb der L1-Naht? SPI-Implementierung pro Provider. | 4, 7 |
| 12 | **MCP-Gateway** | Welches Gateway (Referenz: MCPJungle), wo deployt, wie werden Server registriert? | 6 |
| 13 | **Tool-Deklaration** | Attribut-/Decorator-Mechanik der Zielsprache; Schema-Ableitung aus Signaturen; Deskriptor-Flags. | 6 |
| 14 | **Deklaratives Agent-Format** | Datei-Ablageort, Seeding-Command, CI-Validierung des Frontmatter-Schemas. | 7 |
| 15 | **Attachment-Storage & Preprocessing** | Wo liegen Originale/Repräsentationen? Welche Preprocessing-Werkzeuge (OCR, Transkription)? | 9 |
| 16 | **Frontend-Stack** | Markdown-Streaming-Renderer, Part-Renderer-Registry, UI-Komponenten-Registry. | 12 |
| 17 | **Autorisierung** | Session-Scoping der Tools, Payload-Einsichts-Berechtigung, Run-Sichtbarkeits-Scopes. | 5 |
| 18 | **Quotas** | Limits pro User/Company, Prüfzeitpunkt (Run-Start), Verhalten bei Überschreitung. | 5 |
| 19 | **Modellkatalog-Pflege** | Wie kommen Modelle, Capabilities, Preise, Tier-Mappings ins System (Seeding, Admin-UI)? | 4, 5 |
| 20 | **System-Observability** | Logs/Metriken der Infrastruktur selbst (nicht LLM-Audit) — Host-Bordmittel. | 1 |
| 21 | **Operationsschicht** | Wo leben [Actions](../glossary/action.md), wie werden sie deklariert, wie wird das Schema abgeleitet? Bestandssystem: welche vorhandenen Services werden zu Actions konsolidiert? | 3, 6 |
| 22 | **Expositions-Policy** | Welche Defaults gelten pro Flag? Wer darf `publicAgent` setzen, und wie wird das reviewt? | 6 |
| 23 | **Aktions-Audit** | Wo liegt `ActionExecution`, wie lange, mit welcher Redaktionsregel — und wer darf Argumente einsehen? | 5 |
| 24 | **Resource-Store & Kaskade** | Wo liegen [Agent-Resources](../glossary/agent-resource.md), wie wird die effektive Fassung aufgelöst und angezeigt, wer darf globale Ressourcen ändern? | 8 |
| 25 | **Eval-Gate** | Welche Szenarien, welches Werkzeug, welcher Auslöser (Änderungen an [Instructions](../glossary/instructions.md)/[Skills](../glossary/skill.md)/Tool-Katalog), welche Kostengrenze? | 1 |
| 26 | **Chat-Funktionsumfang** | Welche Zeilen des [Funktionskatalogs](../reference/chat-feature-katalog.md) werden gebaut, welche später, welche bewusst nicht? | 12 |
| 27 | **Inspector-Sichtbarkeit** | Welche Rolle sieht welche Stufe (1 Zusammenfassung / 2 Vorgangsdetails / 3 Rohdaten)? Wie wird die Stufe-3-Berechtigung vergeben und ihr Zugriff auditiert? Und: Zeigt der Inspector den [Delegationsbaum](../glossary/delegation-tree.md) als Baum? Seit `parentStepId` existiert, gibt das Datenmodell die Ansicht her ([D-074](../decisions/D-074-delegationskante-am-step.md)) — gebaut ist sie damit nicht. Wenn ja: Erbt ein Kind-Run die Sichtbarkeitsstufe des Eltern-Runs, oder wird sie je Run einzeln geprüft? | 5, 12 |
| 28 | **Chat-Löschen & Retention** | Soft- oder Hard-Delete der Chat-Sicht? Welche Retention gilt für die zugehörigen Runs und Payloads — und wie wird sichergestellt, dass eine Nutzeraktion sie nicht auslöst? | 5, 12 |
| 29 | **REST-Discovery** | Wird die HTTP-Projektion der Actions maschinenlesbar beschrieben (z. B. OpenAPI)? Der Plan schreibt kein Format vor — MCP-Discovery ist normiert, weil MCP keine Alternative kennt; für REST gilt der Stack-Standard. Die Frage darf nur nicht unbeantwortet bleiben. | 6 |
| 30 | **Modus-Katalog & Persistenz** | Wo liegen [Modi](../glossary/mode.md) und interne Skills (Dateien, DB, Resource-Store)? Wie viele Modi gibt es, und ab wann greift `mode_search` statt der vollständigen Liste? | 8, 10 |
| 31 | **Wechsel-Politik** | Wer darf den Modus wechseln — Modell, Nutzer, beide, oder ist er fest verdrahtet? Wird der Wechsel im Frontend sichtbar gemacht? | 10, 12 |
| 32 | **Cache-Grenze** | Welche Sektionen stehen vor der Cache-Grenze, welche dahinter? Wohin gehen turn-volatile Werte (Uhrzeit, Portal-Position) — späte Nachricht oder [Tool](../glossary/tool.md)? | 10 |
| 33 | **[User Specifications](../glossary/user-specifications.md)** | Welche Dimensionen darf der Nutzer anpassen (Anrede, Ton, Sprache, Länge), wie wird geschrieben und validiert, und wer sieht die effektive Fassung? | 8, 10 |
| 34 | **Analyse-Kanal** | Über welchen Kanal erreicht die Entwickler-KI die Audit-Kette — CLI mit strukturierter Ausgabe, lokaler MCP-Server oder beides? Wer darf ihn nutzen? | 5 |
| 35 | **Kosten-Drift** | Woher kommen gemeldete Kosten (Response-Feld, Usage-API, Abrechnungsexport)? Ab welcher Abweichung von `costEstimated` schlägt der Drift an, und wer bekommt den Befund? | 5 |
| 36 | **Redaktion für Analyse** | Wird die Leseausgabe redigiert ausgeliefert? Bei Entwicklung an Produktionsdaten: Default oder Opt-in? Gilt für Rohpayloads dieselbe Stufe-3-Berechtigung wie im Inspector? | 5 |
| 37 | **Skill-Herkunft** | Dürfen fremde Skills geladen werden, und auf welchem Scope? Im eigenen Repository trägt der Installierende die Folgen selbst — auf Organisations-Scope wirkt ein Skill auf Nutzer, die ihn nie gesehen haben. Braucht es dort einen Freigabeschritt? | 8, 10 |
| 38 | **Aufbewahrung von Meldungen** | Wie lange bleiben aufgelöste Rückmeldungen erhalten? Der Plan fordert nur, dass eine Meldung einen Ausgang hat, bevor sie verschwindet — die Dauer ist deine Entscheidung. | 14 |
| 39 | **Evidenz-Strategie** | Eine Meldung überlebt irgendwann ihren Run. Beweis-Minimum bei der Erfassung mitschneiden, Verweis als tot markieren, oder Runs mit Meldung von der Löschung ausnehmen? Jeder Weg hat einen anderen Preis. | 14, 5 |
| 40 | **Sichtbarkeit für den Melder** | Sieht der Nutzer, dass und was er gemeldet hat? Bekommt er eine Rückmeldung bei Auflösung? Ohne Quittung meldet nach dem dritten Mal niemand mehr etwas. | 14, 12 |
| 41 | **Triage-Rhythmus** | Sofort reagieren oder sammeln und gebündelt abarbeiten? Ab welcher Häufung wird ein Muster zum Vorgang? | 14 |
| 42 | **Kategorien-Vokabular** | Welche geschlossene Liste? Dass es eine geschlossene ist, gibt der Plan vor — welche Werte darin stehen, nicht. | 14 |
| 43 | **Melde- und Auflösungsberechtigung** | Wer darf melden (jeder Nutzer, nur Angemeldete, nur bestimmte Rollen)? Wer darf auflösen? Wer darf aus einer Meldung einen Resource-Entwurf erzeugen? | 14 |
| 44 | **Baum-Budget** | Welches Gesamtbudget ([Steps](../glossary/step.md), Token, Kosten, aktive Zeit) gilt für einen [Delegationsbaum](../glossary/delegation-tree.md)? Wird es an der Wurzel-Definition gesetzt, pro Mandant oder global? | 7 |
| 45 | **Tiefe & Fan-out** | Welche maximale Delegationstiefe erlaubst du je Definition (Default 1)? Wie viele direkte Kind-Runs dürfen gleichzeitig laufen? Ohne Angabe gilt keine Fan-out-Kappe — willst du das? Prüfe die Antwort gegen dein Worker-Modell (#5). | 7 |
| 46 | **Wartende Bäume** | Wie lange darf ein Baum suspendiert bleiben, bevor er verfällt? Wer wird benachrichtigt, wenn ein Kind tief im Baum auf Freigabe wartet? (Die allgemeine Frist für wartende Runs ist #50; hier geht es um den Baum als Ganzes.) | 7, 11 |
| 47 | **Endpoint-Politik** | Welche [Endpoints](../glossary/endpoint.md) sind je Modell zugelassen? Wird gepinnt, sticky geroutet oder frei geleitet — und pro [Topic](../glossary/topic.md) unterschiedlich? Was passiert, wenn ein gepinnter Endpoint ausfällt: scheitern oder umleiten? Und was, wenn der Pin **umgangen** wird — nur melden oder den Run scheitern lassen (`onViolation`)? Wer bekommt die Meldung? | 4 |
| 48 | **Endpoint- und Preispflege** | Wie kommen Endpoints, ihre Preise, Capabilities und Quantisierungen in den Katalog? Wer merkt, wenn ein Anbieter die [Quantization](../glossary/quantization.md) eines Endpoints ändert? Und: Bekommt `LlmUsageDaily` eine Endpoint-Dimension — Kostenzuordnung gegen Kardinalität? (Ergänzt #19, ersetzt es nicht.) | 4, 5 |
| 49 | **Affinitätsschlüssel** | Woraus wird er abgeleitet, wie lange gilt er, und ist es akzeptabel, dass er den Anbieter erreicht? | 4, 7 |
| 50 | **Suspend-Frist** | Wie lange darf ein wartender Run überfällig sein, und was geschieht dann — verfallen (`FAILED(code=suspend_expired)`), eskalieren oder nur melden? Gilt dieselbe Frist für Approval, Rückfrage und unsicheren Crash-Zustand, oder je Grund eine eigene? | 7 |
| 51 | **Retry-Politik** | Wie viele Versuche pro [Call](../glossary/call.md), welche Backoff-Kurve, mit oder ohne Jitter? Wird ein `Retry-After` des [Providers](../glossary/provider.md) gedeckelt — und bei welchem Wert? Gilt dieselbe Zahl für die Schema-Feedback-Kette (Kap. 4) und die `resultSchema`-Kette ([D-069](../decisions/D-069-resultschema-verletzung.md)), oder hat jede ihre eigene? Der Plan fordert nur, dass jede Kette endlich ist. | 4, 7 |
| 52 | **Warte-Fristen an Limitern** | Wie lange darf ein Call an der Modell-Kappe, ein Kind-Run an der Fan-out-Kappe und ein Run am Run-Lock (`queue`) eingereiht bleiben, bevor er aufgibt? Eine Frist für alle oder je eigene? Wird `queuedMs` je Call zur Diagnose mitgeschrieben, oder reicht die Summe am Run? | 4, 7 |
| 53 | **Kontext-Budget & Kompaktierung** | Wie groß ist die Output-Reserve, und ab welchem Anteil des Budgets greift die Kompaktierung? (Bisheriger Richtwert im Plan: 70 % — ab jetzt deine Zahl, nicht die des Plans.) Welche [Context Processors](../glossary/context-processor.md) laufen in welcher Reihenfolge je [Agent-Definition](../glossary/agent-definition.md), und auf welchem Tier läuft der Compactor? Und: Was heißt „Stand der laufenden Aufgabe" für deine Vorgänge — welche Form gibt der Compactor-Auftrag der Erhaltungspflicht vor, und welcher Zustand wird stattdessen ins [Working Memory](../glossary/working-memory.md) ausgelagert? | 8 |
| 54 | **Freigabe- und Resume-Berechtigung** | Wer darf einen wartenden [Run](../glossary/run.md) fortsetzen und eine Freigabe erteilen — jede Rolle mit Run-Sichtbarkeit, nur bestimmte Rollen, Vier-Augen bei bestimmten [Tools](../glossary/tool.md)? Darf derjenige freigeben, der den Run ausgelöst hat? Gilt für die Rückfrage an den Nutzer dieselbe Regel wie für die Tool-Approval? (Ergänzt #17, ersetzt es nicht.) | 7, 12 |
| 55 | **Telemetrie-Export** | Wird überhaupt exportiert, und wohin? Direkt aus der Anwendung oder über einen Sammler — und wenn ein Sammler, welche Aufgaben übernimmt er (Filterung, Redaktion, Abtastung)? Werden Metriken emittiert oder nur Spans? Auf welches Signal wird bei **ausbleibenden** Daten alarmiert? Ohne diesen Alarm bleibt eine Umbenennung in der Konvention unsichtbar, weil eine tote Abfrage null zurückgibt und null wie Gesundheit aussieht. | 5 |
| 56 | **Eigen-Namensraum & Konventionsstand** | Welcher Präfix trägt das Eigenvokabular (genau einer, host-eigen, nie `gen_ai.*`)? Wer pflegt den aufgezeichneten Konventionsstand, in welchem Rhythmus, und wer prüft die Beobachtungsposten der Eigenvokabular-Liste? Wie lange läuft ein Doppel-Emissionsfenster bei einer Umbenennung, und wer beendet es? Ohne benannte Zuständigkeit verfällt diese Pflege — sie hat keinen sichtbaren Ertrag. | 5 |

### Decision Log
- **Checkliste statt Vorgaben:** Der Plan entscheidet Architektur, nicht Technik; die Liste macht den Rest der Arbeit sichtbar, ohne ihn vorwegzunehmen. Die ausgefüllte Instanz gehört in die jeweilige Gap-Analyse, damit die Checkliste selbst wiederverwendbar bleibt.

**Konzepte (Wie funktioniert es?):** [action-parity](../concepts/action-parity.md) · [improvement-loop](../concepts/improvement-loop.md) · [agent-resource-scoping](../concepts/agent-resource-scoping.md) · [audit-as-tooling](../concepts/audit-as-tooling.md)

**Entscheidungen (Warum so?):** [D-051](../decisions/D-051-skill-format-offener-standard.md) · [D-052](../decisions/D-052-allowed-tools-verengt-nur.md)

**Referenz:** [agent-skills-format](../reference/agent-skills-format.md) · [Funktionskatalog](../reference/chat-feature-katalog.md)

**Im Guide:** [W14](../guide/module/w14-chat-produktoberflaeche.md) · [W16](../guide/module/w16-verbesserungsschleife.md) · [W15](../guide/module/w15-run-analyse.md)
