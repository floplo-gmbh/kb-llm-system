---
id: guide:schritt-07
type: guide
title: Schritt 7 — Hände — Tools & die eigene Loop
description: Tool-Deskriptor mit vier Flags und die eigene while-Loop — die wichtigste
  Architekturlektion der Serie.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-06
- predicate: uses
  target: concept:untrusted-content-envelope
- predicate: uses
  target: concept:prompt-assembly-pipeline
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
schritt: 7
serie: LLM-System von Grund auf
voraussetzung: Schritt 6
blueprint-kapitel: 6, 7, 10
---

# Schritt 7 — Hände: Tools & die eigene Loop

## 1. Ausgangslage & Schmerz

Dein Chatbot ist ein Kopf ohne Hände: Er kann über deine Daten reden, aber nicht in ihnen suchen; er kennt das Datum aus dem Laufzeitkontext, aber keine Fakten von heute. Und die verlockende Abkürzung — „das Agent-SDK macht doch Tool-Loops" — ist genau die Falle, vor der [D-014](../decisions/D-014-loop-ownership.md) warnt: Eine geliehene Loop kann die Robustheit von Schritt 8/9 nie tragen.

## 2. Ziel dieses Schritts

Am Ende existiert die **Tool-Schicht** (Registry, Deskriptor mit allen vier Flags und dem Geltungsbereich, Tool-Kontext) und die **eigene while-Loop** in einer ersten Runtime — mit `maxSteps` als Abbruchbedingung und Tool-Ausführungen im Audit. Payoff: Der Bot beantwortet „Wie ist das Wetter in Nürnberg?" durch einen echten Tool-Aufruf — und du besitzt jede Zeile des Kontrollflusses.

## 3. Neue Begriffe

| Begriff | Bedeutung | Blueprint |
|---|---|---|
| [Tool](../glossary/tool.md) / Tool-Deskriptor | Fähigkeit + normalisierte Beschreibung mit 4 Flags | Kap. 6 |
| Geltungsbereich (`scope`) | was ein *Aufruf* anfasst — `reads`/`writes` aus den Argumenten | Kap. 6, 7 |
| Tool-Kontext | was jedes Tool bekommt: Mandant/User, [Run](../glossary/run.md), Idempotenz-Key, Event-Emitter | Kap. 6 |
| Loop / maxSteps | LLM ↔ Tools im Wechsel bis Stop-Bedingung | Kap. 7 |
| ToolResult | strukturiertes Ergebnis `{ content, attachments?, error? }` | Kap. 6 |

## 4. Architektur dieses Schritts

**a) Tool-Deskriptor — alle vier Flags ab Tag 1** (auch wenn heute nur zwei Konsumenten haben), dazu der Geltungsbereich:

```
{ key, description, parameterSchema,
  flags: { idempotent, critical, requiresApproval, returnsUntrustedContent },
  scope(args) → { reads: ["person:7"], writes: ["segment:S1"] },
  source: internal|mcp }
```

Interne Tools deklarieren sich **code-first** (Attribut/Decorator; Schema aus der Signatur abgeleitet — Signatur = Wahrheit); handgeschriebene Schemas nur als Override. `requiresApproval` wird in Schritt 9 konsumiert, `idempotent` in Schritt 8 — deklariert wird ehrlich ab heute.

**`scope` ist kein Flag, sondern eine Funktion der Argumente** und wird gleich unten in der Loop konsumiert. Sie beantwortet nicht „darf dieses Tool parallel laufen?", sondern „was fasst *dieser* Aufruf an?" — Schlüssel der Form `<typ>:<id>`, `<typ>:*` als Riegel über den ganzen Namensraum. Der Unterschied ist der ganze Punkt: `update_segment(S1)` und `update_segment(S2)` sind kein Konflikt, `update_segment(S1)` zweimal schon ([D-056](../decisions/D-056-parallelitaet-als-default.md)).

**b) Erste Tools:** ein Suchtool über deine Domäne (idempotent) und `web_fetch` oder `get_weather` (**`returnsUntrustedContent: true`**). Ergebnisse untrusted Tools werden in den [Daten-Envelope](../concepts/untrusted-content-envelope.md) verpackt; die zugehörige Standard-Instruktion wandert in die neue Tool-Doku-Sektion der Prompt Assembly.

**c) Die eigene Loop** — der Kern des Schritts, bewusst banal lesbar:

```
loop (bis maxSteps):
  result = stream(kontext + toolDeskriptoren)
  if result.finishReason != tool_calls: return result      // fertig
  alle result.toolCalls gleichzeitig starten                // Default ist parallel
    Ausnahme: zwei Calls, deren scope(args).writes sich
    schneiden, laufen nacheinander in Eingangsreihenfolge
  warten, bis alle fertig sind                             // Fehler => FAILED-Result zurück ans LLM
  kontext += (assistantToolCallMessage, toolResultMessages)
            // Ergebnis-Messages IMMER in Eingangsreihenfolge der tool_calls —
            // egal, welcher Call zuerst fertig wurde
maxSteps erreicht: FAILED(code=limit_reached)
```

