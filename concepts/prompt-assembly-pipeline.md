---
id: concept:prompt-assembly-pipeline
type: concept
title: Prompt-Assembly-Pipeline
description: Wie aus versionierten Instructions und dynamischen Sektionen der tatsächlich
  gesendete System-Prompt entsteht.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:system-prompt
- predicate: defines
  target: term:instructions
- predicate: uses
  target: concept:chat-modes
- predicate: decided_in
  target: decision:D-044-cache-grenze
- predicate: decided_in
  target: decision:D-027-keine-template-engine
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Prompt-Assembly-Pipeline

**Problem:** „[System-Prompt](../glossary/system-prompt.md) vs. Instructions" verwirrt, solange man beides für Dinge hält. Es ist Komposition: Der gesendete System-Prompt *entsteht*.

**Mechanismus — normierte Sektionsreihenfolge mit stabilen Markern:**

1. **[Instructions](../glossary/instructions.md)** — statisch, DB-versioniert (ACTIVE/RETIRED), das Audit referenziert die Version. Enthält verbindlich den Hinweis, dass und wie der Modus gewechselt werden kann.
2. **[Modus](../glossary/mode.md)** — aktiver Schlüssel im Klartext plus Körper; genau einer ist aktiv ([Modi](./chat-modes.md)).
3. **Tool-/UI-Dokumentation** — generiert aus den Allowlists der [Agent-Definition](../glossary/agent-definition.md), verengt um den Modus-Umfang; enthält die Standard-Instruktion für [untrusted Tool-Ergebnisse](./untrusted-content-envelope.md).
4. **Skill-Katalog** — User-/Org-Skills, in jedem Modus verfügbar ([progressive Offenlegung](./progressive-disclosure.md)).
5. **[User Specifications](../glossary/user-specifications.md)** — Form-Vorgaben des Nutzers.
   → ***Cache-Grenze:*** alles darüber ändert sich nicht pro Turn.
6. **Working-Memory-Auszug** — injiziert ([D-018](../decisions/D-018-injektion-beim-lesen.md)).
7. **Laufzeitkontext** — Tagesdatum, User-Kontext.
8. **Session-/Run-Overrides.**

**Die Reihenfolge ist zugleich eine Stabilitätsordnung.** Provider-Caches greifen prefix-basiert — von vorn bis zur ersten Abweichung. Deshalb steht vor der Grenze nur, was sich *nicht pro Turn* ändert, und turn-volatile Werte wie Uhrzeit oder Position im Portal gehören gar nicht in den System-Prompt, sondern in eine späte Nachricht oder hinter ein [Tool](../glossary/tool.md) ([D-044](../decisions/D-044-cache-grenze.md)). Maßstab ist die Änderungsfrequenz, nicht die Wichtigkeit: [Working Memory](../glossary/working-memory.md) ändert sich nur bei `memory_update`, das Tagesdatum täglich — beides unkritisch.

Sektionen werden von **Code-Buildern** erzeugt — keine Template-Engine ([D-027](../decisions/D-027-keine-template-engine.md)). Deklarative [Agents](../glossary/agent.md): die Markdown-Prosa unter dem Frontmatter *ist* Sektion 1 (via Seeding, [D-011](../decisions/D-011-datei-db-seeding.md)).

**Garantie:** Jeder gesendete System-Prompt ist aus Audit-Sicht erklärbar: welche Instructions-Version, welcher Modus, welche dynamischen Sektionen, in welcher Reihenfolge.

**Prüfbar:** Zwei aufeinanderfolgende Turns ohne Modus- und Memory-Änderung müssen einen byte-identischen Prompt-Präfix bis zur Cache-Grenze erzeugen. Die [Payloads](../glossary/payload.md) liegen dank Kap. 5 ohnehin byte-exakt vor.
