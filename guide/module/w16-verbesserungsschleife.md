---
id: guide:modul-w16
type: guide
title: W16 — Die Verbesserungsschleife bauen
description: Rückmeldungen belegt erfassen, zu Mustern verdichten, mit einem Eval-Szenario
  belegen und mit Begründung auflösen.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:modul-w10
- predicate: uses
  target: concept:improvement-loop
- predicate: decided_in
  target: decision:D-053-feedback-als-action
- predicate: decided_in
  target: decision:D-054-aufloesung-statt-loeschung
status: stable
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
modul: W16
serie: LLM-System von Grund auf
voraussetzung: W10
---

# Wahlmodul W16 — Die Verbesserungsschleife bauen

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Deine [Skills](../../glossary/skill.md) stehen, das System läuft — und dann sagt jemand im Vorbeigehen „der Bot erzählt bei Teillieferungen Unsinn". Drei Wochen später erinnert sich niemand mehr, welcher Skill das war und woran man es gesehen hat. Payoff: **jede Beobachtung landet belegt an einer benannten Stelle** und endet mit einem Ergebnis — auch wenn dieses Ergebnis „bewusst so gewollt" lautet.

## Bauplan

Mechanik: [Verbesserungsschleife](../../concepts/improvement-loop.md).

1. **Kategorien festlegen** — klein und geschlossen. Ein brauchbarer Startpunkt: Wissen fehlt · Wissen falsch · nicht ausgelöst · falsch ausgelöst · Anleitung unklar. Freitext bleibt Zusatz. Über Kategorien clustert eine Abfrage, über Freitext nur ein Modell.
2. **Entity anlegen:** `AgentResourceFeedback` (Felder in Kap. 14). Entscheidend sind `resourcePath` + `resourceScope` + `resourceVersion` — die **Version** ist der Grund, warum Meldungen später von selbst verfallen.
3. **Eine [Action](../../glossary/action.md) `resource_feedback`** mit `runId` als Pflichtfeld ([D-053](../../decisions/D-053-feedback-als-action.md)). Exposition per Flag: `agentTool` für den [Agent](../../glossary/agent.md), UI für den Nutzer, intern für die Auswertung — **kein zweiter Datenpfad**.
4. **Meldeweg für den Agenten in die [Instructions](../../glossary/instructions.md):** melden, wenn er *bewusst* an einer Wissenslücke scheitert. Nicht: sich selbst nach jedem Turn bewerten.
5. **Meldeweg für den Nutzer** an der Antwort, die ihn gestört hat — die Resource-Version ist aus dem [Run](../../glossary/run.md) bekannt und wird **nicht** vom Nutzer erfragt.
6. **Auflösung von Anfang an mitbauen** ([D-054](../../decisions/D-054-aufloesung-statt-loeschung.md)): Zustand, `resolutionReason`, `resolvedInVersion`. Wer sie nachrüstet, hat vorher einen Haufen unbeantworteter Meldungen.
7. **Abgeleitete Signale** aus der Audit-Kette: Umformulierung, Korrektur, Abbruch, Regenerieren, `maxSteps`, wiederholter Tool-Fehler. Deterministisch zählen; Triage darf ein Modell übernehmen.
8. **Fehlerrate statt Meldungszahl:** Meldungen ÷ Ladungen dieser Version. Der Nenner steht schon im Audit — ohne ihn misst du nur Nutzung.
9. **Eval-Szenario vor der Änderung** ([D-038](../../decisions/D-038-eval-gate-in-ci.md)). Erst der Beleg, dann der Umbau. Ohne Gate ist die Wirkung nicht messbar — das ist zulässig, aber sag es dir bewusst.
10. **Checklistenpunkte 38–43 beantworten**, bevor du baust: Aufbewahrung, Evidenz-Strategie, Sichtbarkeit, Triage, Kategorien, Berechtigungen.

## Konformitätsprüfung

> **Prüfanweisung an die KI:** Prüfe report-first (`PASS`/`FAIL`/`UNCLEAR` + Evidenz), ändere keinen Code. Abschluss = alle Pflicht-Checks `PASS`.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W16.1 | Jede Meldung trägt Pfad, Scope **und** Version der Ziel-Resource | Schema-Inspektion + ein realer Datensatz | ja |
| W16.2 | `runId` ist Pflichtfeld; eine Meldung ohne Beleg wird abgewiesen | Negativtest | ja |
| W16.3 | Agent, Nutzer und System melden über **dieselbe** Operation | Code-Review: eine Action, drei Expositionen | ja |
| W16.4 | Der [Caller](../../glossary/caller.md) unterscheidet die Quellen im Audit | Je ein Datensatz pro Quelle | ja |
| W16.5 | Die Resource-Version wird serverseitig aus dem Run aufgelöst, nicht vom Melder übergeben | Code-Review + Manipulationsversuch | ja |
| W16.6 | Kategorien sind ein geschlossenes Vokabular; unbekannte Werte werden abgewiesen | Negativtest | ja |
| W16.7 | Auflösung erzwingt eine Begründung — auch beim Verwerfen | Negativtest: Auflösen ohne Grund schlägt fehl | ja |
| W16.8 | Als umgesetzt markierte Meldungen tragen eine Zielversion ungleich der gemeldeten | Abfrage über den Bestand | ja |
| W16.9 | **Negativ:** Keine Meldung fließt automatisch in einen aktiven Resource-Körper | Code-Review: kein Schreibpfad ohne Freigabeschritt | ja |
| W16.10 | Meldungstexte sind als untrusted gekennzeichnet, wo sie in einen Modellkontext gelangen | Payload-Inspektion eines Triage-Laufs | ja |
| W16.11 | **Negativ:** Es existiert kein zweiter Datenpfad neben der Audit-Kette | Code-Review: keine eigene Verlaufskopie an der Meldung | ja |
| W16.12 | Die Fehlerrate wird gegen die Ladungen derselben Version berechnet | Ein Aufruf über einen Zeitraum | nein |
| W16.13 | Abgeleitete Frustrationssignale werden deterministisch gezählt, nicht vom Modell im Turn erfragt | Code-Review + Payload-Inspektion | nein |
| W16.14 | Zu einer umgesetzten Änderung existiert ein Eval-Szenario, das vor der Änderung entstand | Historie von Szenario und Resource-Version | nein |

## Stack-Entscheidungen

- **Evidenz-Strategie:** Meldungen überleben irgendwann ihren Run. Beweis-Minimum mitschneiden, Verweis als tot markieren oder Runs mit Meldung von der Löschung ausnehmen — drei vertretbare Wege mit unterschiedlichem Preis (Checkliste #39).
- **Triage-Rhythmus:** sofort reagieren oder sammeln und gebündelt abarbeiten. Beides trägt; was nicht trägt, ist gar keine Festlegung — dann bleibt der Bestand liegen.
- **Sichtbarkeit:** Ohne irgendeine Quittung meldet nach dem dritten Mal niemand mehr etwas. Ob Quittung, Statusanzeige oder Benachrichtigung, ist Produktentscheidung.
