---
id: blueprint:kap-10
type: blueprint
title: Prompt Assembly
description: Wie aus versionierten Instructions, dynamischen Sektionen und Overrides
  der tatsächlich gesendete System-Prompt entsteht.
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:progressive-disclosure
- predicate: defines
  target: term:skill
- predicate: decided_in
  target: decision:D-031-progressive-offenlegung
- predicate: taught_in
  target: guide:modul-w10
- predicate: uses
  target: concept:prompt-assembly-pipeline
- predicate: decided_in
  target: decision:D-027-keine-template-engine
- predicate: decided_in
  target: decision:D-011-datei-db-seeding
- predicate: defines
  target: term:instructions
- predicate: defines
  target: term:system-prompt
- predicate: defines
  target: term:mode
- predicate: defines
  target: term:user-specifications
- predicate: uses
  target: concept:chat-modes
- predicate: decided_in
  target: decision:D-043-modus-als-prompt-sektion
- predicate: decided_in
  target: decision:D-044-cache-grenze
- predicate: decided_in
  target: decision:D-045-user-specifications
- predicate: taught_in
  target: guide:schritt-06
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 10. Prompt Assembly

### Zweck
Wie aus versionierten Instructions, dynamischen Sektionen und Overrides der tatsächlich gesendete System-Prompt entsteht.

### Festgelegt

**Grundsatz**

- Der System-Prompt ist das **Ergebnis einer expliziten Kompositions-Pipeline**: Instructions (statisch, versioniert) + dynamische Sektionen + optionale Session-/Run-Overrides.
- Instructions sind **versioniert mit Status** (ACTIVE/RETIRED); der Audit hält fest, welche Version in einem [Run](../glossary/run.md) wirkte.
- **Keine Template-Engine:** Sektionen werden von Code gebaut (SectionBuilder-Muster), Instructions-Prosa bleibt Prosa; höchstens einfache Laufzeit-Variablen im Laufzeitkontext-Abschnitt.

**Sektionsreihenfolge, normiert**

| # | Sektion | Ändert sich |
|---|---|---|
| 1 | **Instructions** — Identität, Guardrails, Limits; **darin verbindlich** der Hinweis, dass und wie der Modus gewechselt und Wissen nachgeladen werden kann | nie |
| 2 | **[Modus](../glossary/mode.md)** — aktiver Schlüssel *im Klartext* + Körper + Verweise auf seine internen Skills | beim Wechsel |
| 3 | **Werkzeug-/UI-Dokumentation** — der effektive Umfang dieses Modus; enthält die Standard-Instruktion für `returnsUntrustedContent`-Tool-Ergebnisse (Kap. 6) | beim Wechsel |
| 4 | **Skill-Katalog** — User-/Org-Skills, in jedem Modus unverändert verfügbar | selten |
| 5 | **[User Specifications](../glossary/user-specifications.md)** — Form-Vorgaben des Nutzers | fast nie |
| — | ***Cache-Grenze*** | |
| 6 | **Working-Memory-Auszug** | bei `memory_update` |
| 7 | **Laufzeitkontext** — Tagesdatum, Nutzerkontext | täglich |
| 8 | **Session-/Run-Overrides** | frei |

- Jede Sektion hat einen **stabilen Marker** — für die Assembly wie für die Audit-Lesbarkeit.
- **Cache-Grenze verbindlich:** Vor der Grenze steht nur, was sich *nicht pro Turn* ändert. Turn-volatile Werte — Uhrzeit, Position im Portal — gehören **nicht in den System-Prompt**, sondern in eine späte Nachricht oder hinter ein [Tool](../glossary/tool.md) ([D-044](../decisions/D-044-cache-grenze.md)). Die Anbieter-Mechanik dazu steht in [Prompt Caching](../reference/prompt-caching.md).

**Modus**

- **Der aktive Modus steht als Schlüssel im Prompt**, nicht nur implizit über seinen Körper: ohne diese Angabe kann das Modell nicht wissen, wo es steht, und damit nicht sinnvoll wechseln. Der Wechsel läuft über `switch_mode` und ist ein auditierter Tool-Step wie `load_skill` ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)).
- **Genau ein Modus ist aktiv.** Der Default ist ein Modus wie jeder andere, markiert als Einstieg — es gibt keinen Zustand „kein Modus", keinen automatischen Rückfall und kein Modus-Ende.

**Skill-Katalog und Skill-Format**

- **Der Skill-Katalog enthält ausschließlich Name und Beschreibung** aller verfügbaren [Skills](../glossary/skill.md) — nie deren Körper ([Progressive Offenlegung](../concepts/progressive-disclosure.md), [D-031](../decisions/D-031-progressive-offenlegung.md)).
- **Die Beschreibung benennt die Auslösesituation**, nicht den Inhalt — sie ist der einzige Text, den das Modell vor seiner Entscheidung liest, und damit der eigentliche Schaltpunkt.
- **Ein Skill ist ein Verzeichnis**, nicht eine Datei: `SKILL.md` als Pflichtdatei plus optional `scripts/`, `references/`, `assets/` ([Format](../reference/agent-skills-format.md), [D-051](../decisions/D-051-skill-format-offener-standard.md)).
- **Das Laden hat drei Stufen:** Katalog (Name + Beschreibung, immer) → Körper (bei `load_skill`, Richtwert unter 5000 Tokens) → Beidateien (einzeln auf Abruf). Das Laden ist jeweils ein normaler, auditierter Schritt.
- **Eigene Felder liegen unter `metadata`.** Der Standard verbietet zusätzliche Top-Level-Schlüssel; Sichtbarkeit, Bindung, Modus-Schlüssel und Scope stehen deshalb verschachtelt. Andere Runtimes ignorieren den Block — derselbe Ordner bedient die Entwickler-KI und dieses System.
- **`allowed-tools` verengt den Werkzeugumfang und erweitert ihn nie** (Formel in Kap. 6, [D-052](../decisions/D-052-allowed-tools-verengt-nur.md)).
- **Sektionsquelle ist die Resource-Kaskade** (Kap. 8): Der Katalog listet die effektiven Skills aus globalem, organisatorischem und persönlichem Scope. Ein Skill-Verzeichnis ist dabei ein **Pfadpräfix** über mehreren [Agent-Resources](../glossary/agent-resource.md), kein einzelner Datensatz.

