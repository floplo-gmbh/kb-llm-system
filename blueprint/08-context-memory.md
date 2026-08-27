---
id: blueprint:kap-08
type: blueprint
title: Context Processors & Memory
description: Was zwischen den Steps mit dem Kontext passiert (Kompaktierung, Trimming)
  und welche Zustandsarten es über den Run hinaus gibt.
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:agent-resource-scoping
- predicate: defines
  target: term:agent-resource
- predicate: decided_in
  target: decision:D-033-resource-scope-kaskade
- predicate: decided_in
  target: decision:D-040-learnings-als-skill
- predicate: taught_in
  target: guide:modul-w11
- predicate: uses
  target: concept:context-compaction
- predicate: uses
  target: concept:working-memory-pattern
- predicate: decided_in
  target: decision:D-006-kompaktierung-artefakte-persistieren
- predicate: decided_in
  target: decision:D-018-injektion-beim-lesen
- predicate: decided_in
  target: decision:D-068-kontextbudget-konservativer-endpoint
- predicate: decided_in
  target: decision:D-070-erhaltungspflicht-kompaktierung
- predicate: depends_on
  target: blueprint:kap-04
- predicate: defines
  target: term:context-processor
- predicate: defines
  target: term:working-memory
- predicate: taught_in
  target: guide:modul-w2
- predicate: taught_in
  target: guide:schritt-10
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
source: llm-blueprint.md v2.9.0 (konsolidiert)
---

## 8. Context Processors & Memory

### Zweck
Was zwischen den Steps mit dem Kontext passiert (Kompaktierung, Trimming) und welche Zustandsarten es über den [Run](../glossary/run.md) hinaus gibt.

