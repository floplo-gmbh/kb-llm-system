---
id: guide:schritt-06
type: guide
title: Schritt 6 — Der Chatbot
description: Chat- und Message-Persistenz, versionierte Instructions, Historie als
  Kontext.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-05
- predicate: uses
  target: concept:prompt-assembly-pipeline
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
schritt: 6
serie: LLM-System von Grund auf
voraussetzung: Schritt 5
blueprint-kapitel: 10, 12
---

# Schritt 6 — Der Chatbot

## 1. Ausgangslage & Schmerz

Dein System streamt — aber es führt kein Gespräch. Jeder Aufruf beginnt bei null: keine Historie, keine Persona, kein „worüber sprachen wir gerade". Und ehrlich: Bis hierher war alles Infrastruktur. Jetzt kommt der Moment, für den du das gebaut hast — ein eigener Chatbot, durch deinen eigenen Stack, mit vollem Audit unter jeder Nachricht.

## 2. Ziel dieses Schritts

Am Ende existiert ein **Chat-Adapter**: `Chat`/`ChatMessage`-Persistenz, eine erste `AgentDefinition` mit versionierten Instructions, die Historie als Kontext, und ein Frontend, das Markdown streamt. Payoff: Du chattest mit deinem eigenen System — und `llm:run:show` erklärt jede Antwort bis aufs Byte.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| [Adapter](../glossary/adapter.md) | Konsument der (künftigen) Runtime — Chat ist der erste | Kap. 3 |
| [Agent-Definition](../glossary/agent-definition.md) | Konfiguration: Instructions-Referenz, [ModelRef](../glossary/model-ref.md), später Allowlists/Limits | Kap. 2 |
| [Instructions](../glossary/instructions.md) / [System-Prompt](../glossary/system-prompt.md) | versionierter Kern vs. komponiertes Endergebnis | Kap. 10 |
| [Thread](../glossary/thread.md) / [Conversation History](../glossary/conversation-history.md) | langlebiger Kontext / die persistierten Nachrichten | Kap. 2, 12 |
| Message-Parts | typisierte Bausteine einer Nachricht: `text`, `reasoning` (heute), `tool`/`ui`/`file` (später) | Kap. 12 |

## 4. Architektur dieses Schritts

**a) Chat-Modul (L4) — strikt oberhalb von Llm:**

```
Chat        { id, agentDefinitionKey, title?, userScope, createdAt }
ChatMessage { id, chatId, role, parts: [{type: text|reasoning, content}], supersededBy?, createdAt }
```

**b) `AgentDefinition` + `AgentInstructionsVersion`** (Agent-Modul, heute schmal): key, name, modelRef, Referenz auf die ACTIVE-Instructions-Version. Instructions sind DB-versioniert (ACTIVE/RETIRED, Content-Hash); der [Run](../glossary/run.md) auditiert, welche Version wirkte. *Bewusst noch ohne Loop, Allowlists, Limits — das wächst in Schritt 7/8.*

**c) Der Nachrichtenfluss:**

1. `POST /chats/{id}/messages` → User-Message persistieren, Run starten ([Topic](../glossary/topic.md) `chat_message`, [Subject](../glossary/subject.md) = Chat, `run.threadId` = Chat).
2. **Kontext bauen:** System-Prompt (siehe d) + volle Historie als Messages.
3. `stream()` → Deltas via SSE ans Frontend; parallel akkumuliert ein Collector die Parts.
4. `stream.completed` → Assistant-Message mit Parts persistieren, Run finalisieren.

**d) Prompt-Assembly, erste Ausbaustufe:** System-Prompt = Instructions-Sektion + Laufzeitkontext-Sektion (Datum, User) — mit **stabilen Sektions-Markern** ab heute. Die Pipeline ([Konzept](../concepts/prompt-assembly-pipeline.md)) wächst in Schritt 7 (Tool-Doku) und 10 (Memory) — die Marker machen das additiv.

**e) Frontend-Minimum:** Nachrichtenliste, Eingabe mit Draft-Handling, Statusmaschine `ready/submitted/streaming/error`, **Markdown-Streaming-Rendering** (progressiv, nicht erst am Ende), Reasoning-Part optional einklappbar.

**f) Titel-Generierung** als erster System-Task: nach dem ersten Austausch ein Single-Invocation-Run (Topic `chat_title`) — dein Schritt-4-Structured-Output in Miniatur.

## 5. Datenmodell-Delta

Neu: `Chat`, `ChatMessage` (mit `supersededBy?` — reserviert, [D-019](../decisions/D-019-edit-als-v2.md)), `AgentDefinition`, `AgentInstructionsVersion`. Erweitert: `LlmRun.threadId` wird jetzt gefüllt (FK auf Chat; das adapterübergreifende `AgentThread`-Entity folgt in Schritt 10).

## 6. Was du bewusst NICHT baust

