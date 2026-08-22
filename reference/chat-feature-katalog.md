---
id: reference:chat-feature-katalog
type: reference
title: Funktionskatalog der Chat-Oberfläche
description: 41 Funktionen der Chat-Oberfläche in sechs Gruppen, jede mit Entscheidungsfrage
  und Voraussetzung.
maturity: final
tags: [spezifikation]
relations:
- predicate: specified_in
  target: blueprint:kap-12
- predicate: uses
  target: term:run-inspector
- predicate: taught_in
  target: guide:modul-w14
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Funktionskatalog der Chat-Oberfläche

Der Blueprint legt fest, **wie** ein Frontend rendern muss (Kap. 12, Frontend-Mindestanforderungen). Dieser Katalog beantwortet die zweite Frage: **welche Funktionen** die Oberfläche haben kann.

**Wie er zu benutzen ist:** wie die [Umsetzungs-Checkliste](./umsetzungs-checkliste.md) — der Plan schreibt nichts vor, aber er sorgt dafür, dass keine Frage übersehen wird. Jede Zeile ist einzeln implementierbar. Vor dem Bauen wird jede Zeile beantwortet: **bauen / später / bewusst nicht** — plus die jeweilige Entscheidungsfrage.

**Legende Status:** `P` Pflicht (ohne diese Funktion ist die Oberfläche unvollständig) · `E` empfohlen · `O` optional.

## A — Darstellung

| Funktion | Folgt aus | Entscheidungsfrage | Status | Voraussetzung |
|---|---|---|---|---|
| Markdown-Streaming-Rendering | Kap. 12 | Renderer, der unvollständiges Markdown während des Streams verträgt? | P | Schritt 5 |
| Part-Renderer-Registry + Fallback | Kap. 12 | Welche Part-Typen heute, wie wird Unbekanntes dargestellt? | P | Schritt 6 |
| Statusmaschine `ready/submitted/streaming/error` | Kap. 12 | Wie werden Fehler sichtbar beendet? | P | Schritt 6 |
| Reconnect gemäß Mindestvertrag | Kap. 11 | Was zeigt die UI nach Reconnect während eines laufenden Runs? | P | Schritt 5 |
| Draft-Handling | Kap. 12 | Bleibt ein nicht gesendeter Entwurf beim Wechsel erhalten? | E | Schritt 6 |
| Reasoning-Part einklappbar | Kap. 4, 11 | Wird Thinking gezeigt, und wem? | E | Schritt 5 |

## B — Chat-Verwaltung

| Funktion | Folgt aus | Entscheidungsfrage | Status | Voraussetzung |
|---|---|---|---|---|
| Chat-Liste, user-gescopt | Kap. 5 (AuthZ), 12 | Welche Scopes gelten — eigene, Team, geteilt? | P | Schritt 6 |
| Automatischer Titel | Kap. 12 | Nach dem ersten Austausch, auf welchem Tier? | E | Schritt 6 |
| Umbenennen | Kap. 12 | — | E | Schritt 6 |
| **Löschen** | Kap. 5, 12 | Löscht das Runs und [Payloads](../glossary/payload.md) mit? **Vorgabe: nein** — die Chat-Sicht verschwindet, die Audit-Kette bleibt bis zum Ablauf der Retention. Soft-Delete oder Hard-Delete der Chat-Entity? | E | Schritt 6 |
| Archivieren / Anheften | — | Braucht es eine Zwischenstufe vor dem Löschen? | O | Schritt 6 |
| Suche über Chats | — | Nur Titel oder Volltext? Volltext heißt: Index über Nachrichteninhalte, mit denselben Scopes. | O | Schritt 6 |
| Chat exportieren | Kap. 5 | Welche Stufe an Detail — Verlauf oder Verlauf plus Audit? | O | Schritt 6 |

## C — Transparenz

