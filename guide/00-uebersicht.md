---
id: guide:uebersicht
type: guide
title: Serien-Übersicht — LLM-System von Grund auf
description: 'Inhaltsverzeichnis des Wegs: zehn Hauptschritte, sechzehn Wahlmodule,
  Abhängigkeitsgraph und Konzeptverteilung.'
version: 1.0.0
maturity: final
tags: [anleitung]
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
serie: LLM-System von Grund auf
blueprint: llm-blueprint.md (v2.5)
---

# LLM-System von Grund auf — die Übersicht

Diese Serie baut das System aus dem [Architektur-Blueprint](../blueprint/00-index.md) schrittweise auf — plattformunabhängig, von der ersten Funktion bis zum autonomen Agenten. Der Blueprint ist die **Landkarte** (vollständig, referenzierend); diese Serie ist der **Weg** (linear, motiviert, lauffähig nach jedem Schritt).

**Die Regeln des Wegs:**
- Jeder Schritt endet mit einem **lauffähigen System** und einem manuellen Beweis.
- Jeder Schritt beginnt mit einem **Schmerz**, nicht mit einem Feature.
- Jeder Schritt hat eine **Konformitätsprüfung**, die eine Entwickler-KI report-first gegen den Code ausführt — erst wenn alle Pflicht-Checks `PASS` sind, geht es weiter.
- **Hauptpfad** = lineare Schritte 1–10. **Wahlmodule** = optionale Vertiefungen mit Voraussetzungen; du entscheidest die Granularität.

> **Hinweis zu v2.1:** Die Module W9–W13 setzen um, was der Blueprint in Version 2.1 ergänzt hat — Agent-/Menschen-Parität und ihre Folgen. Wer ein Produkt baut, in dem [Agent](../glossary/agent.md) und Nutzer dieselbe Anwendung bedienen, sollte mindestens **W9** und **W10** einplanen; alles andere darauf ist additiv.

## Der Hauptpfad

| # | Schritt | Schmerz → Payoff | Blueprint |
|---|---|---|---|
| 1 | **Der eine [Call](../glossary/call.md)** | SDK-Wildwuchs droht → eine Funktion als einziger Weg zum LLM, rohes HTTP verstanden, Signatur-Prinzipien (Pflicht-`auditContext`) ab Tag 1. | Kap. 2, 4 |
| 2 | **Nichts geht verloren: Audit** | „Was habe ich gestern gesendet?" ist unbeantwortbar → `LlmRun` + `LlmCall`, [Payloads](../glossary/payload.md) exakt wie gesendet, Reader-Kommando. | Kap. 2, 5 |
| 3 | **Modelle, Fehler & Geld** | Ein [Provider](../glossary/provider.md), keine Preise, 429er killen alles → Modellkatalog mit Capabilities, zweiter Provider (Geburt der SPI), Fehlertaxonomie + Retry-Wrapper, [Pricing](../glossary/pricing.md) + Kosten in € pro Call. | Kap. 4, 5 |
| 4 | **Das LLM als Funktion** | Prosa-Antworten muss man parsen → `responseSchema`, lokale Validierung, Strategie-Kette; erste echte Anwendung: ein Klassifikator. | Kap. 4 |
| 5 | **Es tippt: Streaming** | Sekundenlanges Warten auf einen Textblock → `stream()`, normalisierte Deltas (inkl. Thinking), SSE-Endpoint, erste Live-Seite. | Kap. 4, 11 |
| 6 | **Der Chatbot** | Einzelaufrufe statt Gespräch → Chat/Message-Persistenz, Historie als Kontext, versionierte [Instructions](../glossary/instructions.md), Markdown-Frontend. *Der emotionale Höhepunkt.* | Kap. 10, 12 |
| 7 | **Hände: Tools & die eigene Loop** | Der Chatbot kann nur reden → Tool-Deskriptor (alle vier Flags + Geltungsbereich), erste interne Tools, die **eigene** while-Schleife, Prompt-Assembly mit Sektionen. | Kap. 6, 7, 10 |
| 8 | **Robustheit: [Steps](../glossary/step.md), Cancel, Reaper** | Crash mitten im [Tool](../glossary/tool.md) = Zombie-Run; der Stop-Button ist ein Placebo → Step-Persistenz (write-before-execute), Statusmaschine, kooperativer Cancel, Heartbeat + Reaper. | Kap. 5, 7 |
| 9 | **Der Mensch in der Schleife** | Der Agent sendet E-Mails ungefragt → generischer Suspend/Resume, `requiresApproval`, Approval-Darstellung im Chat. | Kap. 6, 7, 12 |
| 10 | **Der autonome Agent** | Alles braucht einen Menschen am Bildschirm → `startRun` mit Idempotenz-Key, Cron-Trigger, Concurrency `skip`, [Working Memory](../glossary/working-memory.md) + `memory_update`; Finale: der E-Mail-Agent. | Kap. 8, 13 |

