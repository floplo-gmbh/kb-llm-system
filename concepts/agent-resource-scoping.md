---
id: concept:agent-resource-scoping
type: concept
title: Agent-Resources & Scope-Kaskade
description: Ein Datentyp für Instructions, Skills, Memory und Profile, aufgelöst
  über drei Vererbungsebenen.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:agent-resource
- predicate: uses
  target: concept:prompt-assembly-pipeline
- predicate: decided_in
  target: decision:D-033-resource-scope-kaskade
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:modul-w11
- predicate: defines
  target: term:user-specifications
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# Agent-Resources & Scope-Kaskade

**Problem:** [Instructions](../glossary/instructions.md), Skills, Memory, Sub-Agent-Profile und MCP-Konfigurationen sind fünf verschiedene Entities mit fünf Verwaltungswegen — und keiner davon erlaubt es, dass ein einzelner Nutzer seinen Agenten anpasst, ohne dass etwas deployt wird.

**Mechanismus — ein Datentyp, drei Ebenen:**

```
AgentResource { path, scope: global|organization|personal, owner?, content, updatedAt }
```

Der **Pfad bestimmt die Verwendung** (Konvention statt Typ-Explosion):

| Pfad | Wirkung |
|---|---|
| `AGENTS.md`, `instructions/<slug>.md` | jeden Turn geladen |
| `skills/<slug>/SKILL.md` | im Katalog gelistet, bei Bedarf geladen |
| `context/<slug>.md` | indexiert, bei Relevanz gelesen |
| `agents/<slug>.md` | Sub-Agent-Profil ([Agent-Team](../glossary/agent-team.md)) |
| `memory/…`, `LEARNINGS.md` | Zustand bzw. geteilte Lernpunkte |
| `mcp-servers/<slug>.json` | MCP-Registrierung |
| `modes/<slug>.md` | [Modus](../glossary/mode.md) — Beschreibung (Auslösesituation), Körper, optionaler Werkzeugumfang |
| `modes/<slug>/skills/<name>/SKILL.md` | interner, modus-gebundener [Skill](../glossary/skill.md) — nicht im Nutzerkatalog |
| `internal-skills/<slug>/SKILL.md` | interner, **globaler** Skill — immer verfügbar, für den Nutzer nicht einsehbar |
| `user-specifications.md` | [Form-Vorgaben des Nutzers](../glossary/user-specifications.md), nur über validierendes [Tool](../glossary/tool.md) beschreibbar |

**Auflösung beim Lesen:** Für einen Pfad gewinnt der spezifischste Scope — `global → organization → personal`. Nichts wird kopiert; die Kaskade wird zur Laufzeit aufgelöst, und die effektive Fassung ist anzeigbar („woher kommt dieser Wert?").

**Eine Ausnahme, die keine Ausnahme sein darf:** Für den Instructions-Pfad gewinnt der **globale** Scope. Sonst könnte eine persönliche Resource Identität und Guardrails ersetzen — genau das, was [D-032](../decisions/D-032-ein-chat-dynamische-aufloesung.md) statisch hält. Persönliche Anpassung läuft ausschließlich über [User Specifications](../glossary/user-specifications.md) und ist dort auf Form beschränkt ([D-045](../decisions/D-045-user-specifications.md)).

**Sichtbarkeit ist nicht Scope.** Die Kaskade beantwortet, wer *überschreiben* darf. Ob eine Resource dem Nutzer überhaupt *angezeigt* wird, ist eine zweite, unabhängige Eigenschaft: interne Skills liegen auf globaler Ebene und bleiben trotzdem unsichtbar.

**Garantien:** Per-User-Anpassung ohne Deployment und ohne Dateisystem pro Nutzer; genau eine Verwaltungsoberfläche für alle Anpassungsarten; Governance ist möglich, weil globale Änderungen ein eigener, freigabefähiger Vorgang sind.

**Verhältnis zur Versionierung:** Instructions bleiben versioniert und vom Audit referenziert ([D-011](../decisions/D-011-datei-db-seeding.md)) — die Kaskade ersetzt das nicht, sie schichtet darüber. Aus Datei-Seeding wird damit das Befüllen der **globalen** Ebene.

**Grenzen:** Zu viele Ebenen machen Verhalten unerklärbar. Drei sind das Maximum, und die effektive Auflösung muss sichtbar sein — sonst debuggt man Prompt-Verhalten im Blindflug.
