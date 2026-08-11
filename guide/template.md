---
id: guide:template
type: guide
title: <Kurztitel>
description: Vorlage für eine Schritt-Datei der Serie, inklusive Aufbau der Konformitätsprüfung.
version: 1.0.0
maturity: final
tags: [anleitung]
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
schritt: N
serie: LLM-System von Grund auf
voraussetzung: Schritt N-1 <ggf. + Wahlmodule>
blueprint-kapitel: <Kap.-Nummern>
---

# Schritt N — <Titel>

> **Serienprinzip:** Jeder Schritt endet mit einem lauffähigen System. Jeder Schritt löst einen konkreten Schmerz. Alles ist plattformneutral formuliert — Verträge in Pseudocode, Datenmodell speicherneutral. Die Übersetzung auf deinen Stack machst du (oder deine Entwickler-KI) mit dem Abschnitt „Stack-Entscheidungen".

## 1. Ausgangslage & Schmerz

<2–4 Sätze: Wo steht das System nach dem letzten Schritt — und was tut jetzt konkret weh? Der Schmerz ist erlebbar formuliert („dein Chatbot hat gestern 3 € gekostet und du weißt nicht wofür"), nicht als Feature-Ankündigung.>

## 2. Ziel dieses Schritts

<Ein Satz, was am Ende existiert. Plus der Payoff: Was kann das System danach, das es vorher nicht konnte — und woran sieht man das?>

## 3. Neue Begriffe

<Nur die Glossar-Begriffe, die dieser Schritt wirklich einführt. Tabelle: Begriff | Bedeutung in einem Satz | Blueprint-Referenz. Maximal 5 — mehr ist ein Zeichen, dass der Schritt zu groß ist.>

## 4. Architektur dieses Schritts

<Die Verträge: Signaturen in Pseudocode, Typen als Strukturbeschreibung, Abläufe als nummerierte Sequenz oder kleines Diagramm. Keine Framework-Syntax. Jede Design-Entscheidung, die hier sichtbar wird, bekommt in Abschnitt 10 ihr „Warum".>

## 5. Datenmodell-Delta

<Nur was dieser Schritt am logischen Datenmodell ändert: neue Entities, neue Felder an bestehenden Entities, neue Relationen. Speicherneutral. Reservierte Felder (für spätere Schritte) sind als solche markiert.>

## 6. Was du bewusst NICHT baust

<Explizite Liste der Dinge, die naheliegend wären, aber erst in Schritt X / Wahlmodul Y kommen — mit dem Verweis. Dieser Abschnitt verhindert Scope-Creep und beantwortet „aber was ist mit …?" bevor die Frage entsteht.>

## 7. Stack-Entscheidungen

<Die Fragen aus der Umsetzungs-Checkliste (Blueprint Kap. 16), die dieser Schritt erstmals aufwirft — als Tabelle: Checklisten-# | Frage | worauf es bei der Antwort ankommt. Der Leser beantwortet sie für seinen Stack, bevor er baut.>

## 8. Definition of Done — der manuelle Beweis

<Was der Mensch am Ende ausführt und sieht. Konkrete Kommandos/Aktionen mit erwartetem Ergebnis. Das ist der emotionale Abschluss des Schritts: der Beweis, dass es sich gelohnt hat.>

## 9. Konformitätsprüfung (für die Entwickler-KI)

> **Prüfanweisung an die KI:** Prüfe die folgenden Punkte gegen den Code des Projekts. Arbeite **report-first**: Erstelle einen Bericht mit Status pro Check (`PASS` / `FAIL` / `UNCLEAR` + Evidenz: Dateipfad, Symbol, Testlauf-Ausgabe). **Ändere keinen Code.** `UNCLEAR` ist ein legitimes Ergebnis und bedeutet: Mensch fragen. Der Schritt gilt als abgeschlossen, wenn alle Pflicht-Checks `PASS` sind.

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| N.1 | <prüfbare Aussage über Struktur, Vertrag oder Verhalten> | <woran die KI PASS erkennt: Symbol existiert, Suche liefert keinen Treffer, Kommando X gibt Y aus> | ja/nein |

<Regeln für gute Checks: (1) Jeder Check ist gegen Code oder Laufzeitverhalten entscheidbar — keine Geschmacksfragen. (2) Negativ-Checks („es existiert KEIN zweiter Einstiegspunkt") sind genauso wichtig wie Positiv-Checks. (3) Verhaltens-Checks nennen das Kommando und die erwartete Ausgabe. (4) Checks prüfen den Vertrag, nicht die Implementierung — der Stack ist frei.>

## 10. Entscheidungen dieses Schritts — und warum

<Die Decision-Log-Einträge des Blueprints, die dieser Schritt berührt, in Serienform: Entscheidung → verworfene Alternative → Grund. Hier lebt die Didaktik der „vielen Informationen": verteilt statt gestapelt.>

## 11. Blueprint-Verweise

<Tabelle: Thema dieses Schritts | Blueprint-Kapitel/Abschnitt. Wer tiefer will, liest dort weiter.>

## 12. Ausblick

<2–3 Sätze: Welcher Schmerz bleibt absichtlich bestehen — und welcher Schritt löst ihn? Optional: welche Wahlmodule ab jetzt freigeschaltet sind.>