## Die Wahlmodule

| Modul | Ab | Was es bringt |
|---|---|---|
| **W1 — Admin-UI & Quotas** | Schritt 3 | Run-Liste, Payload-Viewer, Usage-Dashboard; Daily-Budget-Check pro User/Company. |
| **W2 — Kontext-Management** | Schritt 8 *(dringend empfohlen vor 10)* | `TokenLimiter`, `ToolResultTrimmer`, `HistoryCompactor` mit Schutzzonen und persistierten Artefakten — lange Gespräche und lange Agent-Läufe. |
| **W3 — [Attachments](../glossary/attachment.md) & Multimodalität** | Schritt 8 | Datei-Upload, Repräsentations-Pipeline (OCR/Beschreibung als Runs), capability-geroutetes Einspeisen, Output-Artefakte. |
| **W4 — Generative UI** | Schritt 7 | Stub-Tool-Interception, UI-Registry, Buttons/Formulare/Charts im Chat mit Rückkanal. |
| **W5 — MCP-Gateway** | Schritt 7 | Externe Tools über ein Gateway, Vertrauensstufen, `returnsUntrustedContent` als Default für Fremd-Server. |
| **W6 — Deklarative Agents** | Schritt 7 | Agents als Markdown-Datei (Frontmatter + Prosa), idempotentes Seeding, Datei = Quelle / DB = Laufzeitwahrheit. |
| **W7 — Event-Bus & Routing-Policy** | Schritt 8 | Shared-Kernel-Envelope, Sinks + deklarative Policy, `LlmEventLog`, Reconnect-Mindestvertrag, Monitoring jenseits des Chats. |
| **W8 — [ModelTiers](../glossary/model-tier.md) & Sub-Agents** | Schritt 8 | Semantische Tiers (`fast`/`standard`/`reasoning`), System-Tasks auf `fast`, Delegation via `run_agent` + `parentRunId`, Stream-Multiplexing. |
| **W9 — Action-Parität & [Exposure Flags](../glossary/exposure-flag.md)** | Schritt 7 | Eine Operation für UI, Agent, HTTP, MCP und CLI; Sichtbarkeit per Flag; Audit mit Caller-Dimension. *Das folgenreichste Modul.* |
| **W10 — [Skills](../glossary/skill.md) & progressive Offenlegung** | Schritt 7 | Katalog im Prompt, Körper auf Abruf; ein Chat statt vieler Bots; Learnings-Skill; Eval-Gate in CI. |
| **W11 — [Agent-Resources](../glossary/agent-resource.md) & Scope-Kaskade** | W10 | Ein Datentyp für Instructions, Skills, Memory, Profile, MCP-Konfig; Vererbung global → organisation → persönlich. |
| **W12 — Outbound-Interop (MCP-Server & A2A)** | W9 | Fremde Hosts rufen deine [Actions](../glossary/action.md); fremde Agenten beauftragen deine Runtime. |
| **W13 — UI-Kontext & Agent-Oberflächen** | Schritt 7 | Angedockt vs. Vollbild, `view_screen`/`navigate`, Selektions-Übergabe, selektive Modellwahl. |
| **W14 — Chat-Produktoberfläche** | Schritt 6 | Auswahlmodul: Chat-Verwaltung, **[Run-Inspector](../glossary/run-inspector.md)** (3 Stufen), Steuerung, Betriebsmeldungen — Funktionen einzeln wählbar anhand des [Funktionskatalogs](../reference/chat-feature-katalog.md). |
| **W15 — Runs mit der Entwickler-KI analysieren** | Schritt 3 | Cache-Klassen und Kostenabgleich im [Call](../glossary/call.md), strukturierte Leseausgabe mit stabilen Selektoren, abgeleitete Kennzahlen statt Rohpayloads, Präfix-Drift als CI-Test. |
| **W16 — Die Verbesserungsschleife bauen** | W10 | Rückmeldungen belegt erfassen (Resource + Version + `runId`), zu Mustern verdichten, mit einem Eval-Szenario belegen, mit Begründung auflösen. |