### Festgelegt
- **Prozessor-Pipeline mit einheitlichem Vertrag:** geordnete Liste pro [Agent-Definition](../glossary/agent-definition.md); jeder Prozessor implementiert `process(messages, budget, runContext) → messages`. Das `budget` liefert die Runtime: **die kleinste `contextLength` der zulässigen [Endpoints](../glossary/endpoint.md) minus einer Output-Reserve.** Zulässig heißt bei `routingMode: hard` die Pin-Liste, sonst die aktiven Endpoints des Modells im Katalog; bei Direktanbindung ist das schlicht der Modellwert. Ein Endpoint ohne eigene Angabe erbt den Modellwert — unbekannt ist nie unbegrenzt. Die Größe der Reserve ist Host-Sache (Kap. 16 #53, [D-068](../decisions/D-068-kontextbudget-konservativer-endpoint.md)).
- **V1-Standardbibliothek:** `TokenLimiter` (hartes Fenster, läuft immer als letzter), `ToolResultTrimmer` (kürzt Tool-Results älterer Runden — größter Kontextfresser), `HistoryCompactor` (LLM-Summarization). Die ersten beiden deterministisch und gratis; der Compactor ist ein Run auf `fast`-Tier.
- **Kompaktierung mit klaren Grenzen:** [Trigger](../glossary/trigger.md) per Token-Schwelle (Schwelle konfigurierbar, Kap. 16 #53); ältester Historienteil → persistiertes Summary-Artefakt (Kap. 7), ersetzt die Original-Messages.
- **Schutzzonen — nicht angefasst:** [System-Prompt](../glossary/system-prompt.md), aktuelle Runde, ursprünglicher Auftrag (erste User-Message). Drei adressierbare Textstücke, die der Prozessor identifiziert und unverändert durchreicht — ein [Agent](../glossary/agent.md) darf sein eigenes Ziel nicht wegkomprimieren.
- **Erhaltungspflicht — muss in der Zusammenfassung stehen:** der Stand der laufenden Aufgabe. Anders als eine Schutzzone ist das kein Textstück, das man stehen lässt, sondern ein Ergebnis, das der `HistoryCompactor` aus dem zusammengefassten Bereich herauslesen und in seiner Ausgabe führen muss. Eine Zusammenfassung, die „vier von zehn Posten erfasst" verliert, lässt den Agent von vorn anfangen. Die Erhaltungspflicht ist Teil des Compactor-Auftrags, nicht seiner Kür ([D-070](../decisions/D-070-erhaltungspflicht-kompaktierung.md)).
- **Wer sicher gehen muss, verlässt die Historie:** Zustand, dessen Verlust einen Run scheitern lässt, gehört nicht ausschließlich in den Verlauf. Er gehört ins [Working Memory](../glossary/working-memory.md) oder in ein Artefakt (Kap. 7) — beide überleben die Kompaktierung by design, weil sie nicht Teil der komprimierten Messages sind. Die Erhaltungspflicht ist die Rückfallebene für alles, was nicht ausgelagert wurde, nicht der Ersatz für das Auslagern ([D-070](../decisions/D-070-erhaltungspflicht-kompaktierung.md)).
- **Kompaktierung vs. Audit gelöst by design:** Der Payload-Writer persistiert den *tatsächlich gesendeten* (kompaktierten) Kontext; die Summary-Artefakte erklären dessen Entstehung. Kein Sonderfall.
- **Working Memory — Lesen implizit, Schreiben explizit:** JSON-Dokument pro `(agentDefinition, scopeType, scopeId)`, optional schema-validiert per Definition. Aktueller Stand wird von der Prompt Assembly (Kap. 10) als dynamische Sektion injiziert (Lesen kostet keinen [Step](../glossary/step.md)); Änderungen laufen über das dedizierte [Tool](../glossary/tool.md) `memory_update` (jede Änderung = auditierter Tool-Step).
- **Scoping als Konfiguration:** `scopeType ∈ {thread, user}`, Default `thread`; `user`-Scope (agent-übergreifende Erinnerung pro User) ist nur ein anderer Schlüssel, keine andere Architektur. Beides V1.
- **Vier Zustandsarten**, sauber getrennt: [Run State](../glossary/run-state.md) (→ Kap. 7), Working Memory (Thread-/User-gebunden), [Conversation History](../glossary/conversation-history.md) (→ Kap. 12), [Semantic Recall](../glossary/semantic-recall.md) (Tool, → Kap. 6).

**V2:** Automatische Memory-Extraktion (Observational Memory) — mächtig, aber unkontrolliert; explizites Schreiben deckt die Referenz-Use-Cases.


**Agent-Resources & Scope-Kaskade**

- **Ein Datentyp für alle anpassbaren Agent-Bestandteile:** `AgentResource { path, scope, owner?, content }`. [Instructions](../glossary/instructions.md), Skills, Kontextdateien, Sub-Agent-Profile, Memory und MCP-Konfigurationen unterscheiden sich nur im **Pfad** ([Resource-Scoping](../concepts/agent-resource-scoping.md), [D-033](../decisions/D-033-resource-scope-kaskade.md)).
- **Drei Scopes, Auflösung beim Lesen:** `global → organization → personal`; der spezifischste Scope gewinnt pro Pfad, nichts wird kopiert, die effektive Fassung ist anzeigbar. Maximal drei Ebenen.
- **Ein Skill-Verzeichnis ist ein Pfadpräfix:** Das Skill-Format des offenen Standards kennt Beidateien; `AgentResource` trägt genau eine `content`. Ein Skill besteht deshalb aus mehreren Ressourcen unter gemeinsamem Präfix (`skills/<name>/SKILL.md`, `skills/<name>/references/…`). Das Schema bleibt unverändert, und die Kaskade überschreibt auf Dateiebene statt ganz oder gar nicht ([D-051](../decisions/D-051-skill-format-offener-standard.md)).
- **Resources werden besser, nicht nur geladen:** Fehlschläge an einer Resource-Version werden belegt zurückgemeldet und aufgelöst — der Rückkanal steht in Kap. 14 ([Verbesserungsschleife](../concepts/improvement-loop.md)).
- **Kontext-Expansion ergänzt Kontext-Reduktion:** Die Prozessor-Pipeline kürzt (Kompaktierung); Skills laden bei Bedarf nach (Kap. 10). Beide Richtungen gehören zum Kontext-Management.
- **Memory zweigeteilt:** geteilte Lernpunkte (Team-Scope) und persönliches Memory (User-Scope) sind zwei Pfade derselben Kaskade. Wann geschrieben wird, regelt ein [Skill](../glossary/skill.md); wie geschrieben wird, bleibt der auditierte `memory_update`-Aufruf ([D-040](../decisions/D-040-learnings-als-skill.md)) — [D-018](../decisions/D-018-injektion-beim-lesen.md) bleibt unverändert gültig.
- **Verhältnis zur Versionierung:** Instructions bleiben versioniert und auditreferenziert; Datei-Seeding ([D-011](../decisions/D-011-datei-db-seeding.md)) befüllt künftig die **globale** Ebene der Kaskade.

### Decision Log
- **Injektion beim Lesen statt Read-Tool:** Ein Agent, der erst ein Tool braucht, um seinen eigenen Zustand zu kennen, verbrennt pro Run einen Step — und kleine Modelle vergessen den Aufruf. Schreiben bleibt Tool, weil Mutationen auditierbar sein müssen.
- **Compactor als Run auf `fast`:** Konsequenz aus „Alles ist ein Run" + ModelTier-Default für System-Tasks.
- **Schutzzonen der Kompaktierung:** Ziel-Verlust durch Selbst-Kompaktierung ist der klassische Long-Run-Bug; die erste User-Message ist der Anker.
- **Zwei Begriffe statt einer längeren Liste:** „Unantastbar" beschreibt eine Operation, die unterbleibt. Auf den Aufgabenfortschritt ist das nicht anwendbar — er ist über den zusammengefassten Bereich verteilt und existiert nach der Kompaktierung nur noch, wenn die Zusammenfassung ihn trägt. Eine vierte Zeile unter „unantastbar" hätte eine Regel erzeugt, die kein Prozessor erfüllen kann.
- **Konservativ statt genau beim Kontextbudget:** Bei einem Aggregator steht der bedienende [Endpoint](../glossary/endpoint.md) vor dem [Call](../glossary/call.md) nicht fest. Ein Budget, das für den größten zulässigen Endpoint stimmt, ist für den kleinsten ein Ausfall — und zwar einer, der erst im langen Chat auftritt. Früher zu kompaktieren kostet Geld, zu spät zu kompaktieren kostet die Antwort.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [improvement-loop](../concepts/improvement-loop.md) · [agent-resource-scoping](../concepts/agent-resource-scoping.md) · [context-compaction](../concepts/context-compaction.md) · [working-memory-pattern](../concepts/working-memory-pattern.md)

**Entscheidungen (Warum so?):** [D-006](../decisions/D-006-kompaktierung-artefakte-persistieren.md) · [D-018](../decisions/D-018-injektion-beim-lesen.md) · [D-033](../decisions/D-033-resource-scope-kaskade.md) · [D-040](../decisions/D-040-learnings-als-skill.md) · [D-068](../decisions/D-068-kontextbudget-konservativer-endpoint.md) · [D-070](../decisions/D-070-erhaltungspflicht-kompaktierung.md)

**Begriffe:** [agent-resource](../glossary/agent-resource.md) · [context-processor](../glossary/context-processor.md) · [working-memory](../glossary/working-memory.md)

**Im Guide:** [modul-w2](../guide/module/w2-kontext-management.md) · [schritt-10](../guide/schritt-10-autonomer-agent.md) · [W11](../guide/module/w11-agent-resources.md)