- **Keine [Tools](../glossary/tool.md), keine Loop** → Schritt 7. Eine Nachricht = ein LLM-Call.
- **Kein Kontext-Fenster/Kompaktierung** → W2. Volle Historie — und ja, das kippt bei langen Chats: gewollter, erlebbarer Schmerz, der W2 motiviert.
- **Kein Regenerate/Edit** → Regenerate kommt mit W-Modulen/P3-Reife; heute nur das reservierte Feld.
- **Kein Multi-User-Berechtigungsmodell** → aber die Invariante gilt ab jetzt: Chats sind user-gescopt; jede Query filtert auf den Besitzer.

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #16 | Frontend-Stack | Markdown-Renderer, der mit unvollständigem Markdown während des Streams umgehen kann; Part-Renderer als Registry anlegen (wächst ab Schritt 7). |
| #17 | Autorisierung | Session-Scoping der Chats — wer sieht welchen Chat; jetzt festlegen, nicht nachrüsten. |

## 8. Definition of Done — der manuelle Beweis

Chat öffnen, „Merk dir: mein Projekt heißt Nordwind" senden, Antwort abwarten, dann „Wie heißt mein Projekt?" → korrekte Antwort aus der Historie. Der Chat hat nach dem ersten Austausch automatisch einen Titel. `llm:run:list --topic chat_message` zeigt beide Runs mit Kosten; `run:show` zeigt im Request-Payload die Sektions-Marker und die Historie.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 6.1 | Chat-Modul liegt oberhalb von Llm: nutzt ausschließlich `complete()`/`stream()`, keine Adapter-/Wire-Zugriffe | Import-Analyse | ja |
| 6.2 | `AgentDefinition` + versionierte Instructions existieren; der Run auditiert die gewirkte Version | Schema + `run:show` nach Testlauf | ja |
| 6.3 | Historie fließt vollständig in den Kontext; keine Fenster-Logik im Adapter | Payload-Inspektion eines späteren Turns; Code-Suche nach Slice/Limit-Logik im Adapter: keine Treffer | ja |
| 6.4 | System-Prompt trägt stabile Sektions-Marker (Instructions, Laufzeitkontext) | Payload-Inspektion | ja |
| 6.5 | Jede Chat-Nachricht = ein Run mit Topic `chat_message`, Subject und gefülltem `threadId` | DB-Prüfung nach Testlauf | ja |
| 6.6 | Assistant-Messages werden als Parts persistiert (`text`, `reasoning`) und beim Reload identisch gerendert | Testlauf + Seite neu laden | ja |
| 6.7 | `ChatMessage.supersededBy` existiert (NULL) | Schema-Inspektion | ja |
| 6.8 | Titel-Generierung läuft als eigener Run (Topic `chat_title`, Single-Invocation) | `run:list` nach erstem Austausch | ja |
| 6.9 | Chats sind user-gescopt; fremde Chat-IDs liefern 403/404 | Testaufruf mit fremder ID | ja |
| 6.10 | Frontend-Statusmaschine deckt `ready/submitted/streaming/error` ab; Fehler beenden den Streaming-Zustand sichtbar | Testlauf mit provoziertem Fehler | ja |

## 10. Entscheidungen dieses Schritts — und warum

**Volle Historie statt Adapter-Fenster.** Fensterung ist Runtime-/Prozessor-Sache (W2) — zwei Windowing-Implementierungen (Adapter *und* Prozessoren) wären Drift-Garantie. Der Preis: Lange Chats werden teuer und kippen irgendwann — die Serie lässt dich diesen Schmerz *erleben*, weil er der beste Lehrer für W2 ist.

**Instructions DB-versioniert ab dem ersten Bot.** Prompts ändern sich ständig; ohne Versionierung ist „warum antwortete er letzte Woche anders?" unbeantwortbar — und dein Audit referenziert sonst ins Leere. Das Seeding aus Dateien (W6) setzt später genau hier auf ([D-011](../decisions/D-011-datei-db-seeding.md)).

**Parts von Anfang an, obwohl es heute nur zwei gibt.** Die Alternative (Message = ein Textfeld) müsste in Schritt 7 (Tool-Parts) und W4 (UI-Parts) aufgebrochen werden — Message-Migrationen im laufenden Produkt sind die schmerzhaftesten.

**`threadId` als FK auf Chat, noch kein `AgentThread`.** Der frühe FK sichert die Rückverdrahtung (welcher Run gehört in welchen Chat) — das volle adapterübergreifende Thread-Entity braucht erst der Background-Adapter (Schritt 10). Bewusste Zwischenstufe.

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| Chat-Adapter, Parts, Frontend-Anforderungen | Kap. 12 |
| Instructions/Assembly | Kap. 10 |
| Thread, Agent-Definition | Kap. 2 |

## 12. Ausblick

Dein Chatbot redet — aber er kann nichts *tun*: keine Suche, kein Datenzugriff, keine Aktionen. **Schritt 7: Hände** gibt ihm Tools — und dir die wichtigste Architektur-Lektion der Serie: die eigene Loop. Ab jetzt freigeschaltet: **W14 (Chat-Produktoberfläche)** — der Funktionskatalog der Oberfläche braucht nichts als den Chat. Kontext-Management (W2), [Attachments](../glossary/attachment.md) (W3), [Skills](../glossary/skill.md) (W10) und Agent-Oberflächen (W13) hängen an Tools bzw. am Step-Modell und kommen nach Schritt 7 bzw. 8.
