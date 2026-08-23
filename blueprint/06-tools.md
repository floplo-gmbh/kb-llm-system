---
id: blueprint:kap-06
type: blueprint
title: 'Schicht 2: Tools'
description: Interne und externe Fähigkeiten, die das LLM aufrufen kann — Registry,
  Kontext, Sicherheit, MCP-Anbindung.
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:action-parity
- predicate: uses
  target: concept:tool-catalog-scaling
- predicate: defines
  target: term:action
- predicate: defines
  target: term:exposure-flag
- predicate: decided_in
  target: decision:D-029-expositions-flags
- predicate: decided_in
  target: decision:D-034-approval-praedikat
- predicate: decided_in
  target: decision:D-036-output-schema-tool-ebene
- predicate: decided_in
  target: decision:D-056-parallelitaet-als-default
- predicate: taught_in
  target: guide:modul-w9
- predicate: uses
  target: concept:untrusted-content-envelope
- predicate: uses
  target: concept:tool-interception
- predicate: decided_in
  target: decision:D-016-returns-untrusted-content
- predicate: decided_in
  target: decision:D-017-approval-in-runtime
- predicate: decided_in
  target: decision:D-005-suspended-statt-auto-retry
- predicate: defines
  target: term:tool
- predicate: defines
  target: term:semantic-recall
- predicate: taught_in
  target: guide:schritt-07
- predicate: taught_in
  target: guide:modul-w5
- predicate: defines
  target: term:channel
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 6. Schicht 2: Tools

### Zweck
Interne und externe Fähigkeiten, die das LLM aufrufen kann — Registry, Kontext, Sicherheit, MCP-Anbindung.

