---
id: concept:progressive-disclosure
type: concept
title: Progressive Offenlegung — Skills
description: 'Skill-Katalog dauerhaft im Prompt, Skill-Körper auf Abruf: Kontext-Expansion
  als Gegenstück zur Kompaktierung.'
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:skill
- predicate: uses
  target: concept:prompt-assembly-pipeline
- predicate: decided_in
  target: decision:D-031-progressive-offenlegung
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
- predicate: uses
  target: concept:chat-modes
- predicate: uses
  target: concept:progressive-materialization
- predicate: decided_in
  target: decision:D-051-skill-format-offener-standard
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# Progressive Offenlegung — Skills

**Problem:** Ein [Agent](../glossary/agent.md) soll viel wissen (Domänenregeln, [Workflows](../glossary/workflow.md), Formatvorgaben) — aber alles dauerhaft in den [System-Prompt](../glossary/system-prompt.md) zu schreiben, kostet in *jedem* Turn Tokens, verwässert die Aufmerksamkeit des Modells und zwingt in der Praxis zu einem Bot pro Anwendungsfall. Die [Kompaktierung](./context-compaction.md) löst das nicht: Sie ist Kontext-*Reduktion*, hier fehlt Kontext-*Expansion*.

**Mechanismus — dreistufiges Laden:**

1. Jeder [Skill](../glossary/skill.md) ist ein **Verzeichnis** mit `SKILL.md` (Frontmatter `name`, `description`, Anleitungs-Körper) und optionalem Beiwerk in `scripts/`, `references/`, `assets/`.
2. **Dauerhaft im Prompt steht nur der Katalog** — Name und Beschreibung aller verfügbaren Skills, als eigene Sektion der [Prompt Assembly](./prompt-assembly-pipeline.md). Das ist billig und skaliert auf Dutzende Skills.
3. **Der Körper wird bei Bedarf geladen** — über ein Standard-Tool (`load_skill`) oder eine explizite Nutzer-Anweisung. Das Laden ist ein normaler, auditierter Schritt. Richtwert: unter 5000 Tokens.
4. **Die Beidateien werden einzeln auf Abruf gelesen** — Referenzmaterial und Skripte gehen nie geschlossen in den Kontext. Diese dritte Stufe ist der Grund, warum ein Skill umfangreiches Nachschlagematerial mitbringen darf, ohne den Körper zu sprengen.

Die drei Stufen haben stark verschiedene Budgets: Metadaten ~100 Tokens **je Skill und immer**, Körper einmalig bei Aktivierung, Beidateien nur, wenn der Agent sie tatsächlich braucht.

**Die Beschreibung ist der eigentliche Schaltpunkt:** Sie ist der einzige Text, den das Modell liest, bevor es entscheidet. Sie muss die *Auslösesituation* benennen („wenn der Nutzer eine Projekt-CSV hochlädt"), nicht den Inhalt zusammenfassen.

**Konsequenz fürs Produktdesign — ein Chat statt vieler Bots:** Wenn Wissen und Tool-Sichtbarkeit pro Turn dynamisch aufgelöst werden, braucht es keinen separaten Bot je Anwendungsfall mehr ([D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md)). Das ist der spürbarste Produktunterschied dieses Musters. Die **gröbere Körnung** dazu ist der [Modus](./chat-modes.md): Skills sind additiv, Modi exklusiv — beides greift ineinander, keines ersetzt das andere.

**Scope-Feld:** Skills können auf Laufzeit-Agent, Entwickler-Agent oder beide beschränkt werden — dasselbe Verzeichnis, verschiedene Konsumenten. Weil das Format ein [offener Standard](../reference/agent-skills-format.md) ist, gilt das auch produktübergreifend: derselbe Ordner bedient die Entwickler-KI und dieses System ([D-051](../decisions/D-051-skill-format-offener-standard.md)).

**Eigene Felder gehören unter `metadata`:** Der Standard lässt außer `name`, `description`, `license`, `allowed-tools`, `metadata` und `compatibility` keine Top-Level-Schlüssel zu — die Achsen und das Scope-Feld dieses Plans stehen deshalb verschachtelt. `allowed-tools` darf den Werkzeugumfang ausschließlich **verengen** ([D-052](../decisions/D-052-allowed-tools-verengt-nur.md)); ein Skill ist eine Textdatei und erzwingt nichts.

**Zwei unabhängige Achsen:** Nicht jeder Skill gehört dem Nutzer, und nicht jeder interne Skill gehört einem [Modus](../glossary/mode.md). Deshalb zwei Felder, nicht eines:

| | `global` (immer verfügbar) | `modus-gebunden` (nur bei aktivem Modus) |
|---|---|---|
| **intern** — nicht im Nutzerkatalog, für den Nutzer nicht einsehbar | Standardverhalten für jeden Agenten | Prozesswissen eines [Modus](./chat-modes.md) |
| **User/Org** — sichtbar und verwaltbar ([Resource-Kaskade](./agent-resource-scoping.md)) | die regulären Skills | — (nicht sinnvoll) |

Sichtbarkeit ist damit **nicht** dasselbe wie Scope: die Kaskade regelt, wer *überschreiben* darf, das Interne-Flag, wer *sehen* darf. Interne Skills erscheinen nicht im Skill-Katalog des Prompts und nicht in der Skill-Verwaltung; sie werden aus den Instructions oder aus dem Modus-Körper heraus benannt und dann geladen.

**Kein `eager`:** Ein Flag „dieser Skill gehört sofort vollständig in den Prompt" wurde erwogen und verworfen — es bricht genau die Zusage dieses Musters und den Pflicht-Check W10.1. Was immer präsent sein muss, ist Modus-Körper, nicht Skill ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)).

**Abgrenzung:** [Instructions](../glossary/instructions.md) gelten *immer* (Identität, Guardrails). Skills gelten *situativ* (Anleitung). [Working Memory](../glossary/working-memory.md) ist *Zustand*, keine Anleitung. Wer das vermischt, bläht entweder den Prompt auf oder verliert Verlässlichkeit.

**Musterfamilie:** Dasselbe Prinzip — billiger Katalog, teure Materialisierung auf Abruf — trägt auch Fähigkeiten ([Tool-Katalog-Skalierung](./tool-catalog-scaling.md)) und Daten ([Progressive Materialisierung](./progressive-materialization.md)). Hier ist es auf *Wissen* angewandt.

**Grenzen:** Ein Skill, den das Modell nie lädt, ist wirkungslos — die Beschreibungen brauchen Pflege und gehören in die Eval-Suite ([D-038](../decisions/D-038-eval-gate-in-ci.md)).
