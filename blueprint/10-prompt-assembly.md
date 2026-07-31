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
source: llm-blueprint.md v2.0.0
---

## 10. Prompt Assembly

### Zweck
Wie aus versionierten Instructions, dynamischen Sektionen und Overrides der tatsächlich gesendete System-Prompt entsteht.

### Festgelegt
- System-Prompt ist das **Ergebnis einer expliziten Kompositions-Pipeline**: Instructions (statisch, versioniert) + dynamische Sektionen (Tool-/UI-Doku, Memory-Auszug, Datum/Laufzeitkontext) + optionale Session-/Run-Overrides.
- Instructions sind **versioniert mit Status** (ACTIVE/RETIRED); der Audit hält fest, welche Version in einem [Run](../glossary/run.md) wirkte.
- **Sektionsreihenfolge normiert** *(überholt durch v2.2 — siehe unten)*: Instructions → Tool-/UI-Dokumentation → [Working Memory](../glossary/working-memory.md) → Laufzeitkontext (Datum, User-Kontext) → Session-/Run-Overrides; stabile Sektions-Marker (auch für die Audit-Lesbarkeit). Die Standard-Instruktion für `returnsUntrustedContent`-Tool-Ergebnisse (Kap. 6) ist Teil der Tool-Dokumentations-Sektion.
- **Keine Template-Engine:** Sektionen werden von Code gebaut (SectionBuilder-Muster), Instructions-Prosa bleibt Prosa; höchstens einfache Laufzeit-Variablen im Laufzeitkontext-Abschnitt.


#### Ergänzung v2.1 — Skill-Katalog & progressive Offenlegung

- **Neue Sektion in der normierten Reihenfolge** *(überholt durch v2.2 — siehe unten)*: Instructions → Tool-/UI-Dokumentation → **Skill-Katalog** → Working Memory → Laufzeitkontext → Overrides.
- **Der Skill-Katalog enthält ausschließlich Name und Beschreibung** aller verfügbaren [Skills](../glossary/skill.md) — nie deren Körper. Der Körper wird über das Standard-Tool `load_skill` bei Bedarf nachgeladen; das Laden ist ein normaler, auditierter Schritt ([Progressive Offenlegung](../concepts/progressive-disclosure.md), [D-031](../decisions/D-031-progressive-offenlegung.md)).
- **Die Beschreibung benennt die Auslösesituation**, nicht den Inhalt — sie ist der einzige Text, den das Modell vor seiner Entscheidung liest, und damit der eigentliche Schaltpunkt.
- **Abgrenzung, verbindlich:** Instructions gelten immer (Identität, Guardrails) · Skills gelten situativ (Anleitung) · Working Memory ist Zustand. Vermischung bläht entweder den Prompt auf oder kostet Verlässlichkeit.
- **Sektionsquelle ist die Resource-Kaskade** (Kap. 8): Der Katalog listet die effektiven Skills aus globalem, organisatorischem und persönlichem Scope.


#### Ergänzung v2.2 — Modus, User Specifications, Cache-Grenze

**Sektionsreihenfolge neu normiert** — diese Tabelle **ersetzt** die Reihenfolgen aus v2.0 und v2.1 oben vollständig; bei Widerspruch gilt v2.2:

| # | Sektion | Ändert sich | |
|---|---|---|---|
| 1 | **Instructions** — Identität, Guardrails, Limits; **darin verbindlich** der Hinweis, dass und wie der Modus gewechselt und Wissen nachgeladen werden kann | nie | |
| 2 | **[Modus](../glossary/mode.md)** — aktiver Schlüssel *im Klartext* + Körper + Verweise auf seine internen Skills | beim Wechsel | ← neu |
| 3 | **Werkzeug-/UI-Dokumentation** — der effektive Umfang dieses Modus | beim Wechsel | |
| 4 | **Skill-Katalog** — User-/Org-Skills, in jedem Modus unverändert verfügbar | selten | |
| 5 | **[User Specifications](../glossary/user-specifications.md)** — Form-Vorgaben des Nutzers | fast nie | ← neu |
| — | ***Cache-Grenze*** | | ← neu |
| 6 | **Working-Memory-Auszug** | bei `memory_update` | |
| 7 | **Laufzeitkontext** — Tagesdatum, Nutzerkontext | täglich | |
| 8 | **Session-/Run-Overrides** | frei | |

