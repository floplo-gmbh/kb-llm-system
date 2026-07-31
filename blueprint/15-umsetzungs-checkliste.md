---
id: blueprint:kap-15
type: blueprint
title: 'Umsetzungs-Checkliste: Technikentscheidungen pro Zielsystem'
description: Der Plan ist system-agnostisch — bei jeder Umsetzung (Nuxony, Node.js,
  anderes) müssen dieselben Technikfragen beantwortet werden.
maturity: final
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
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.0.0
---

## 15. Umsetzungs-Checkliste: Technikentscheidungen pro Zielsystem

### Zweck
Der Plan ist system-agnostisch — bei jeder Umsetzung (Nuxony, Node.js, anderes) müssen dieselben Technikfragen beantwortet werden. Diese Checkliste macht sie explizit: Wer alle Fragen beantwortet hat, kann bauen. Die **Nuxony-Antworten** sind in der Gap-Analyse (Kap. 16 / Task 111) als ausgefüllte Instanz dokumentiert.

### Die Checkliste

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


#### Ergänzung v2.1 — fünf zusätzliche Entscheidungen

| # | Entscheidung | Leitfrage | Kapitel |
|---|---|---|---|
| 21 | **Operationsschicht** | Wo leben [Actions](../glossary/action.md), wie werden sie deklariert, wie wird das Schema abgeleitet? Bestandssystem: welche vorhandenen Services werden zu Actions konsolidiert? | 3, 6 |
| 22 | **Expositions-Policy** | Welche Defaults gelten pro Flag? Wer darf `publicAgent` setzen, und wie wird das reviewt? | 6 |
| 23 | **Aktions-Audit** | Wo liegt `ActionExecution`, wie lange, mit welcher Redaktionsregel — und wer darf Argumente einsehen? | 5 |
| 24 | **Resource-Store & Kaskade** | Wo liegen [Agent-Resources](../glossary/agent-resource.md), wie wird die effektive Fassung aufgelöst und angezeigt, wer darf globale Ressourcen ändern? | 8 |
| 25 | **Eval-Gate** | Welche Szenarien, welches Werkzeug, welcher Auslöser (Änderungen an [Instructions](../glossary/instructions.md)/[Skills](../glossary/skill.md)/Tool-Katalog), welche Kostengrenze? | 1 |

#### Ergänzung v2.1b — Oberflächen-Entscheidungen

| # | Entscheidung | Leitfrage | Kapitel |
|---|---|---|---|
| 26 | **Chat-Funktionsumfang** | Welche Zeilen des [Funktionskatalogs](../reference/chat-feature-katalog.md) werden gebaut, welche später, welche bewusst nicht? | 12 |
| 27 | **Inspector-Sichtbarkeit** | Welche Rolle sieht welche Stufe (1 Zusammenfassung / 2 Vorgangsdetails / 3 Rohdaten)? Wie wird die Stufe-3-Berechtigung vergeben und ihr Zugriff auditiert? | 5, 12 |
| 28 | **Chat-Löschen & Retention** | Soft- oder Hard-Delete der Chat-Sicht? Welche Retention gilt für die zugehörigen Runs und Payloads — und wie wird sichergestellt, dass eine Nutzeraktion sie nicht auslöst? | 5, 12 |

#### Ergänzung v2.2 — Modi, Cache, Discovery

| # | Entscheidung | Leitfrage | Kapitel |
|---|---|---|---|
| 29 | **REST-Discovery** | Wird die HTTP-Projektion der Actions maschinenlesbar beschrieben (z. B. OpenAPI)? Der Plan schreibt kein Format vor — MCP-Discovery ist normiert, weil MCP keine Alternative kennt; für REST gilt der Stack-Standard. Die Frage darf nur nicht unbeantwortet bleiben. | 6 |
| 30 | **Modus-Katalog & Persistenz** | Wo liegen [Modi](../glossary/mode.md) und interne Skills (Dateien, DB, Resource-Store)? Wie viele Modi gibt es, und ab wann greift `mode_search` statt der vollständigen Liste? | 8, 10 |
| 31 | **Wechsel-Politik** | Wer darf den Modus wechseln — Modell, Nutzer, beide, oder ist er fest verdrahtet? Wird der Wechsel im Frontend sichtbar gemacht? | 10, 12 |
| 32 | **Cache-Grenze** | Welche Sektionen stehen vor der Cache-Grenze, welche dahinter? Wohin gehen turn-volatile Werte (Uhrzeit, Portal-Position) — späte Nachricht oder [Tool](../glossary/tool.md)? | 10 |
| 33 | **[User Specifications](../glossary/user-specifications.md)** | Welche Dimensionen darf der Nutzer anpassen (Anrede, Ton, Sprache, Länge), wie wird geschrieben und validiert, und wer sieht die effektive Fassung? | 8, 10 |


### Decision Log
- **Checkliste statt Vorgaben:** Der Plan entscheidet Architektur, nicht Technik; die Liste macht den Rest der Arbeit sichtbar, ohne ihn vorwegzunehmen. Die ausgefüllte Instanz gehört in die jeweilige Gap-Analyse, damit die Checkliste selbst wiederverwendbar bleibt.

**v2.1:** [action-parity](../concepts/action-parity.md) · [agent-resource-scoping](../concepts/agent-resource-scoping.md)

**Oberfläche:** [Funktionskatalog](../reference/chat-feature-katalog.md) · [W14](../guide/module/w14-chat-produktoberflaeche.md)
