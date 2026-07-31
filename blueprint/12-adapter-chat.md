---
id: blueprint:kap-12
type: blueprint
title: 'Adapter A: Chat & Generative UI'
description: 'Der Chat-Adapter: Persistenz, HTTP-Verträge, Message-Parts, Generative
  UI und Frontend-Anforderungen.'
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: defines
  target: term:run-inspector
- predicate: decided_in
  target: decision:D-041-inspector-sichtbarkeitsstufen
- predicate: specified_in
  target: reference:chat-feature-katalog
- predicate: taught_in
  target: guide:modul-w14
- predicate: uses
  target: concept:ui-context-awareness
- predicate: decided_in
  target: decision:D-037-nutzer-modellwahl
- predicate: taught_in
  target: guide:modul-w13
- predicate: uses
  target: concept:tool-interception
- predicate: decided_in
  target: decision:D-019-edit-als-v2
- predicate: defines
  target: term:conversation-history
- predicate: defines
  target: term:adapter
- predicate: taught_in
  target: guide:schritt-06
- predicate: taught_in
  target: guide:schritt-09
- predicate: taught_in
  target: guide:modul-w4
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.0.0
---

## 12. Adapter A: Chat & Generative UI

### Zweck
Der Chat-Adapter: Persistenz, HTTP-Verträge, Message-Parts, Generative UI und Frontend-Anforderungen.

### Festgelegt
- Chat-Nachricht = Agent-Run; der Adapter liefert [Trigger](../glossary/trigger.md) (HTTP), Persistenz (Chat, Message mit `parts`) und Transport (SSE), nutzt aber die gemeinsame Runtime.
- **Parts als gemeinsame Domänensprache** zwischen Backend-Persistenz und Frontend-Rendering: `text`, `reasoning`, `tool`, `ui`, `file` (→ Kap. 9).
- **Generative UI über Stub-Tool-Interception:** LLM ruft `render_*`-Tools, Interceptor validiert Props gegen JSON-Schema, streamt `ui.*`-Events, gibt synthetisches Tool-Result zurück; UI-Komponenten-Registry mit Allowlist pro [Agent-Definition](../glossary/agent-definition.md); interaktiver Rückkanal (`chat.send`, Navigation, Host-Actions).
- **Historie → Kontext:** Der Adapter reicht die volle persistierte Historie durch — Fenster/Kompaktierung sind Runtime-Sache; Chat-Agent-Definitionen haben den `HistoryCompactor` per Default in der Prozessor-Pipeline (Kap. 8). Keine duplizierte Windowing-Logik im Adapter.
- **Titel-/Summary-Generierung = definierte Hintergrund-Runs** auf `fast`-Tier ([Topics](../glossary/topic.md) `chat_title`, `chat_summary`), getriggert nach erstem Austausch bzw. n Nachrichten — normaler Run-Pfad (Single-Invocation-Runs, Kap. 5), kein Sonderweg.
- **Regenerate V1, Edit V2:** Regenerate = neuer [Run](../glossary/run.md) von derselben User-Message, alte Assistant-Message erhält `supersededBy`. Edit erzeugt Konversations-Branching und bleibt V2; V1-Pflicht ist nur das `supersededBy`-/Revision-Feld am Message-Modell, damit Edit später additiv ist.
- **UI-Grundkatalog V1:** `actions`, `question` (Single-/Multi-Select), `form`, `chart`. Adapter-Pflicht (kein `render_*`-Tool): Standarddarstellung von `run.suspended(awaiting_approval)` mit Tool-Argumenten und Approve/Reject. Weitere Komponenten = Registry-Erweiterung, kein Plan-Thema.
- **Upload-UX:** [Attachments](../glossary/attachment.md) als Parts an der User-Message, Pipeline lazy (Kap. 9); Limits (Größe, Anzahl, Typen) pro Agent-Definition konfigurierbar.
- Frontend-Mindestanforderungen: Markdown-Streaming-Rendering, Part-Renderer-Registry, Fallback-Renderer, Draft-Handling, Statusmaschine (`ready/submitted/streaming/error`), Reconnect-Verhalten gemäß Mindestvertrag (Kap. 11).


#### Ergänzung v2.1 — Oberflächen, UI-Kontext, Modellwahl

- **Zwei gleichwertige Chat-Oberflächen:** **angedockt** (Seitenpanel neben der Anwendung, Standard für Arbeit *in* der App) und **Vollbild** (eigener Bereich, Standard für längere Vorgänge). Beide nutzen denselben Adapter, dieselben Runs und dieselbe Historie — der Wechsel darf keinen Kontext kosten.
- **UI-Kontext-Awareness als Pflichtpaar** ([Konzept](../concepts/ui-context-awareness.md)): `view_screen` liefert den aktuellen Navigations- und Datenzustand als Momentaufnahme; `navigate` schreibt einen **einmaligen** Navigationsbefehl, den die UI ausführt und verwirft. Dazu die Übergabe der aktuellen Selektion als Kontext-Part der nächsten Nachricht. Zustand wird **abgerufen, nicht injiziert** — er ändert sich innerhalb eines Runs.
- **Selektive Modellwahl durch den Nutzer:** Adapter und Nutzer dürfen [ModelRef](../glossary/model-ref.md)/Tier eines Runs als Override der Agent-Definition setzen, begrenzt auf die in der Definition erlaubten Tiers; das Audit hält Tier, aufgelösten ModelRef und Herkunft des Overrides fest ([D-037](../decisions/D-037-nutzer-modellwahl.md)). **[D-012](../decisions/D-012-keine-freie-modellwahl.md) bleibt unberührt:** Es gibt weiterhin kein [Tool](../glossary/tool.md) und keinen Parameter, mit dem das *Modell* sein Modell wählt.
- **Auflösungsreihenfolge Modellwahl:** Agent-Definition → Adapter/Session → Run-Override.
- **Datenschutz-Grenze:** Der Bildschirm-Snapshot ist zu scopen und zu filtern — alles Sichtbare kann Personenbezogenes enthalten, das nicht in jeden Prompt gehört.