Tool-Fehler gehen als FAILED-Result **zurück ans LLM** (Selbstkorrektur); Tools mit `critical: true` brechen stattdessen ab. Die Ergebnis-Messages einer Runde gehen **immer in der Eingangsreihenfolge der `tool_calls`** ans Modell — die Nebenläufigkeit ändert die Ausführungsreihenfolge, nie die Kontextreihenfolge. Wie viele der gestarteten Calls tatsächlich gleichzeitig durch ein Modell dürfen, entscheidet **nicht** die Loop, sondern ein Limiter an der Ressource: die Kappe des aufgerufenen Modells ([D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)). Die Loop startet, die Ressource bremst. Jede Tool-Ausführung wird als `LlmToolExecution` auditiert (Args + Result als Payload-Refs). Frontend: neuer Part-Typ `tool` (eingeklappt: Key + Status).

**d) Allowlist pro [Agent-Definition](../glossary/agent-definition.md):** `AgentDefinition.toolAllowlist` — der Bot bekommt nur seine Tools; die Tool-Doku-Sektion wird daraus generiert.

## 5. Datenmodell-Delta

Neu: `LlmToolExecution { id, runId, stepId? (reserviert), toolKey, source, argsRef, resultRef, idempotencyKey, error? }`. Erweitert: `AgentDefinition.toolAllowlist`, `AgentDefinition.maxSteps`; `ChatMessage.parts` um Typ `tool`.

## 6. Was du bewusst NICHT baust

- **Keine Step-Persistenz, kein Resume** → Schritt 8. Die Loop läuft heute im Speicher; crasht sie, ist der Run kaputt — *erlebbarer Schmerz mit Ansage*.
- **Kein Approval-Verhalten** → Schritt 9 (das Flag existiert schon).
- **Kein MCP** → W5. `source: mcp` ist im Deskriptor vorgesehen.
- **Kein adaptives Parallelitäts-Management** — Nebenläufigkeit selbst ist kein V2-Thema mehr, sie ist der Default: Die Loop startet alle Calls einer Runde und serialisiert nur bei Schreibkonflikt im Geltungsbereich ([D-056](../decisions/D-056-parallelitaet-als-default.md)), begrenzt wird an der Ressource ([D-055](../decisions/D-055-concurrency-kappe-pro-modell.md)). Was du heute *nicht* baust: adaptives Herunterregeln der Kappe bei 429 (bewusst vertagt, D-055) und irgendeinen Kanal, über den das Modell eine Reihenfolge innerhalb einer Runde verlangen könnte — den gibt es nicht, und er kommt auch nicht.
- **Keine Generative UI** → W4 (der Interception-Punkt in der Registry entsteht aber heute mit).

## 7. Stack-Entscheidungen

| Checkliste | Frage | Worauf es ankommt |
|---|---|---|
| #13 | Tool-Deklaration | Attribut-/Decorator-Mechanik der Zielsprache; Schema-Ableitung aus Signaturen (Typen → JSON-Schema). |
| #5 | Ausführungsmodell | Läuft die Loop im HTTP-Request (sync) oder im Worker? Beides plan-konform — sync ist der einfachere Start; die Runtime bleibt transport-agnostisch, damit der Wechsel später nur den [Caller](../glossary/caller.md) betrifft. |

## 8. Definition of Done — der manuelle Beweis

