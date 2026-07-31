---
id: guide:modul-w14
type: guide
title: W14 — Chat-Produktoberfläche
description: Auswahlmodul für den Funktionsumfang der Chat-Oberfläche inklusive Run-Inspector.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-06
- predicate: uses
  target: term:run-inspector
- predicate: specified_in
  target: reference:chat-feature-katalog
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
modul: W14
serie: LLM-System von Grund auf
voraussetzung: Schritt 6 (einzelne Funktionen brauchen mehr — siehe Katalog)
---

# Wahlmodul W14 — Chat-Produktoberfläche

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Dieses Modul ist zusätzlich ein **Auswahlmodul**: Du entscheidest anhand des [Funktionskatalogs](../../reference/chat-feature-katalog.md), welche Funktionen dein Frontend bekommt. Geprüft wird, was du gewählt hast — plus drei unbedingte Checks.

## Schmerz & Payoff

Nach Schritt 6 hast du einen funktionierenden Chat — und merkst beim ersten echten Einsatz, was fehlt: Der Nutzer hat nur einen einzigen Gesprächsfaden, niemand kann nachvollziehen, warum eine Antwort so ausfiel, und alles, was das Audit weiß, versteckt sich hinter einem CLI-Kommando. Payoff: eine Oberfläche, die aus dem Prototyp ein Produkt macht — und die den größten Vorzug dieser Architektur, die lückenlose Nachvollziehbarkeit, **sichtbar** werden lässt.

## Schritt 0 — Auswahl treffen

Gehe den [Funktionskatalog](../../reference/chat-feature-katalog.md) einmal durch und beantworte **jede** Zeile mit *bauen / später / bewusst nicht*, inklusive der Entscheidungsfrage. Das Ergebnis ist ein kurzes Dokument im Projekt — es ist zugleich die Prüfliste für Abschnitt „Konformitätsprüfung".

Zwei Fragen solltest du dabei nicht vertagen, weil sie später teuer werden:

