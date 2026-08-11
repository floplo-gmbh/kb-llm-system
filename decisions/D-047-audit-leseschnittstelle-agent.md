---
id: decision:D-047-audit-leseschnittstelle-agent
type: decision
title: Audit-Leseschnittstelle ist agent-konsumierbar — Actions statt Extraprogramm
description: Audit-Leseschnittstelle ist agent-konsumierbar — Actions statt Extraprogramm
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: uses
  target: concept:action-parity
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:modul-w15
status: stable
generated: { by: claude/opus-5, at: 2026-08-07 00:00:00+00:00 }
---

# D-047 — Audit-Leseschnittstelle ist agent-konsumierbar

## Kontext

Kap. 5 fordert Reader und Replay als Pflicht-Feature, [D-041](./D-041-inspector-sichtbarkeitsstufen.md) ergänzt den [Run-Inspector](../glossary/run-inspector.md) am Ort der Antwort. Beide sind auf **Menschen** gemünzt: gerendert, ein Vorgang, im Moment des Zweifels.

Der Guide setzt aber an jedem Schritt eine **Entwickler-KI** voraus, die report-first prüft. Sie prüft damit den Code gegen den Plan — nie das Verhalten gegen die Rechnung. Prompt-Optimierung ist genau diese zweite Prüfung: über Kohorten von [Runs](../glossary/run.md) hinweg, gegen Token, Kosten und Cache-Wirkung. Ohne maschinell verwertbaren Zugriff bleibt sie Handarbeit oder Vermutung.

## Alternativen

1. **Formatierte Reader-Ausgabe parsen lassen** — funktioniert eine Weile und bricht bei jeder Layoutänderung. Prosa ist kein Vertrag.
2. **Eigener Analyse-Dienst neben dem Audit** — ein zweiter Datenpfad mit eigener Berechtigung und eigener Wahrheit; genau das, was D-041 für den Inspector bereits ausgeschlossen hat.
3. **Die Leseoperationen sind [Actions](../glossary/action.md) mit strukturierter Ausgabe und [Exposure Flags](../glossary/exposure-flag.md).**

## Entscheidung

Variante 3 — die konsequente Anwendung von [Action-Parität](../concepts/action-parity.md) auf die Leseseite. Verbindlich:

1. **Strukturierte Ausgabe ist Pflicht, nicht Option.** Jede Leseoperation der Audit-Kette liefert auf Anforderung ein maschinenlesbares Format (JSON/JSONL). Die menschenlesbare Darstellung ist eine Projektion darauf, nicht umgekehrt.
2. **Stabile Selektoren.** Adressierbar sind mindestens `runId`, `threadId`, [Topic](../glossary/topic.md), `definitionKey` + `instructionsVersion`, Zeitraum und Status. Ein Reader, der nur „letzter Run" kennt, taugt für Einzelfälle und nicht für Optimierung.
3. **Kanal per Flag.** CLI und MCP sind Expositions-Entscheidungen am Deskriptor ([D-029](./D-029-expositions-flags.md)), keine getrennten Programme. Welche Kanäle der Host schaltet, ist Host-Entscheidung; **mindestens einer** muss agent-erreichbar sein.
4. **Die Sichtbarkeitsstufen aus D-041 gelten unverändert.** Der Kanal ändert keine Berechtigung: Stufe 3 bleibt eine eigene, auditierte Berechtigung, auch wenn der Aufrufer eine Entwickler-KI auf einem Laptop ist. „Ist ja nur die Entwicklungsumgebung" ist keine Ausnahme — Entwicklung an Produktionsdaten ist der Normalfall, nicht die Abweichung.
5. **Kein zweiter Datenpfad.** Dieselbe Frage über CLI und über MCP muss dieselbe Antwort liefern. Weicht sie ab, ist das ein Fehler im Audit, nicht im Kanal.

## Konsequenzen

- Positiv: Die Entwickler-KI wird vom Code-Prüfer zum Verhaltens-Prüfer. Die Konformitätsprüfungen des Guides bekommen ein Gegenstück, das nach dem Deployment greift. Der [Caller](../glossary/caller.md) ist ohnehin schon Auditfeld ([D-030](./D-030-audit-aufrufer-dimension.md)) — Zugriffe der Entwickler-KI sind damit ohne Zusatzarbeit nachvollziehbar.
- Negativ: Das Ausgabeformat wird zum Vertrag und braucht Versionierung. Das ist der Preis dafür, dass ein Konsument es programmatisch liest.
- Grenze: Verdichtung, Redaktion und die Behandlung fremden Nutzertexts regelt [D-048](./D-048-abgeleitete-kennzahlen-default.md), nicht diese Entscheidung.
- Nicht Teil: die Wahl des Kanals. Ein CLI mit `--json` erfüllt die Norm genauso wie ein lokaler MCP-Server.
