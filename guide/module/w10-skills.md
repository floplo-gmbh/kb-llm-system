---
id: guide:modul-w10
type: guide
title: W10 — Skills & progressive Offenlegung
description: Skill-Format, Katalog-Sektion, load_skill und das Eval-Gate in CI.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-06
- predicate: uses
  target: concept:progressive-disclosure
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
modul: W10
serie: LLM-System von Grund auf
voraussetzung: Schritt 6
---

# Wahlmodul W10 — Skills & progressive Offenlegung

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Dein [System-Prompt](../../glossary/system-prompt.md) wächst mit jeder Domänenregel — und mit ihm die Kosten pro Turn und die Verwässerung der Modellaufmerksamkeit. Die Notlösung wäre ein Bot pro Anwendungsfall, was den Nutzer zwingt, vor jeder Frage den richtigen auszuwählen. Payoff: **ein Chat, der situativ tief wird** — viel Wissen bei kleinem Grundkontext.

## Bauplan

Mechanik: [Progressive Offenlegung](../../concepts/progressive-disclosure.md).

1. **Skill-Format fixieren:** Frontmatter (`name`, `description`, optional `scope: runtime|dev|both`) + Anleitungs-Körper. Ablage zunächst als Dateien; mit [W11](./w11-agent-resources.md) werden daraus Resources.
2. **Katalog-Sektion in der Prompt Assembly** (Kap. 10): ausschließlich Name + Beschreibung, an fixer Position mit stabilem Marker.
3. **`load_skill`-Tool:** lädt den Körper eines Skills in den Kontext — normaler, auditierter Tool-Step.
4. **Drei echte Skills schreiben** statt zehn spekulativer. Die Beschreibung benennt die **Auslösesituation**, nicht den Inhalt — das ist der Schaltpunkt, an dem alles hängt.
5. **Learnings-Skill** ergänzen: Er regelt, *wann* eine Memory-Änderung gerechtfertigt ist; geschrieben wird weiter über `memory_update` ([D-040](../../decisions/D-040-learnings-als-skill.md)).
6. **Bedienseite bewusst ausgeklammert:** Expliziter Skill-Aufruf (Slash-Kommando) und die Anzeige geladener Skills sind Oberflächenfunktionen — sie stehen im [Funktionskatalog](../../reference/chat-feature-katalog.md) und werden in [W14](./w14-chat-produktoberflaeche.md) gebaut.
7. **Eval-Gate** aufsetzen ([D-038](../../decisions/D-038-eval-gate-in-ci.md)): fixierte Szenarien, die prüfen, ob der richtige [Skill](../../glossary/skill.md) geladen wird. Ohne das driften Beschreibungen unbemerkt.

### Ausbaustufe — Modi (v2.2)

Sobald das Portal mehrere fachliche Aufgaben trägt, reicht die feine Körnung nicht mehr. Dann kommt der [Modus](../../glossary/mode.md) dazu ([Mechanik](../../concepts/chat-modes.md)):