**User Specifications**

- **Eng begrenzt:** nur Form (Anrede, Ton, Sprache, Länge, Format). Geschrieben wird über ein validierendes Tool, nie durch Durchreichen von Freitext. Für den Instructions-Pfad gewinnt in der Resource-Kaskade der **globale** Scope — persönliche Anpassung läuft ausschließlich über diese Sektion ([D-045](../decisions/D-045-user-specifications.md)).

**Kataloge allgemein**

- **Ein Muster für alle drei Kataloge** (Werkzeuge, Skills, Modi): wenige Einträge → vollständig in der jeweiligen Sektion; viele → nur ein Hinweis plus Such-Tool (`tool_search`, `mode_search`). Die Schwelle ist eine Host-Entscheidung, das Muster nicht ([Tool-Katalog-Skalierung](../concepts/tool-catalog-scaling.md)).

**Abgrenzung, verbindlich**

Instructions gelten immer (Identität, Guardrails) · der Modus sagt, *in welcher Funktion* der [Agent](../glossary/agent.md) unterwegs ist (exklusiv) · Skills sind situatives Wissen (additiv) · User Specifications betreffen nur die Form · [Working Memory](../glossary/working-memory.md) ist Zustand. Ein Modus, der Identität, Guardrails oder Berechtigungen verschiebt, ist ein Verstoß gegen diese Schichtung. Vermischung bläht entweder den Prompt auf oder kostet Verlässlichkeit.

### Decision Log
- **Deklarative Markdown-Prosa = Instructions-Sektion (entschieden in Kap. 7):** Die Prosa unter dem Frontmatter wird per Seeding zur DB-versionierten Instructions-Version; keine Sonderbehandlung in der Assembly.
- **Builder statt Templating:** Eine Template-Sprache in Prompts ist eine zweite, schwer testbare Logikebene — Logik gehört in Builder, nicht in Strings.
- **Katalog statt Volltext:** Wissen dauerhaft im Prompt zu halten skaliert nicht — weder ökonomisch noch in der Aufmerksamkeit des Modells. Gestuftes Laden ist die einzige Variante, die viel Wissen mit kleinem Grundkontext verbindet.
- **Modus exklusiv statt Skill additiv:** Prozesswissen, das „jetzt und nur jetzt" gilt, lässt sich mit additiven Skills nicht ausdrücken — geladenes Wissen bleibt liegen und mischt sich mit dem nächsten Vorgang. Ein `eager`-Flag am Skill wäre die naheliegende Abkürzung gewesen und ist verworfen: es bricht die Kernzusage der progressiven Offenlegung und den Pflicht-Check W10.1. Was immer im Prompt stehen muss, ist Modus-Körper.
- **Reihenfolge ist Stabilitätsordnung:** Prompt-Caches greifen prefix-basiert. Die Sektionsordnung war schon richtig sortiert, aber nur mit Lesbarkeit begründet — die Cache-Grenze macht daraus eine Norm mit Kostenwirkung.
- **Skill-Format nicht selbst erfinden:** Ein eigenes Format hätte volle Freiheit gegeben und dieselbe Wissenseinheit zweimal nötig gemacht — einmal für die Entwickler-KI, einmal für die Laufzeit. Der offene Standard kostet verschachtelte Felder und spart einen zweiten Bestand.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [chat-modes](../concepts/chat-modes.md) · [progressive-disclosure](../concepts/progressive-disclosure.md) · [prompt-assembly-pipeline](../concepts/prompt-assembly-pipeline.md) · [tool-catalog-scaling](../concepts/tool-catalog-scaling.md)

**Entscheidungen (Warum so?):** [D-011](../decisions/D-011-datei-db-seeding.md) · [D-027](../decisions/D-027-keine-template-engine.md) · [D-031](../decisions/D-031-progressive-offenlegung.md) · [D-043](../decisions/D-043-modus-als-prompt-sektion.md) · [D-044](../decisions/D-044-cache-grenze.md) · [D-045](../decisions/D-045-user-specifications.md) · [D-051](../decisions/D-051-skill-format-offener-standard.md) · [D-052](../decisions/D-052-allowed-tools-verengt-nur.md)

**Begriffe:** [instructions](../glossary/instructions.md) · [mode](../glossary/mode.md) · [skill](../glossary/skill.md) · [system-prompt](../glossary/system-prompt.md) · [user-specifications](../glossary/user-specifications.md)

**Referenz:** [agent-skills-format](../reference/agent-skills-format.md) · [prompt-caching](../reference/prompt-caching.md)

**Im Guide:** [schritt-06](../guide/schritt-06-chatbot.md) · [schritt-07](../guide/schritt-07-tools-und-loop.md) · [W10](../guide/module/w10-skills.md)
