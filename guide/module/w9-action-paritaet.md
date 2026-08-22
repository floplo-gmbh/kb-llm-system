---
id: guide:modul-w9
type: guide
title: W9 — Action-Parität & Exposure Flags
description: Operationsschicht, Exposure Flags und Caller-Attribution im Audit.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-07
- predicate: uses
  target: concept:action-parity
- predicate: uses
  target: concept:tool-catalog-scaling
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
modul: W9
serie: LLM-System von Grund auf
voraussetzung: Schritt 7
---

# Wahlmodul W9 — Action-Parität & Exposure Flags

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Dein [Agent](../../glossary/agent.md) kann genau die Handvoll Dinge, für die du [Tools](../../glossary/tool.md) geschrieben hast — die UI kann zwanzig andere. Jede neue Fähigkeit baust du zweimal, berechtigst du zweimal, testest du zweimal. Und weil das mühsam ist, hinkt der Agent dauerhaft hinterher. Payoff: **Jede Fähigkeit der Anwendung ist automatisch eine Fähigkeit des Agenten** — und was er nicht sehen soll, entziehst du per Flag statt per Nicht-Implementierung.

## Bauplan

Mechanik: [Action-Parität](../../concepts/action-parity.md) und [Tool-Katalog-Skalierung](../../concepts/tool-catalog-scaling.md).

1. **Operationsschicht einführen:** `defineAction({ key, description, inputSchema, outputSchema?, behaviorFlags, exposureFlags, run(args, ctx) })`. Der `ctx` trägt Identität *und* [Caller](../../glossary/caller.md).
2. **Tool-Registry auf Projektion umstellen:** Die Registry liest die Action-Menge und erzeugt daraus Deskriptoren (`source: action`) — sie erfindet keine Fähigkeiten mehr. Rein agentenseitige Werkzeuge (`memory_update`) bleiben `source: internal`.
3. **Zwei bis drei bestehende UI-Operationen migrieren** — bewusst solche, die der Agent bisher *nicht* konnte. Das ist der Beweis des Moduls.
4. **[Exposure Flags](../../glossary/exposure-flag.md)** ergänzen (`agentTool`, `httpEndpoint`, `publicAgent`, `sandboxCallable`) mit permissiven Defaults; UI-Kleinkram und auth-nahe Operationen sofort restriktiv setzen ([D-029](../../decisions/D-029-expositions-flags.md)).
5. **Caller-Audit** (`ActionExecution` mit `caller`, Identität, redigierten Argumenten, optional `runId`/`stepId`) — ohne diesen Punkt ist das Modul **nicht** abgeschlossen ([D-030](../../decisions/D-030-audit-aufrufer-dimension.md)).
6. **Katalog-Hygiene:** CRUD-artig schneiden, ungenutzte Operationen aus der Modellsicht nehmen; ab ~25 Tools kompakter Standardkatalog + `tool_search`.
7. Optional, aber billig: `outputSchema` mit `warn`-Strategie ([D-036](../../decisions/D-036-output-schema-tool-ebene.md)). **Nicht optional:** der Geltungsbereich `scope(args)` je Operation — bei lesenden Operationen nur `reads`, bei schreibenden die tatsächlich berührte Entität statt eines pauschalen `<typ>:*` ([D-056](../../decisions/D-056-parallelitaet-als-default.md)).

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W9.1 | Es existiert **eine** Operationsdefinition pro Fähigkeit; UI und Agent führen denselben `run()`-Körper aus | Code-Analyse an zwei migrierten Operationen; keine parallele Implementierung auffindbar | ja |
| W9.2 | Die Tool-Registry projiziert Actions, statt Tools separat zu deklarieren | Registry-Dump: Einträge mit `source: action` überwiegen; `internal` nur für agentenseitige Werkzeuge | ja |
| W9.3 | Verhaltens- und Exposure Flags sind getrennte Familien am Deskriptor | Typdefinition | ja |
| W9.4 | `agentTool: false` entfernt die Operation aus der Modellsicht, **nicht** aus UI/CLI/HTTP | Testlauf beide Wege | ja |
| W9.5 | `publicAgent` ist Opt-in; öffentliche Web-Routen exponieren keine Tools | Konfigurations- und Code-Prüfung | ja |
| W9.6 | Jede mutierende Ausführung erzeugt einen Audit-Satz mit `caller` und Identität — für UI-Aufrufe **und** Agent-Aufrufe | Je ein Testlauf über UI und über den Agenten; beide Sätze vorhanden und unterscheidbar | ja |
| W9.7 | Agent-Ausführungen tragen zusätzlich `runId`/`stepId`; die Verbindung zur Run-Timeline ist navigierbar | `run:show` + Audit-Abfrage | ja |
| W9.8 | Argument-Erfassung redigiert Zugangsdaten und deklarierte Geheimfelder | Testlauf mit Geheimfeld | ja |
| W9.9 | Datenzugriff wird über den Kontext gescopt, nie über das LLM | Code-Inspektion einer datenlesenden [Action](../../glossary/action.md) | ja |
| W9.10 | **Negativ:** Keine Operation ist ausschließlich als Agent-Tool implementiert, obwohl sie fachlich zur Anwendung gehört | Review der Tool-Liste gegen die Action-Menge | nein |
| W9.11 | **Verstecken ist kein Schutz:** Eine Operation mit `agentTool: false` wird bei direktem Aufruf durch einen unberechtigten Aktor trotzdem von der Autorisierung abgewiesen — nicht erst durch ihre Abwesenheit im Katalog | Direktaufruf der Operation unter einer unberechtigten Identität, an einem [Channel](../../glossary/channel.md), an dem sie nicht gelistet ist; erwartet wird ein Autorisierungsfehler, keine Ausführung | ja |
| W9.12 | Nicht exponiert liefert `404`, exponiert-aber-unberechtigt liefert `403` — die Antwort verrät nicht, was die Exposition verbirgt | Zwei HTTP-Aufrufe gegen dieselbe Operation | nein |