8. **Modus-Format:** Beschreibung (Auslösesituation!), Körper mit Prozesswissen, optional `modeToolAllowlist` / `modeToolDenylist`. Ablage als [Agent-Resource](../../glossary/agent-resource.md) unter `modes/<slug>.md`.
9. **Default-Modus benennen** (`defaultModeKey`) — er ist ein Modus wie jeder andere, nur markiert als Einstieg.
10. **Modus-Sektion in die Assembly** an Position 2, mit dem aktiven Schlüssel **im Klartext**. In die [Instructions](../../glossary/instructions.md) kommt der Satz, dass und wie gewechselt werden kann.
11. **`switch_mode`-Tool** — normaler, auditierter Tool-Step; danach wird der Prompt neu komponiert, die Historie bleibt.
12. **Interne Skills** anlegen, wo Modus-Körper zu lang würden: `modes/<slug>/skills/<name>.md` (modus-gebunden) oder `internal-skills/<slug>.md` (global). Sie stehen **nicht** im Skill-Katalog und werden aus dem Körper heraus benannt.
13. **Erst bei vielen Modi** ein `mode_search`-Tool — vorher gehören alle Modus-Beschreibungen in die Sektion.
14. **Eval-Szenarien erweitern:** nicht nur „wird der richtige Skill geladen", sondern auch „wird der richtige Modus gewählt".

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W10.1 | Im System-Prompt steht **ausschließlich** Name + Beschreibung jedes **katalogisierten** Skills, nie der Körper. Interne Skills stehen gar nicht im Katalog (W10.12) | Payload-Inspektion eines [Runs](../../glossary/run.md) ohne Skill-Nutzung | ja |
| W10.2 | `load_skill` lädt den Körper und wird als Tool-Step auditiert | Testlauf + `run:show` | ja |
| W10.3 | Ein passender Skill wird bei passender Anfrage tatsächlich geladen, ein unpassender nicht | Zwei Testläufe (Positiv-/Negativfall) | ja |
| W10.4 | Guardrails und Identität stehen in Instructions, nicht in Skills | Review der Skill-Inhalte ([D-032](../../decisions/D-032-ein-chat-dynamische-aufloesung.md)) | ja |
| W10.5 | Der Katalog skaliert: Verdopplung der Skill-Zahl erhöht den Grundkontext nur um die Katalogzeilen | Token-Messung vorher/nachher | ja |
| W10.6 | `scope`-Feld wird respektiert (Laufzeit-Agent sieht keine `dev`-Skills) | Katalog-Dump | nein |
| W10.7 | Eval-Gate existiert und läuft bei Änderungen an Skills/Instructions | CI-Konfiguration + ein absichtlich gebrochener Testlauf | ja |
| W10.8 | **Negativ:** Kein Skill enthält Zustand (Nutzerdaten, Zwischenergebnisse) — Zustand gehört ins [Working Memory](../../glossary/working-memory.md) | Review der Skill-Inhalte | ja |
| W10.9 | **Negativ:** Kein Skill wird vollständig in den Prompt geschrieben, um ihn „immer verfügbar" zu machen — es gibt kein `eager` | Payload-Inspektion; Review der Skill-Definitionen | ja |
| W10.10 | Genau **ein** Modus ist aktiv, sein Schlüssel steht im Klartext im System-Prompt, und die Sitzung startet im `defaultModeKey` | Payload-Inspektion zweier Runs (Start + nach Wechsel) | gewählt (ab Modi) |
| W10.11 | `switch_mode` ersetzt den Modus-Körper und lässt Instructions, Skill-Katalog und Historie unverändert | Prompt-Diff vor/nach dem Wechsel | gewählt (ab Modi) |
| W10.12 | Interne Skills erscheinen weder im Skill-Katalog des Prompts noch in der Skill-Verwaltung des Nutzers | Katalog-Dump + UI-Prüfung | gewählt (ab Modi) |
| W10.13 | Modus-gebundene interne Skills sind bei inaktivem Modus nicht ladbar; globale interne Skills immer | Zwei Ladeversuche | gewählt (ab Modi) |
| W10.14 | **Negativ:** Kein Modus verschiebt Identität, Guardrails, Berechtigungen oder den Werkzeugumfang über die [Agent-Definition](../../glossary/agent-definition.md) hinaus | Review der Modus-Körper + Umfangs-Test ([D-043](../../decisions/D-043-modus-als-prompt-sektion.md)) | gewählt (ab Modi) |
| W10.15 | `tool_search` findet nur Werkzeuge des effektiven Modus-Umfangs | Suche in einem verengten Modus | gewählt (ab Modi) |
| W10.16 | **Cache-Grenze hält:** Zwei aufeinanderfolgende Turns ohne Modus- und Memory-Änderung erzeugen einen byte-identischen Prompt-Präfix; Uhrzeit und Portal-Position stehen nicht im System-Prompt | Payload-Vergleich zweier Turns ([D-044](../../decisions/D-044-cache-grenze.md)) | ja |
| W10.17 | [User Specifications](../../glossary/user-specifications.md) wirken nur auf Form und werden über ein validierendes [Tool](../../glossary/tool.md) geschrieben; ein Versuch, Guardrails darüber zu ändern, wird abgewiesen | Negativtest ([D-045](../../decisions/D-045-user-specifications.md)) | gewählt |