## Abhängigkeitsgraph

```mermaid
flowchart LR
  S1[1 Der eine Call] --> S2[2 Audit] --> S3[3 Modelle, Fehler, Geld] --> S4[4 LLM als Funktion] --> S5[5 Streaming] --> S6[6 Chatbot] --> S7[7 Tools & Loop] --> S8[8 Robustheit] --> S9[9 Mensch in der Schleife] --> S10[10 Autonomer Agent]
  S3 -.-> W1[W1 Admin-UI & Quotas]
  S8 -.-> W2[W2 Kontext-Management]
  S8 -.-> W3[W3 Attachments]
  S7 -.-> W4[W4 Generative UI]
  S7 -.-> W5[W5 MCP-Gateway]
  S7 -.-> W6[W6 Deklarative Agents]
  S8 -.-> W7[W7 Event-Bus & Policy]
  S8 -.-> W8[W8 Tiers & Sub-Agents]
  S7 -.-> W9[W9 Action-Parität]
  S7 -.-> W10[W10 Skills]
  W10 -.-> W11[W11 Agent-Resources]
  W9 -.-> W12[W12 Outbound-Interop]
  S7 -.-> W13[W13 UI-Kontext & Oberflächen]
  S6 -.-> W14[W14 Chat-Produktoberfläche]
  S3 -.-> W15[W15 Run-Analyse]
  W10 -.-> W16[W16 Verbesserungsschleife]
  W2 -.->|empfohlen vor| S10
```

## Wie die Konzepte auf den Weg verteilt sind

Damit nichts aus dem Blueprint verloren geht — die Zuordnung aller Kapitel:

| Blueprint-Kapitel | Wo auf dem Weg |
|---|---|
| 1 Prinzipien | verteilt; „Audit by default" ab S1/S2, „Alles ist ein [Run](../glossary/run.md) ≠ alles ist eine Loop" in S2/S8 |
| 2 Glossar | pro Schritt als „Neue Begriffe" |
| 3 Schichtenmodell | Modulgrenze ab S1, Schichten entstehen S6 ([Adapter](../glossary/adapter.md)) / S7 (Tools, Runtime); Shared Kernel in W7 |
| 4 LLM-Invocation | S1 (Kern), S3 (SPI, Fehler, Tiers-Struktur), S4 (Schema), S5 (Streaming, Thinking) |
| 5 Audit & Datenmodell | S2 (Kette), S3 (Kosten, Aggregation), S8 (Steps); AuthZ-Invarianten S2/S6, Quotas W1 |
| 6 Tools | S7 (Deskriptor, Flags, interne Tools), W5 (MCP) |
| 7 Agent-Runtime | S7 (Loop), S8 (Steps, Cancel, Reaper), S9 (Suspend), W6 (deklarativ), W8 (Delegation) |
| 8 Context & Memory | W2 (Prozessoren), S10 (Working Memory) |
| 9 Attachments | W3 |
| 10 Prompt Assembly | S6 (Instructions versioniert), S7 (Sektionen), S10 (Memory-Sektion) |
| 11 Events & Streaming | S5 (SSE minimal), S8 (Lifecycle), W7 (Bus, Policy, Reconnect-Vertrag) |
| 12 Chat-Adapter | S6 (+ `supersededBy` reserviert), S9 (Approval-UI), W3/W4 |
| 13 Background | S10 |
| 14 Verbesserungsschleife | W16 |
| 15 Vergleich | bewusst nicht Teil des Wegs — Referenzlektüre |
| 16 Checkliste | operationalisiert als „Stack-Entscheidungen" pro Schritt |
| 17 Gap-Analyse | Vorlage: Task 111 als reale Instanz |
| **v2.1-Ergänzungen** | Parität + Caller-Audit → W9 · Skills/Prompt-Katalog → W10 · Resources & Kaskade → W11 · MCP-Server/A2A → W12 · UI-Kontext & Oberflächen → W13 · **Chat-Funktionsumfang & Run-Inspector → W14** · Approval-Prädikat → S9 · Parallelität → S7 |