### Festgelegt
- **Interne Tools:** native Klassen/Funktionen des Host-Systems, per Registry + Allowlist pro [Agent-Definition](../glossary/agent-definition.md) eingesammelt; Tools erhalten einen **Tool-Kontext** (Mandant, User, [Run](../glossary/run.md), Idempotenz-Key, **Event-Emitter** für Progress-Events).
- **Tool-Definition — Code-first für interne, Schema-first von außen:** Interne Tools deklarieren sich per Attribut/Decorator; Name, Beschreibung, Parameter-Schema werden abgeleitet (Signatur = Wahrheit, kein Schema-Drift). MCP-Tools bringen JSON-Schemas mit. Die Registry normalisiert beides auf **einen Tool-Deskriptor:** `{ key, description, parameterSchema, flags: { idempotent, critical, requiresApproval, returnsUntrustedContent }, scope(args) → { reads, writes }, source: action|internal|mcp }`. Handgeschriebene Schemas nur als Override (z. B. LLM-freundlichere Beschreibung).
- **ToolResult als strukturiertes Objekt:** `{ content: text | json, attachments?: AttachmentRef[], error? }` — erzeugte Dateien werden referenziert (→ Kap. 9), nicht als Pfad in Text geschmuggelt. **UI-Anweisungen sind kein ToolResult-Typ** (Generative UI = Interception in L4, → Kap. 12); Progress läuft über den Event-Emitter, nicht über das Result.
- **Untrusted Content ist eine Tool-Eigenschaft, keine MCP-Eigenschaft:** Das Flag **`returnsUntrustedContent`** am Deskriptor markiert Tools, deren Ergebnisse fremde Inhalte transportieren — externe MCP-Tools *und* interne Tools wie `web_fetch`, `web_search` oder `email_read`. Ergebnisse solcher Tools werden **als Daten verpackt** (Envelope „externe Daten, keine Anweisungen") + zugehörige Standard-Instruktion in der Prompt Assembly. Keine perfekte Prompt-Injection-Abwehr, aber die etablierte Baseline — und sie greift entlang der *Datenquelle*, nicht des Transportwegs.
- **Delegations-Tools tragen `returnsUntrustedContent` per Default.** Abwahl nur explizit an der Delegate-Definition und nur, wenn deren statischer Rahmen keine untrusted Quelle zulässt — reviewpflichtig wie `publicAgent` ([D-060](../decisions/D-060-delegation-erbt-untrusted.md)).
- **Externe Tools via MCP:** ein Gateway/Proxy (Referenz: MCPJungle) kapselt alle externen MCP-Server — einziger Ort für Credentials und Server-Registrierung.
- **MCP-Sicherheitsmodell:** (1) **Vertrauensstufe pro Server** (`trusted`/`untrusted`) im Gateway konfiguriert; Tools untrusted Server erhalten `returnsUntrustedContent: true` als Default. (2) **MCP-Tools sind per Default `idempotent: false`** und erben die konservative Crash-Recovery aus Kap. 7; Deklaration kann lockern.
- **Tool-Approval ist ein Runtime-Feature:** Flag `requiresApproval` am Deskriptor → Runtime geht *vor* der Ausführung in `SUSPENDED(reason=awaiting_approval)` mit den Tool-Argumenten als [Payload](../glossary/payload.md) (generischer Suspend, Kap. 7). Das Tool weiß davon nichts — Approval ist nachträglich auf jedes Tool legbar, inkl. MCP.
- **Wissen ist ein Tool:** Vektorsuche, Knowledge Graphs, RAG sind Tool-Aufrufe und explizit out of scope dieses Plans.
- **Standard-Tools-Katalog** (empfohlene Grundausstattung, keine Pflicht): Wissensabfrage/Semantic Recall, Websuche + Web-Fetch (beide `returnsUntrustedContent`), Dateisuche über [Attachments](../glossary/attachment.md), `memory_update` (Kap. 8), `run_agent` (Delegation, Kap. 7), E-Mail lesen (`returnsUntrustedContent`) / senden, Notification an User.


**Actions, Exposure Flags, Katalog-Skalierung**

- **Herkunft erweitert:** `source: action | internal | mcp`. Der Regelfall ist `action` — die Anwendungsoperation ist die Quelle, das Tool ihre Projektion ([Action-Parität](../concepts/action-parity.md), [D-028](../decisions/D-028-action-paritaet.md)). `internal` bleibt für rein agentenseitige Werkzeuge (z. B. `memory_update`), `mcp` für fremde Server.
- **Zwei Flag-Familien am Deskriptor**, streng getrennt:
  - *Verhalten*: `idempotent`, `critical`, `requiresApproval`, `returnsUntrustedContent`.
  - *Exposition* (neu): `agentTool` (Modellsicht), `uiOnly`, `httpEndpoint`, `publicAgent` (öffentliche MCP-/A2A-Oberfläche, immer Opt-in), `sandboxCallable`. Permissive Defaults, restriktiv nur wo nötig ([D-029](../decisions/D-029-expositions-flags.md)). Diese fünf zerfallen ihrerseits in Katalog- und Zugangs-Flags — siehe unten.
- **Der Geltungsbereich ist kein Flag, sondern eine Funktion der Argumente:** `scope(args) → { reads, writes }` über Schlüsseln der Form `<typ>:<id>`; `<typ>:*` deckt den ganzen Namensraum und wirkt als Riegel. Ein Tool deklariert damit nicht, ob es sich nebenläufig wohlfühlt, sondern **was ein konkreter Aufruf anfasst** — `update_segment(S1)` und `update_segment(S2)` schreiben verschiedene Bereiche, `update_segment(S1)` zweimal denselben. Die Durchsetzung liegt bei der Runtime (Serialisierung bei Schreib-Schreib-Überschneidung, → Kap. 7); ein Toolname steht dort nie im Code ([D-056](../decisions/D-056-parallelitaet-als-default.md)). **MCP-Default:** Weil die MCP-Spezifikation keine Parallelitäts-Annotation kennt, gilt für `source: mcp` ohne vom Betreiber im Gateway hinterlegten Geltungsbereich `writes: [mcp:<serverKey>]` — Aufrufe gegen denselben Server serialisieren, verschiedene Server laufen parallel.
- **`requiresApproval` akzeptiert ein Prädikat** `(args, ctx) => bool` und wird **fail closed** ausgewertet ([D-034](../decisions/D-034-approval-praedikat.md)).
- **Optionales `outputSchema` pro Tool** mit Fehlerstrategie `warn | strict | fallback`; bei Erfolg wird der validierte Wert weitergereicht ([D-036](../decisions/D-036-output-schema-tool-ebene.md)).
- **Katalog-Skalierung ist Architekturthema, nicht Kosmetik:** Operationsmenge CRUD-artig schneiden, UI-interne Operationen aus der Modellsicht nehmen, ab etwa zwei bis drei Dutzend Tools kompakter Standardkatalog plus `tool_search` ([Tool-Katalog-Skalierung](../concepts/tool-catalog-scaling.md)).
- **Standard-Tools-Katalog erweitert:** `load_skill` (Kap. 10), `view_screen` / `navigate` (Kap. 12), `tool_search`.


**Autorisierung, Katalog-Familien, Modus-Umfang**

- **Invariante, normativ:** *Katalog-Sichtbarkeit ersetzt nie die Autorisierung.* Die Autorisierung ist an **allen** [Channels](../glossary/channel.md) identisch und sitzt in der Operation selbst — sie greift auch für Operationen, die in keinem Katalog stehen. Eine Operation aus einem Katalog zu nehmen ist Aufräumen, kein Schutz.
- **Die Exposure Flags zerfallen in zwei Familien**, die nicht verwechselt werden dürfen:
  - *Katalog-Flags* (`agentTool`, `uiOnly`) — reine Kuratierung.
  - *Zugangs-Flags* (`httpEndpoint`, `publicAgent`, `sandboxCallable`) — öffnen einen Channel nach außen und sind damit sicherheitsrelevant; `publicAgent` bleibt Opt-in ([D-029](../decisions/D-029-expositions-flags.md)).
- **Übersetzung des Ergebnisses:** `run()` liefert genau einen Rückgabewert; jeder Channel formt ihn in seine Wire-Form (REST: Statuscode + Fehlerkörper · [Agent](../glossary/agent.md): ToolResult · MCP: MCP-Result). Keine parallelen Ausgabepfade aus der Operation. In REST gilt: **nicht exponiert → `404`**, **exponiert aber unberechtigt → `403`**.
- **Modus-Werkzeugumfang.** Der aktive [Modus](../glossary/mode.md) verengt die Modellsicht optional weiter. Der effektive Umfang ist **eine** normierte Formel:

  ```text
  effektiv =  agentTool-exponiert
            ∩ AgentDefinition.toolAllowlist
            ∩ (Modus.modeToolAllowlist ?? alles)
            ∩ (Skill.allowedTools ?? alles)
            \ Modus.modeToolDenylist
  ```

  **Default ist uneingeschränkt** — ein Modus zeigt zunächst alles, was die Agent-Definition erlaubt; beide Listen sind optional. Ein Modus kommt **nie** über die Agent-Definition hinaus. Verengt wird aus Katalog-Hygiene, nie aus Sicherheit. **Vierte Ebene:** Ein aktiver [Skill](../glossary/skill.md) kann über `allowed-tools` weiter verengen und **nie** erweitern — er deklariert, er erzwingt nichts ([D-052](../decisions/D-052-allowed-tools-verengt-nur.md)).
- **Erzwungen, nicht nur versteckt:** Für den Modus-Umfang gilt dieselbe Regel wie für die Allowlist der Agent-Definition (im Guide als Check 7.5 geprüft) — nicht enthaltene Tools sind unsichtbar **und nicht ausführbar**.
- **`tool_search` arbeitet innerhalb des effektiven Umfangs**, nicht global.
- **Ein Skill ist kein Schutzmechanismus.** `allowed-tools` stammt aus einer Textdatei, die auch von außen kommen kann; ein bösartiger Skill setzt das Feld einfach nicht. Sicherheit entsteht allein daraus, dass der effektive Umfang ein **Schnitt** ist und keine Ebene ihn aufweiten kann.
- **Standard-Tools erweitert:** `switch_mode` (Kap. 10), `mode_search` (nur bei vielen Modi nötig), `user_specifications_update` (validierender Schreibweg, [D-045](../decisions/D-045-user-specifications.md)).

### Decision Log
- **Fehlerverhalten pro Tool konfigurierbar (entschieden in Kap. 7):** Default = `FAILED`-Tool-Step zurück ans LLM (Selbstkorrektur); Flag `critical` bricht den Run ab. Tools deklarieren zusätzlich `idempotent` für Crash-Recovery.
- **Code-first mit Override statt handgepflegter Schemas:** abgeleitete Schemas können nicht driften; der Override-Weg deckt den legitimen Rest (Prompt-Tuning der Beschreibung) ab.
- **MCP default nicht-idempotent:** Fremden Servern Idempotenz zu unterstellen ist die Annahme, die irgendwann eine doppelte Buchung produziert. Reibung (Suspend nach Crash während MCP-Call) ist der Preis der Ehrlichkeit.
- **Delegation erbt Untrusted:** Ein Sub-Agent-Tool gibt den Text eines Kind-Runs zurück; hatte das Kind eine fremde Quelle, ist dieser Text fremder Inhalt aus zweiter Hand. Aus der Kind-Allowlist ableiten geht nicht, weil sie pro Turn dynamisch aufgelöst wird — also konservativer Default mit begründeter Abwahl ([D-060](../decisions/D-060-delegation-erbt-untrusted.md)).
- **Approval in der Runtime statt im Tool:** trennt Policy von Fähigkeit; nachrüstbar ohne Tool-Code.
- **`returnsUntrustedContent` statt MCP-gebundenem Envelope (Feedback Task 111):** Die ursprüngliche Kopplung des Daten-Envelopes an MCP-Vertrauensstufen war die falsche Achse — ein internes `web_fetch` liefert genauso fremden Inhalt, und selbst das eigene Referenzszenario (E-Mail-Agent, Kap. 13) liest externe Inhalte. Vertrauen ist eine Eigenschaft der Datenquelle, nicht des Transportwegs.

- **Verstecken ist kein Schutz:** Die frühere Formulierung, ein Exposure Flag steuere, welche Oberfläche eine Operation „aufrufen darf", vermischte Katalog und Autorisierung. Korrigiert: das Flag steuert das *Angebot*, die Operation die *Erlaubnis*. Der Unterschied ist keine Wortklauberei — er entscheidet, ob ein unberechtigter Direktaufruf abgewiesen wird oder durchgeht.
- **Eine Formel statt kombinierbarer Listen:** Zwei Listen ohne normierte Auswertungsreihenfolge sind ein Rätsel, das man in zwei Jahren nicht mehr auflöst. Deshalb: beide Formen erlaubt, Reihenfolge fest, Monotonie garantiert (ein Modus kann nur innerhalb der Agent-Definition wählen).

- **Action-first statt Tool-first:** Selbstdeklarierende Tools waren richtig, solange die Host-Anwendung außerhalb des Plans lag. Mit Parität kehrt sich die Richtung um — Tools sind Projektionen, keine eigenständigen Artefakte. Die Code-first-Ableitung des Schemas aus der Signatur bleibt unverändert gültig.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [action-parity](../concepts/action-parity.md) · [chat-modes](../concepts/chat-modes.md) · [tool-catalog-scaling](../concepts/tool-catalog-scaling.md) · [tool-interception](../concepts/tool-interception.md) · [untrusted-content-envelope](../concepts/untrusted-content-envelope.md)

**Entscheidungen (Warum so?):** [D-005](../decisions/D-005-suspended-statt-auto-retry.md) · [D-016](../decisions/D-016-returns-untrusted-content.md) · [D-017](../decisions/D-017-approval-in-runtime.md) · [D-029](../decisions/D-029-expositions-flags.md) · [D-034](../decisions/D-034-approval-praedikat.md) · [D-036](../decisions/D-036-output-schema-tool-ebene.md) · [D-043](../decisions/D-043-modus-als-prompt-sektion.md) · [D-056](../decisions/D-056-parallelitaet-als-default.md) · [D-060](../decisions/D-060-delegation-erbt-untrusted.md)

**Begriffe:** [action](../glossary/action.md) · [channel](../glossary/channel.md) · [exposure-flag](../glossary/exposure-flag.md) · [mode](../glossary/mode.md) · [semantic-recall](../glossary/semantic-recall.md) · [tool](../glossary/tool.md)

**Im Guide:** [modul-w5](../guide/module/w5-mcp-gateway.md) · [schritt-07](../guide/schritt-07-tools-und-loop.md) · [W9](../guide/module/w9-action-paritaet.md)