| Funktion | Folgt aus | Entscheidungsfrage | Status | Voraussetzung |
|---|---|---|---|---|
| **[Run-Inspector](../glossary/run-inspector.md) an der Nachricht** | Kap. 5, [D-041](../decisions/D-041-inspector-sichtbarkeitsstufen.md) | **Welche Rolle sieht welche Stufe?** (Checkliste #27) Verbindlich: Stufen getrennt, Stufe 3 eigene Berechtigung, Stufe-3-Zugriff auditiert. | E | Schritt 2 (Daten), Schritt 6 (Ort) |
| Token- und Kostenanzeige | Kap. 5 | Pro Nachricht, pro Chat, kumuliert? Sichtbar für Endnutzer? | E | Schritt 3 |
| Modellanzeige | Kap. 4 | Tier, aufgelöstes Modell oder beides? | E | Schritt 3 |
| Tool-Aufrufe inline (Name + Status) | Kap. 6 | Immer sichtbar oder eingeklappt? | E | Schritt 7 |
| Geladene [Skills](../glossary/skill.md) anzeigen | W10 | Im Verlauf oder nur im Inspector? | E | W10 |
| Schritt-Timeline | Kap. 7 | Live während des Laufs oder erst danach? | O | Schritt 8 |
| Hinweis auf kompaktierte Historie | Kap. 8 | Wird sichtbar gemacht, dass älterer Verlauf zusammengefasst wurde? | O | W2 |

## D — Steuerung

| Funktion | Folgt aus | Entscheidungsfrage | Status | Voraussetzung |
|---|---|---|---|---|
| Stop / Cancel | Kap. 7 | Ist der Knopf echt (DB-Flag) oder kosmetisch? **Nur echt zulässig.** | P | Schritt 8 |
| Approval-Karte (Approve/Reject) | Kap. 12 | Adapter-Pflicht, sobald ein [Tool](../glossary/tool.md) Freigabe verlangt. Wer darf freigeben? | P | Schritt 9 |
| Regenerate | Kap. 12 | Ersetzt oder ergänzt die alte Antwort (`supersededBy`)? | E | Schritt 6 |
| Modellwahl durch den Nutzer | [D-037](../decisions/D-037-nutzer-modellwahl.md) | Welche Tiers darf der Nutzer wählen? | O | W13 |
| Skill-Aufruf per Slash-Kommando | W10 | Erzwingt der Aufruf das Laden oder ist er ein Vorschlag? | O | W10 |
| **Aktiver [Modus](../glossary/mode.md) sichtbar** | Kap. 10, [D-043](../decisions/D-043-modus-als-prompt-sektion.md) | Wird der aktive Modus angezeigt, und wird ein Wechsel im Verlauf erkennbar? **Vorgabe: ja** — ein stiller Funktionswechsel ist für den Nutzer unerklärlich. | E | Modi |
| Moduswechsel durch den Nutzer | [D-043](../decisions/D-043-modus-als-prompt-sektion.md) | Darf der Nutzer selbst wechseln (`modeSwitch: user\|both`) — per Slash-Kommando oder Auswahl? Oder bleibt der Wechsel Sache des Modells? | O | Modi |
| Form-Vorgaben des Nutzers ([User Specifications](../glossary/user-specifications.md)) | [D-045](../decisions/D-045-user-specifications.md) | Welche Dimensionen sind einstellbar (Anrede, Ton, Sprache, Länge)? Wird die effektive Fassung angezeigt? | O | W11 |
| Skill-Verwaltung (anlegen, bearbeiten, Scope) | W11 | Wer darf globale, wer nur persönliche Skills anlegen? | O | W11 |
| @-Erwähnung von Agent-Profilen | Kap. 7 | Delegation sichtbar oder still? | O | W11 |
| Nachricht editieren (Branching) | [D-019](../decisions/D-019-edit-als-v2.md) | V2 — in V1 nur das Revisionsfeld vorhalten. | O | — |

## E — Kontext, Ein- und Ausgabe

| Funktion | Folgt aus | Entscheidungsfrage | Status | Voraussetzung |
|---|---|---|---|---|
| Datei-Upload | Kap. 9, 12 | Größen-, Anzahl- und Typlimits pro [Agent-Definition](../glossary/agent-definition.md)? | E | W3 |
| Erzeugte Dateien als `file`-Part | Kap. 9 | Vorschau oder nur Download? | E | W3 |
| Selektions-Übergabe | Kap. 12 | Was genau wird übergeben — Text, Objekt-ID, beides? | O | W13 |
| Angedockt und/oder Vollbild | Kap. 12 | Beide Oberflächen oder nur eine? Der Wechsel darf keinen Kontext kosten. | E | W13 |
| `view_screen` / `navigate` | Kap. 12 | Wie wird der Bildschirm-Snapshot gescopt und gefiltert? | O | W13 |
| Generative UI | Kap. 12 | Welche Komponenten im Katalog, wer erweitert ihn? | O | W4 |

## F — Betrieb und Grenzen

| Funktion | Folgt aus | Entscheidungsfrage | Status | Voraussetzung |
|---|---|---|---|---|
| Suspendierte Runs sichtbar (Warteliste) | Kap. 7, 12 | Nur im Chat oder auch als Übersicht? | E | Schritt 9 |
| Benachrichtigung bei Abschluss/Suspend | Kap. 11 | Kanal — in-App, E-Mail, Push? | O | Schritt 10 |
| Quota-/Limit-Meldungen | W1 | Welcher Text bei `limit_reached`, welcher bei Quota-Ablehnung? | E | W1 |
| Fehlerdarstellung nach Fehlerklasse | Kap. 4 | Wie unterscheidet die UI transienten von permanentem Fehler? | E | Schritt 3 |

## Drei Regeln, die unabhängig von der Auswahl gelten

1. **Chat löschen bricht das Audit nicht.** Die Chat-Sicht darf verschwinden; Runs, [Steps](../glossary/step.md), [Calls](../glossary/call.md) und Payloads unterliegen der Retention-Regel aus Kap. 5, nicht der Nutzeraktion.
2. **Der Stop-Knopf ist echt oder existiert nicht.** Eine gekappte SSE-Verbindung ist kein Abbruch ([D-008](../decisions/D-008-cancellation-kooperativ.md)).
3. **Der Inspector ist eine Lese-Sicht auf die Audit-Kette.** Zeigt er etwas, das nicht aus [Run](../glossary/run.md), Steps, Calls und Artefakten rekonstruierbar ist, ist das ein Audit-Fehler, kein Anzeigefehler.