- **Wer sieht welche Inspector-Stufe?** (Checkliste #27 — bei vielen Systemen: Stufe 1 für Endnutzer am eigenen [Run](../../glossary/run.md), Stufe 3 nur für Administration. Zulässig ist auch „Inspector ausschließlich für Administratoren".)
- **Was passiert beim Löschen eines Chats?** (Checkliste #28 — die Audit-Kette bleibt, siehe unten.)

## Bauplan

**1. Chat-Verwaltung (Gruppe B).** Liste mit Scope-Filter, Auto-Titel (existiert seit Schritt 6), Umbenennen, Löschen. **Beim Löschen gilt:** Die Chat- und Message-Sicht wird entfernt oder soft-deleted; `LlmRun`, `LlmStep`, `LlmCall` und [Payloads](../../glossary/payload.md) bleiben und unterliegen der Retention aus Kap. 5. Wer das anders löst, zerstört die Audit-Kette per Nutzerklick.

**2. [Run-Inspector](../../glossary/run-inspector.md) (Gruppe C, das Herzstück).** Ein Icon an jeder Assistant-Nachricht öffnet die Ansicht des zugehörigen Runs — eine **Lese-Sicht auf die Audit-Kette**, kein zweiter Datenpfad:

- **Stufe 1:** Modell (Tier + aufgelöster [ModelRef](../../glossary/model-ref.md)), Tokens, Kosten, Dauer, Statusverlauf, Schritt-Timeline, Tool-Aufrufe mit Name und Status, geladene [Skills](../../glossary/skill.md), Instructions-Version, **aktiver Modus** (v2.2).
- **Stufe 2:** zusätzlich Tool-Argumente und -Ergebnisse, Retry-Versuche pro [Call](../../glossary/call.md), Kompaktierungs-Artefakte, Suspend-/Resume-Vorgänge.
- **Stufe 3:** zusätzlich [System-Prompt](../../glossary/system-prompt.md), vollständige Request-/Response-Payloads, `providerOptions`.

Stufe 3 ist **immer** eine eigene Berechtigung, und jeder Zugriff darauf wird selbst auditiert ([D-041](../../decisions/D-041-inspector-sichtbarkeitsstufen.md)). Baue die Stufen additiv: eine Serialisierung, drei Umfänge — nicht drei Endpunkte.

**3. Steuerung (Gruppe D).** Stop/Cancel gegen das DB-Flag (nur echt, nie kosmetisch), Approval-Karte (Adapter-Pflicht ab Schritt 9), Regenerate mit `supersededBy`. Optional Modellwahl, Slash-Aufruf für Skills, @-Erwähnung von Profilen.

**4. Kontext und Ausgabe (Gruppe E).** Upload und `file`-Parts, sofern W3 gebaut ist; angedockte und/oder Vollbild-Oberfläche mit geteilter Historie, Selektions-Übergabe und `view_screen`/`navigate`, sofern W13 gebaut ist.

**5. Betrieb (Gruppe F).** Suspendierte Runs sichtbar machen, Fehlerdarstellung nach Fehlerklasse (transient „bitte erneut versuchen" vs. permanent „so nicht möglich"), Quota- und Limit-Meldungen mit klarem Text.

## Konformitätsprüfung

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. **Prüfe nur die Funktionen, die im Auswahl-Dokument aus Schritt 0 als *bauen* markiert sind** — nicht gewählte Funktionen sind `N/A`, nicht `FAIL`. Die Checks W14.1 bis W14.3 gelten **immer**, sobald überhaupt eine Oberfläche existiert.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W14.1 | **Löschen bricht das Audit nicht:** Nach dem Löschen eines Chats existieren die zugehörigen Runs, [Steps](../../glossary/step.md), Calls und Payloads unverändert weiter | Chat löschen, danach `run:list`/`run:show` auf einen betroffenen Run | ja |
| W14.2 | **Der Stop-Knopf ist echt:** Er setzt das Cancel-Flag; der Run endet `CANCELLED` — er kappt nicht nur die Verbindung | Testlauf + DB-Status ([D-008](../../decisions/D-008-cancellation-kooperativ.md)) | ja |
| W14.3 | **Inspector-Stufen sind getrennt; Stufe 3 ist eine eigene Berechtigung, ihr Zugriff wird auditiert** | Zwei Rollen testen: Stufe-1-Rolle erhält keine Payloads/System-Prompt (weder in der UI noch in der API-Antwort); Stufe-3-Zugriff erzeugt einen Audit-Eintrag | ja (sobald der Inspector gebaut wird) |
| W14.4 | Auswahl-Dokument aus Schritt 0 existiert und beantwortet jede Katalogzeile | Dokument im Projekt vorhanden | ja |
| W14.5 | Chat-Liste ist scope-gefiltert; fremde Chats sind weder sichtbar noch abrufbar | Test mit zwei Nutzern | gewählt |
| W14.6 | Inspector zeigt ausschließlich Werte, die aus der Audit-Kette rekonstruierbar sind — kein zweiter Datenpfad, keine Berechnung im Frontend | Code-Analyse; Stichprobe: Kosten in der UI = Kosten im Audit | gewählt |
| W14.7 | Der Inspector zeigt nie fremde Runs ohne entsprechende Scope-Berechtigung | AuthZ-Test | gewählt |
| W14.8 | Approval-Karte erscheint bei `run.suspended(awaiting_approval)` mit lesbaren Argumenten und Approve/Reject | Testlauf mit approval-pflichtigem [Tool](../../glossary/tool.md) | gewählt |
| W14.9 | Regenerate erzeugt einen neuen Run und setzt `supersededBy` an der alten Antwort | Testlauf + DB-Prüfung | gewählt |
| W14.10 | Fehlerklassen sind unterscheidbar dargestellt (transient vs. permanent) | Zwei provozierte Fehlerfälle | gewählt |
| W14.11 | Skill-Verwaltung respektiert Scopes: persönliche Skills sind für andere unsichtbar, globale nur mit Berechtigung änderbar | AuthZ-Test ([W11](./w11-agent-resources.md)) | gewählt |
| W14.12 | Angedockt und Vollbild teilen Historie und Runs; der Wechsel verliert keinen Kontext | Wechsel mitten im Gespräch | gewählt |
| W14.13 | Der aktive [Modus](../../glossary/mode.md) ist im Frontend sichtbar, und ein Wechsel wird im Verlauf erkennbar — er passiert nicht still | Gespräch mit Moduswechsel | gewählt (ab Modi) |
| W14.14 | Der Run-Inspector zeigt den zum Run gültigen Modus-Schlüssel neben der Instructions-Version | `run:show` + Inspector Stufe 1 | gewählt (ab Modi) |

## Warum das Modul mehr ist als UI-Arbeit

Der Inspector ist die **sichtbare Form von Kapitel 5**. Alles, was die Serie ab Schritt 2 an Audit-Disziplin aufgebaut hat — Payloads byte-exakt, Retries als eigene Calls, Steps als Rückgrat, Kosten pro Aufruf —, wird hier zum Produktmerkmal statt zur Betreiber-Infrastruktur. Wenn du für die Serie **ein** Bild brauchst, das den Wert dieser Architektur erklärt, ist es ein geöffneter Inspector über einer Chat-Antwort.
