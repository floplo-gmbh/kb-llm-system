---
id: reference:agent-skills-format
type: reference
title: Agent Skills — offener Standard, Format und Grenzen
description: Verzeichnislayout, Frontmatter-Felder, harte Constraints und Ladestufen
  des Agent-Skills-Standards — plus die Abbildung der bundle-eigenen Achsen auf das
  metadata-Feld.
maturity: final
tags: [spezifikation]
relations:
- predicate: decided_in
  target: decision:D-051-skill-format-offener-standard
- predicate: uses
  target: concept:progressive-disclosure
- predicate: defines
  target: term:skill
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
status: stable
stale_after: 2026-12-31
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
sources:
- id: agentskills-spec
  resource: https://agentskills.io/specification
  title: Specification — Agent Skills
  author: org:Agent Skills
  last_modified: 2026-08-05
- id: agentskills-overview
  resource: https://agentskills.io/home
  title: Agent Skills Overview
  author: org:Agent Skills
  last_modified: 2026-08-08
- id: vscode-agent-skills
  resource: https://code.visualstudio.com/docs/agent-customization/agent-skills
  title: Use Agent Skills in VS Code
  author: org:Microsoft
  last_modified: 2026-05-13
---

# Agent Skills — offener Standard, Format und Grenzen

Ursprünglich von Anthropic entwickelt, als offener Standard freigegeben und inzwischen von mehreren Dutzend Agent-Produkten unterstützt — Claude Code, Cursor, Codex, Gemini CLI, VS Code/Copilot, Goose, OpenCode, Amp, Roo Code und weitere. Der Standard definiert das **Interface**, nicht die Implementierung: Discovery und Routing bleiben jeder Runtime überlassen.

> Stand 2026-08-08. Das Ökosystem wächst schnell; vor Aussagen über konkrete Runtimes die Quelle prüfen.

## 1 — Ein Skill ist ein Verzeichnis

```text
skill-name/
├── SKILL.md          # Pflicht: Frontmatter + Anleitungs-Körper
├── scripts/          # optional: ausführbarer Code
├── references/       # optional: Nachschlagematerial
└── assets/           # optional: Vorlagen, Ressourcen
```

Nur `SKILL.md` ist Pflicht. Der Rest ist Konvention — beliebige weitere Dateien und Verzeichnisse sind zulässig. **Das ist der Punkt, an dem der Standard über eine bloße Markdown-Datei hinausgeht:** ein [Skill](../glossary/skill.md) kann Code und Referenzmaterial mitbringen, die erst bei Bedarf gelesen werden.

## 2 — Frontmatter

Erlaubt sind **ausschließlich** diese Schlüssel. Jeder weitere Top-Level-Schlüssel ist ein Validierungsfehler, kein ignoriertes Extra:

| Feld | Pflicht | Inhalt |
|---|---|---|
| `name` | ja | Bezeichner, muss dem Ordnernamen entsprechen |
| `description` | ja | *was* der Skill tut **und** *wann* er greift |
| `license` | nein | SPDX-Kennung |
| `allowed-tools` | nein | leerzeichengetrennte Liste vorab freigegebener Werkzeuge — **experimentell**, Unterstützung variiert |
| `metadata` | nein | frei strukturierte Zusatzangaben (Autor, Version, eigene Felder) |
| `compatibility` | nein | Zielprodukt, Systempakete, Netzwerkbedarf — die meisten Skills brauchen es nicht |

**Harte Constraints:**

- `name`: Kleinbuchstaben, Ziffern und Bindestriche; maximal 64 Zeichen; kein führender oder abschließender Bindestrich, keine doppelten. Muss nach Unicode-NFKC-Normalisierung dem Ordnernamen gleichen — sonst wird der Skill **stillschweigend nicht geladen**.
- Kein Namensraum-Präfix im `name` (`org/skill`, `org:skill`); Plugin-Präfixe vergibt die Runtime selbst.
- `description`: maximal 1024 Zeichen.
- Dateiname `SKILL.md`, Groß-/Kleinschreibung relevant; manche Runtimes akzeptieren `skill.md` als Rückfallebene.
- Das Frontmatter beginnt bei Byte 0 mit `---`.
- **Keine spitzen Klammern im Frontmatter.** `<` und `>` können als Markup in den [System-Prompt](../glossary/system-prompt.md) durchschlagen und dort ungewollte Anweisungen erzeugen.

