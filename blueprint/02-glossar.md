---
id: blueprint:kap-02
type: blueprint
title: Glossar
description: Kanonisches Vokabular.
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: defines
  target: term:action
- predicate: defines
  target: term:skill
- predicate: defines
  target: term:agent-resource
- predicate: defines
  target: term:agent-team
- predicate: defines
  target: term:exposure-flag
- predicate: defines
  target: term:caller
- predicate: defines
  target: term:invocation
- predicate: defines
  target: term:call
- predicate: defines
  target: term:step
- predicate: defines
  target: term:run
- predicate: defines
  target: term:thread
- predicate: defines
  target: term:trigger
- predicate: defines
  target: term:agent
- predicate: defines
  target: term:workflow
- predicate: defines
  target: term:agent-definition
- predicate: defines
  target: term:instructions
- predicate: defines
  target: term:system-prompt
- predicate: defines
  target: term:model-ref
- predicate: defines
  target: term:model-tier
- predicate: defines
  target: term:endpoint
- predicate: defines
  target: term:quantization
- predicate: defines
  target: term:provider
- predicate: defines
  target: term:topic
- predicate: defines
  target: term:subject
- predicate: defines
  target: term:tool
- predicate: defines
  target: term:attachment
- predicate: defines
  target: term:adapter
- predicate: defines
  target: term:run-state
- predicate: defines
  target: term:working-memory
- predicate: defines
  target: term:conversation-history
- predicate: defines
  target: term:semantic-recall
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 2. Glossar

### Zweck
Kanonisches Vokabular. Jeder Begriff hat genau eine Bedeutung; alle Kapitel referenzieren dieses Glossar.

### Festgelegt

**Ausführungsbegriffe:**

| Begriff | Definition |
|---|---|
| **[Invocation](../glossary/invocation.md)** | Ein einzelner Aufruf der LLM-Completion-Funktion. Rein technisch, zustandslos. |
| **[Call](../glossary/call.md)** | Ein Provider-HTTP-Roundtrip. Meist 1:1 zur Invocation; Retries erzeugen mehrere Calls pro Invocation. |
| **[Step](../glossary/step.md)** | Atomare Einheit der Agent-Loop und **Resume-Grenze**. Entweder *LLM-Step* (Invocation + Ergebnis) oder *Tool-Step* (Tool-Ausführung + Ergebnis). |
| **[Run](../glossary/run.md)** | Logischer Vorgang mit [Topic](../glossary/topic.md), [Subject](../glossary/subject.md), Status, Token-/Kostensummen. Runtime-Runs bestehen aus einer geordneten Folge von Steps; Single-Invocation-Runs aus direkten Calls (→ Kap. 5/7). |
| **[Thread](../glossary/thread.md)** | Langlebiger, **adapterübergreifender** Kontext, in dem Runs stattfinden. Im Chat-Adapter = der Chat; bei Background-Agents = die Agent-Instanz über Zeit. [Working Memory](../glossary/working-memory.md) hängt am Thread, nicht am Run. |
| **[Trigger](../glossary/trigger.md)** | Auslöser eines Runs: HTTP (Chat), Cron/Schedule, Event, manuell (API/CLI). |

**Definitionsbegriffe:**

| Begriff | Definition |
|---|---|
| **[Agent-Definition](../glossary/agent-definition.md)** | Konfiguration eines Agents: Instructions-Referenz, [ModelRef](../glossary/model-ref.md), Tool-/UI-Allowlists, Limits, [Context Processors](../glossary/context-processor.md), ab v2.2 `defaultModeKey` und `modeSwitch`. Ersetzt „Chatbot" im Kernvokabular; der Chat-Adapter referenziert eine Agent-Definition und ergänzt chat-spezifische Konfiguration. |
| **[Agent](../glossary/agent.md)** | Ausführungsform, bei der das **LLM den Kontrollfluss entscheidet** (Tool-Wahl, Iteration bis Stop-Bedingung). |
| **[Workflow](../glossary/workflow.md)** | Ausführungsform, bei der **Code den Kontrollfluss entscheidet**; das LLM ist ein Step darin. (V2 — Schnittstelle in V1 definiert, → Kap. 3.) |
| **[Instructions](../glossary/instructions.md)** | Statischer, versionierter Prompt-Kern einer Agent-Definition (Status ACTIVE/RETIRED). |
| **[System-Prompt](../glossary/system-prompt.md)** | Komponiertes Endergebnis der Prompt-Assembly-Pipeline (→ Kap. 10): Instructions + dynamische Sektionen + Overrides. |
| **[ModelRef](../glossary/model-ref.md)** | Wertobjekt `(providerKey, modelId)` — macht „Modellwahl" zu einem präzisen Begriff. |
| **[ModelTier](../glossary/model-tier.md)** | Semantischer Modell-Alias (`fast`, `standard`, `reasoning`), vom Modellkatalog zur Laufzeit in einen ModelRef aufgelöst; überall erlaubt, wo ein ModelRef erwartet wird. Audit loggt Tier **und** aufgelösten ModelRef. |
| **[Endpoint](../glossary/endpoint.md)** | Die konkrete, vom Provider bediente Ausführungsstelle eines Modells — bei Aggregatoren der Upstream-Anbieter samt Variante und Region, bei Direktanbindung meist implizit. ModelRef benennt, *was angefordert wurde*; der Endpoint benennt, *wer tatsächlich bedient hat*. |
| **[Quantization](../glossary/quantization.md)** | Präzision der Modellgewichte an einem Endpoint — eine eigene Achse, die nicht verlässlich im Endpoint-Slug steckt und sich ohne Slug-Änderung ändern kann. |
| **[Provider](../glossary/provider.md) / Model / [Pricing](../glossary/pricing.md)** | Anbieter eines LLM-Endpunkts / konkrete Modell-ID mit Capability-Flags / zeitlich versionierte Preiszeile. |
| **[Topic](../glossary/topic.md) / [Subject](../glossary/subject.md)** | Pflicht-Klassifikator „warum existiert der Run" / polymorphe Verknüpfung „womit hängt er fachlich zusammen". |
| **[Tool](../glossary/tool.md)** | Vom LLM aufrufbare Fähigkeit; intern (native Klasse/Funktion) oder extern (MCP via Gateway). |
| **[Attachment](../glossary/attachment.md)** | Datei als Input oder Output eines Runs (Bild, PDF, Audio, Text, …); First-Class-Konzept (→ Kap. 9). |
| **[Adapter](../glossary/adapter.md)** | Konsument der Agent-Runtime: Chat, Background/Cron, Orchestrator, CLI. |
| **[Channel](../glossary/channel.md)** *(Kanal, v2.2)* | Der Weg, über den eine Action ausgelöst wird: `frontend`, `tool`, `http`, `cli`, `mcp`, `a2a`, `system`. Die UI ist *ein* Channel, nicht das Gegenstück zu ihnen. **Caller** ist derselbe Wert als Auditfeld (→ Kap. 5, 6). |
| **[Mode](../glossary/mode.md)** *([Modus](../glossary/mode.md), v2.2)* | Die aktuell aktive Funktion eines Chats als eigene Prompt-Sektion — **genau einer ist aktiv**, der nächste ersetzt ihn; zustandslos. Abzugrenzen vom Skill, der additiv ist (→ Kap. 10). |
| **[User Specifications](../glossary/user-specifications.md)** *(Nutzervorgaben, v2.2)* | Vom Nutzer gesetzte Vorgaben zur **Form** (Anrede, Ton, Sprache, Länge) als eigene Prompt-Sektion; ergänzt die Instructions, überschreibt sie nie (→ Kap. 10). |