#### Ergänzung v2.1 — Funktionsumfang der Oberfläche

Die Frontend-Mindestanforderungen oben beschreiben, *wie* gerendert wird. Welche **Funktionen** die Oberfläche hat, ist eine Produktentscheidung — der Plan schreibt sie nicht vor, verlangt aber, dass sie **bewusst getroffen** wird:

- **Verbindliche Frageliste:** Der [Funktionskatalog der Chat-Oberfläche](../reference/chat-feature-katalog.md) listet die Funktionen in sechs Gruppen (Darstellung, Chat-Verwaltung, Transparenz, Steuerung, Kontext/Ein- und Ausgabe, Betrieb) — jede einzeln implementierbar, jede mit einer Entscheidungsfrage. Vor dem Bauen wird jede Zeile mit *bauen / später / bewusst nicht* beantwortet; das Ergebnis ist ein Projektartefakt (analog Kap. 15).
- **Chat-Verwaltung:** Chat-Liste user-gescopt (AuthZ nach Kap. 5), automatischer Titel, Umbenennen, Löschen; Archivieren, Anheften, Suche und Export optional. **Regel zum Löschen:** Ein gelöschter Chat entfernt die Chat- und Message-*Sicht* — `LlmRun`, `LlmStep`, `LlmCall` und [Payloads](../glossary/payload.md) bleiben bestehen und unterliegen ausschließlich der Retention-Regel aus Kap. 5. Nutzeraktionen dürfen die Audit-Kette nicht brechen.
- **[Run-Inspector](../glossary/run-inspector.md) an der Nachricht:** eine Lese-Sicht auf die Audit-Kette am Ort der Antwort, in drei Sichtbarkeitsstufen (Zusammenfassung / Vorgangsdetails / Rohdaten). **Die Stufen und ihre Trennung legt der Plan fest; welche Rolle welche Stufe sieht, entscheidet der Host** ([D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md), Checkliste #27). Unverhandelbar: Stufe 3 ([System-Prompt](../glossary/system-prompt.md), rohe Payloads) ist eine eigene Berechtigung, und ihr Zugriff wird selbst auditiert.
- **Skill-Bedienung:** expliziter Aufruf (z. B. Slash-Kommando), Anzeige der in einer Antwort geladenen [Skills](../glossary/skill.md) und die Skill-Verwaltung sind **Oberflächenfunktionen** — die Mechanik liegt in Kap. 10 und W10/W11.
- **Der Stop-Knopf ist echt oder existiert nicht:** Er setzt das Cancel-Flag der Runtime; eine gekappte SSE-Verbindung ist kein Abbruch (Kap. 7).

### Decision Log
- **Volle Historie statt Adapter-Fenster:** Chat und Background altern über denselben Mechanismus (Kap. 8); zwei Windowing-Implementierungen wären Drift-Garantie.
- **Edit als V2:** Branching (mehrere Zweige, Invalidierung nachfolgender Nachrichten) ist UI- wie modellseitig teuer; Regenerate deckt den häufigsten Bedarf. Revision-Feld ab V1 hält den Weg offen.

- **Transparenz als Produktmerkmal (v2.1):** Ein System, dessen erstes Prinzip Auditierbarkeit ist, sollte sie dort zeigen, wo sie erlebt wird — an der Antwort. Die Stufung existiert, weil die AuthZ-Invariante aus Kap. 5 (Payload-Einsicht ist eigene Berechtigung) sonst über die UI umgangen würde.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [tool-interception](../concepts/tool-interception.md)

**Entscheidungen (Warum so?):** [D-019](../decisions/D-019-edit-als-v2.md)

**Begriffe:** [conversation-history](../glossary/conversation-history.md) · [adapter](../glossary/adapter.md)

**Im Guide:** [schritt-06](../guide/schritt-06-chatbot.md) · [schritt-09](../guide/schritt-09-mensch-in-der-schleife.md) · [modul-w4](../guide/module/w4-generative-ui.md)

**v2.1:** [ui-context-awareness](../concepts/ui-context-awareness.md) · [D-037](../decisions/D-037-nutzer-modellwahl.md) · [W13](../guide/module/w13-agent-oberflaechen.md)

**Oberfläche:** [Funktionskatalog](../reference/chat-feature-katalog.md) · [run-inspector](../glossary/run-inspector.md) · [D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md) · [W14](../guide/module/w14-chat-produktoberflaeche.md)