## 3 — Drei Ladestufen

| Stufe | Was | Wann | Budget |
|---|---|---|---|
| Metadaten | `name` + `description` | beim Start, für **alle** Skills | ~100 Tokens je Skill |
| Instructions | der `SKILL.md`-Körper | bei Aktivierung | empfohlen unter 5000 Tokens, unter 500 Zeilen |
| Resources | Dateien aus `scripts/`, `references/`, `assets/` | nur bei Bedarf | unbegrenzt, weil es nie vollständig geladen wird |

**Die Beschreibung ist der einzige Text, der über Aktivierung entscheidet.** Ein sorgfältiger Körper ist unsichtbar, wenn die Beschreibung die Auslösesituation nicht benennt — dieselbe Aussage, die [Progressive Offenlegung](../concepts/progressive-disclosure.md) trifft, hier vom Standard bestätigt.

**Verweise auf eigene Dateien** laufen relativ zum Skill-Root und sollen eine Ebene tief bleiben. Verschachtelte Verweisketten kosten Ladeschritte und Kontext.

## 4 — Was der Standard nicht regelt

- **Routing und Discovery.** Ob eine Runtime per Modell, Embedding oder Klassifikator entscheidet, ist offen. Ein Skill verhält sich deshalb nicht überall identisch, auch wenn er überall lädt.
- **Berechtigungen.** `allowed-tools` ist eine Deklaration der Runtime gegenüber, keine Durchsetzung. Die Durchsetzung bleibt Systemsache ([D-052](../decisions/D-052-allowed-tools-verengt-nur.md)).
- **Persistenz und Verwaltung.** Wo Skills liegen, wer sie überschreiben darf und wie sie versioniert werden, ist nicht Gegenstand des Standards — in diesem Plan die [Resource-Kaskade](../concepts/agent-resource-scoping.md). Dasselbe gilt für die Abgrenzung zu [Instructions](../glossary/instructions.md), die immer gelten.
- **Vertrauen und Herkunft.** Der Standard kennt kein Signatur- oder Provenienzkonzept.

## 5 — Abbildung auf dieses System

Die beiden Achsen dieses Plans — Sichtbarkeit (intern / User-Org) und Bindung (global / modus-gebunden) — sowie das Scope-Feld sind **keine** zulässigen Top-Level-Schlüssel. Sie gehören unter `metadata` ([D-051](../decisions/D-051-skill-format-offener-standard.md)):

```yaml
---
name: angebot-pruefen
description: Prüft ein Kundenangebot gegen die Preisliste. Greift, wenn ein Angebot
  oder eine Kalkulation zur Freigabe hochgeladen wird.
metadata:
  visibility: internal        # internal | user
  binding: mode               # global | mode
  modeKey: vertrieb           # nur bei binding: mode
  scope: runtime              # runtime | dev | both
---
```

Andere Runtimes ignorieren `metadata` stillschweigend — derselbe Ordner läuft in der Entwickler-KI und im eigenen System.

**Verzeichnis statt Einzelressource:** `AgentResource` trägt genau eine `content`. Ein Skill-Verzeichnis ist deshalb **kein** Datensatz, sondern ein **Pfadpräfix** über mehreren Ressourcen — `skills/angebot-pruefen/SKILL.md`, `skills/angebot-pruefen/references/preisliste.md`. Die Kaskade greift damit unverändert, und Überschreiben ist auf Dateiebene möglich statt nur ganz oder gar nicht.

## 6 — Prüfbares

Diese Punkte sind ohne Modellaufruf entscheidbar und gehören in die CI, nicht in eine Prosa-Regel:

1. `name` gleich Ordnername nach NFKC-Normalisierung.
2. `name` erfüllt Zeichensatz, Länge und Bindestrich-Regeln.
3. `description` nicht leer und höchstens 1024 Zeichen.
4. Keine unbekannten Top-Level-Schlüssel im Frontmatter.
5. Keine spitzen Klammern im Frontmatter.
6. `SKILL.md` vorhanden, korrekt geschrieben, Frontmatter ab Byte 0.
7. Körper unter dem gesetzten Token- und Zeilenbudget.
8. Relative Verweise zeigen auf existierende Dateien innerhalb des Skill-Verzeichnisses.