**Zustandsbegriffe:**

| Begriff | Definition |
|---|---|
| **[Run State](../glossary/run-state.md)** | Technischer Ausführungszustand (Steps); gehört der Runtime (→ Kap. 7). |
| **[Working Memory](../glossary/working-memory.md)** | Fachlicher, agent-sichtbarer Zustand; vom Agent les-/schreibbar; lebt am Thread, überlebt Runs. |
| **[Conversation History](../glossary/conversation-history.md)** | Chat-Adapter-Konzept (→ Kap. 12). |
| **[Semantic Recall](../glossary/semantic-recall.md)** | Wiederfinden relevanter älterer Informationen per Embedding-Suche — ein Tool, out of scope (→ Kap. 6, Standard-Tools). |


**Parität, Skills, Resources**

| Begriff | Definition |
|---|---|
| **[Action](../glossary/action.md)** | Eine Operation der Host-Anwendung mit Schema und Implementierung, **einmal** definiert und von UI, Agent, HTTP, MCP und CLI konsumiert. Die Action ist die Quelle, das **Tool** ihre Projektion. |
| **[Exposure Flag](../glossary/exposure-flag.md)** | Flag am Deskriptor, das steuert, *an welchen Channels* eine Operation **angeboten** wird — nicht, wer sie aufrufen darf. Getrennt von den Verhaltens-Flags, die steuern, *wie* sie sich verhält. Zwei Familien: Katalog-Flags (Kuratierung) und Zugangs-Flags (sicherheitsrelevant), → Kap. 6. |
| **[Caller](../glossary/caller.md)** | Der auslösende [Channel](../glossary/channel.md) eines Ausführungssatzes: `frontend`, `tool`, `http`, `cli`, `mcp`, `a2a`, `system`. Pflichtfeld im Audit. |
| **[Skill](../glossary/skill.md)** | Abrufbare Wissenseinheit (Frontmatter `name` + `description`, Anleitungs-Körper). Im System-Prompt steht dauerhaft nur der Katalogeintrag; der Körper wird bei Bedarf geladen. |
| **[Agent-Resource](../glossary/agent-resource.md)** | Gemeinsamer Datentyp aller anpassbaren Agent-Bestandteile: `{ path, scope, owner?, content }`. Der Pfad bestimmt die Verwendung, der Scope die Vererbung. |
| **[Agent-Team](../glossary/agent-team.md)** | Menge benannter Sub-Agent-Profile mit Rolle und Beschreibung — die Authoring-Schicht über der Delegation. |

### Decision Log
- **„Step" statt „Turn"/„Round":** „Turn" ist im Chat belegt (User-/Assistant-Turn); „Round" fasst LLM+Tools zu einem Paket zusammen — die Resume-Grenze muss aber *zwischen* LLM-Antwort und Tool-Ausführung liegen können (Crash-Fall).
- **„Thread" adapterübergreifend:** Working Memory braucht einen run-übergreifenden Anker; ohne Thread könnte sich ein Cron-Agent zwischen zwei Läufen nichts merken.
- **„Chatbot" aus dem Kernvokabular gestrichen:** Es gibt nur Agent-Definitionen; Chat ist ein Adapter.
- **Invocation ≠ Call:** Retries machen aus einer Invocation mehrere Calls; die Trennung hält das Audit präzise.

### Verknüpfte Knoten

**Begriffe:** [`glossary/`](../glossary/) · [action](../glossary/action.md) · [agent-resource](../glossary/agent-resource.md) · [agent-team](../glossary/agent-team.md) · [caller](../glossary/caller.md) · [exposure-flag](../glossary/exposure-flag.md) · [skill](../glossary/skill.md)