Im Chat: „Wie ist das Wetter in Nürnberg, und was heißt das für ein Grillfest?" → Tool-Part erscheint (get_weather, ✓), danach streamt die Antwort mit den echten Daten. `run:show` zeigt: [Call](../glossary/call.md) 1 (`finishReason=tool_calls`) → ToolExecution → Call 2 (`stop`), Kosten über alles summiert. Gegentest: Tool wirft absichtlich einen Fehler → das LLM erklärt das Problem, statt dass der Run platzt.

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| 7.1 | **Die Loop gehört dem eigenen Code** — keine SDK-Agent-/Tool-Loop-Nutzung | Import-Analyse: keine Agent-Loop-Klassen fremder SDKs im Kontrollfluss; die while-Schleife ist eigener, auffindbarer Code | ja |
| 7.2 | Tool-Calls kommen als Result (`finishReason=tool_calls`), nie als Callback aus L1 | Signatur-/Code-Analyse des Clients | ja |
| 7.3 | Deskriptor trägt alle vier Flags **und** `scope(args)`; interne Tools deklarieren code-first mit abgeleitetem Schema | Registry-Dump + Code-Inspektion | ja |
| 7.4 | Tools erhalten den Tool-Kontext (User/Mandant, Run, Idempotenz-Key, Event-Emitter) — **Datenzugriff wird über den Kontext gescopt, nie über das LLM** | Code-Inspektion eines Tools mit Datenzugriff | ja |
| 7.5 | Allowlist wirkt: nicht gelistete Tools sind für das LLM unsichtbar und nicht ausführbar | Testlauf: Aufruf eines fremden Tool-Keys → Fehler-Result, keine Ausführung | ja |
| 7.6 | Ergebnisse von Tools mit `returnsUntrustedContent` sind im gesendeten Kontext sichtbar als Daten-Envelope verpackt; die Standard-Instruktion steht in der Tool-Doku-Sektion | Payload-Inspektion | ja |
| 7.7 | Tool-Fehler → FAILED-Result ans LLM (Selbstkorrektur); `critical: true` bricht den Run ab | zwei Testläufe | ja |
| 7.8 | `maxSteps` greift → `FAILED(code=limit_reached)` | Testlauf mit maxSteps=1 und Tool-erzwingendem Prompt | ja |
| 7.9 | Jede Tool-Ausführung als `LlmToolExecution` mit Args-/Result-Payloads auditiert | `run:show` | ja |
| 7.10 | **Negativ:** kein `render_*`-/UI-Sonderpfad im ToolResult; kein Chat-Wissen in L2 | Typ- und Import-Analyse | ja |
| 7.11 | Calls einer Runde laufen gleichzeitig; nur bei überschneidenden `writes` nacheinander — und die Ergebnis-Messages stehen **immer** in Eingangsreihenfolge der `tool_calls` | Zwei Testläufe: (a) drei Aufrufe auf verschiedene IDs → überlappende Zeitstempel, (b) zwei Aufrufe auf dieselbe ID → disjunkte Zeitstempel; in beiden Fällen Kontext-Payload gegen die `tool_calls`-Reihenfolge prüfen | ja |

## 10. Entscheidungen dieses Schritts — und warum

**Die eigene Loop — die teuerste Lektion der Praxis, hier zum Einführungspreis.** Alles, was Schritt 8/9 ausmacht (Step-Grenzen, Cancel-Poll, Suspend vor Tool-Ausführung), braucht Kontrolle *zwischen* den Schleifendurchläufen. [D-014](../decisions/D-014-loop-ownership.md) dokumentiert, warum Dekorieren und Forken scheitern.

**Vier Flags ab Tag 1, zwei Konsumenten später.** Flags nachdeklarieren heißt: alle Tools noch mal anfassen, unter Zeitdruck, mit Rate-den-Zustand-Charakter („war send_email idempotent?"). Ehrliche Deklaration ist am billigsten, solange man das Tool gerade schreibt. Für `scope` gilt dasselbe, nur schärfer: Wer den Geltungsbereich später nachträgt, muss für jedes Tool erneut herausfinden, was es eigentlich anfasst.

**Parallel als Default, nicht als Ausbaustufe.** Die naheliegende Abkürzung — erst sequenziell, Nebenläufigkeit „später" — ist teurer, als sie aussieht: Sie erzieht dazu, Tools zu schreiben, die stillschweigend auf eine Reihenfolge bauen. Genau die fallen beim Umstellen um. Innerhalb einer Runde kann es ohnehin keine Datenabhängigkeit geben; das Modell setzt alle `tool_calls` ab, bevor es ein Ergebnis gesehen hat ([D-056](../decisions/D-056-parallelitaet-als-default.md)).

**Untrusted ab dem ersten Web-Tool.** Nicht erst mit MCP — Vertrauen ist eine Eigenschaft der Datenquelle ([D-016](../decisions/D-016-returns-untrusted-content.md)).

**Selbstkorrektur als Fehler-Default.** LLMs sind erstaunlich gut darin, aus einem Fehler-Result einen zweiten, besseren Versuch zu machen; ein Run-Abbruch bei jedem Tool-Schluckauf wäre Verschwendung. `critical` bleibt das Ventil für Tools, bei denen Weitermachen gefährlich wäre.

## 11. Blueprint-Verweise

| Thema | Blueprint |
|---|---|
| Deskriptor, Kontext, Fehlerverhalten, Envelope | Kap. 6 |
| Loop, maxSteps, Loop-Eigentümerschaft | Kap. 7 |
| Tool-Doku-Sektion | Kap. 10 |

## 12. Ausblick

Der Bot hat Hände — aber die Loop lebt nur im Speicher: Ein Deployment mitten im Lauf und der Run ist ein Zombie; der Stop-Button existiert nicht. **Schritt 8: Robustheit** zieht das Step-Modell ein — write-before-execute, Statusmaschine, Cancel, Reaper. Ab jetzt freigeschaltet: **W4 (Generative UI)**, **W5 (MCP)**, **W6 (Deklarative [Agents](../glossary/agent.md))**, **W9 (Action-Parität & [Exposure Flags](../glossary/exposure-flag.md))**, **W10 ([Skills](../glossary/skill.md) & progressive Offenlegung)** und **W13 (UI-Kontext & Agent-Oberflächen)**.