- **Der aktive Modus steht als Schlüssel im Prompt**, nicht nur implizit über seinen Körper: ohne diese Angabe kann das Modell nicht wissen, wo es steht, und damit nicht sinnvoll wechseln. Der Wechsel läuft über `switch_mode` und ist ein auditierter Tool-Step wie `load_skill` ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)).
- **Genau ein Modus ist aktiv.** Der Default ist ein Modus wie jeder andere, markiert als Einstieg — es gibt keinen Zustand „kein Modus", keinen automatischen Rückfall und kein Modus-Ende.
- **Katalog-Muster, einheitlich für alle drei Kataloge** (Werkzeuge, Skills, Modi): wenige Einträge → vollständig in der jeweiligen Sektion; viele → nur ein Hinweis plus Such-Tool (`tool_search`, `mode_search`). Die Schwelle ist eine Host-Entscheidung, das Muster nicht ([Tool-Katalog-Skalierung](../concepts/tool-catalog-scaling.md)).
- **Cache-Grenze verbindlich:** Vor der Grenze steht nur, was sich *nicht pro Turn* ändert. Turn-volatile Werte — Uhrzeit, Position im Portal — gehören **nicht in den System-Prompt**, sondern in eine späte Nachricht oder hinter ein [Tool](../glossary/tool.md) ([D-044](../decisions/D-044-cache-grenze.md)).
- **User Specifications sind eng begrenzt:** nur Form (Anrede, Ton, Sprache, Länge, Format). Geschrieben wird über ein validierendes Tool, nie durch Durchreichen von Freitext. Für den Instructions-Pfad gewinnt in der Resource-Kaskade der **globale** Scope — persönliche Anpassung läuft ausschließlich über diese Sektion ([D-045](../decisions/D-045-user-specifications.md)).
- **Abgrenzung, verbindlich erweitert:** Instructions gelten immer · der Modus sagt, *in welcher Funktion* der [Agent](../glossary/agent.md) unterwegs ist (exklusiv) · Skills sind situatives Wissen (additiv) · User Specifications betreffen nur die Form · Working Memory ist Zustand. Ein Modus, der Identität, Guardrails oder Berechtigungen verschiebt, ist ein Verstoß gegen diese Schichtung.

### Decision Log
- **Deklarative Markdown-Prosa = Instructions-Sektion (entschieden in Kap. 7):** Die Prosa unter dem Frontmatter wird per Seeding zur DB-versionierten Instructions-Version; keine Sonderbehandlung in der Assembly.
- **Builder statt Templating:** Eine Template-Sprache in Prompts ist eine zweite, schwer testbare Logikebene — Logik gehört in Builder, nicht in Strings.

- **Modus exklusiv statt Skill additiv (v2.2):** Prozesswissen, das „jetzt und nur jetzt" gilt, lässt sich mit additiven Skills nicht ausdrücken — geladenes Wissen bleibt liegen und mischt sich mit dem nächsten Vorgang. Ein `eager`-Flag am Skill wäre die naheliegende Abkürzung gewesen und ist verworfen: es bricht die Kernzusage der progressiven Offenlegung und den Pflicht-Check W10.1. Was immer im Prompt stehen muss, ist Modus-Körper.
- **Reihenfolge ist Stabilitätsordnung (v2.2):** Prompt-Caches greifen prefix-basiert. Die Sektionsordnung war schon richtig sortiert, aber nur mit Lesbarkeit begründet — die Cache-Grenze macht daraus eine Norm mit Kostenwirkung.

- **Katalog statt Volltext (v2.1):** Wissen dauerhaft im Prompt zu halten skaliert nicht — weder ökonomisch noch in der Aufmerksamkeit des Modells. Zweistufiges Laden ist die einzige Variante, die viel Wissen mit kleinem Grundkontext verbindet.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [prompt-assembly-pipeline](../concepts/prompt-assembly-pipeline.md)

**Entscheidungen (Warum so?):** [D-027](../decisions/D-027-keine-template-engine.md) · [D-011](../decisions/D-011-datei-db-seeding.md)

**Begriffe:** [instructions](../glossary/instructions.md) · [system-prompt](../glossary/system-prompt.md)

**Im Guide:** [schritt-06](../guide/schritt-06-chatbot.md) · [schritt-07](../guide/schritt-07-tools-und-loop.md)

**v2.1:** [progressive-disclosure](../concepts/progressive-disclosure.md) · [skill](../glossary/skill.md) · [D-031](../decisions/D-031-progressive-offenlegung.md) · [W10](../guide/module/w10-skills.md)

**v2.2:** [chat-modes](../concepts/chat-modes.md) · [mode](../glossary/mode.md) · [user-specifications](../glossary/user-specifications.md) · [D-043](../decisions/D-043-modus-als-prompt-sektion.md) · [D-044](../decisions/D-044-cache-grenze.md) · [D-045](../decisions/D-045-user-specifications.md)
