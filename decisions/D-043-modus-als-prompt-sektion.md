---
id: decision:D-043-modus-als-prompt-sektion
type: decision
title: Modus als exklusive, zustandslose Prompt-Sektion
description: Modus als exklusive, zustandslose Prompt-Sektion
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:chat-modes
- predicate: constrains
  target: decision:D-032-ein-chat-dynamische-aufloesung
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# D-043 — Modus als exklusive, zustandslose Prompt-Sektion

## Kontext

[D-032](./D-032-ein-chat-dynamische-aufloesung.md) hat *ein Chat statt vieler Bots* entschieden, [D-031](./D-031-progressive-offenlegung.md) die feine Körnung dafür geliefert: Skills, situativ geladen, additiv. In einem Portal mit vielen fachlichen Aufgaben fehlt die gröbere Körnung — der Wechsel der *Funktion*, in der der Chat gerade unterwegs ist, mit eigenem Prozesswissen und dem Ende des vorigen Zustands. Additive Mechanismen können das nicht ausdrücken.

## Alternativen

1. **Mit Skills und Session-Overrides auskommen** — spart einen Begriff, aber Skills sind additiv (geladenes Prozesswissen bleibt liegen und mischt sich mit dem nächsten Vorgang), und Overrides sind nicht aufzählbar, nicht auffindbar und nicht beschreibbar. Beide können „genau eines gilt jetzt" nicht garantieren.
2. **Ein `eager`-Flag am [Skill](../glossary/skill.md)** — Skills, die sofort vollständig in den Prompt gehören. Bricht die Kernzusage von D-031 (im Prompt steht nur der Katalog) und damit den Pflicht-Check W10.1, und teilt den Skill-Mechanismus in zwei Sorten mit unterschiedlichem Verhalten.
3. **[Modus](../glossary/mode.md) mit Lebenszyklus und Fortschritt** — Zustandsmaschine je Modus, Schritte, Abschluss-Signal. Mächtig, aber verdoppelt das Working-Memory-Thema und macht aus einer Prompt-Sektion ein Teilsystem.
4. **Modus als exklusive, zustandslose Prompt-Sektion** — ein Schlüssel plus Körper, genau einer aktiv, Wechsel per auditiertem Tool-Step, Fortschritt bleibt im Verlauf.

## Entscheidung

Variante 4.

- **Exklusiv:** Genau ein Modus ist aktiv; der nächste ersetzt den vorigen. Das ist der Unterschied zum Skill und der Grund, warum es ein eigener Baustein ist.
- **Zustandslos:** Der einzige Zustand ist der aktive Schlüssel an der Sitzung. Fortschritt geht aus dem Verlauf hervor.
- **Der Default ist ein Modus wie jeder andere**, markiert als Einstieg. Kein Sonderzustand „kein Modus", kein automatischer Rückfall, kein Modus-Ende; Wechsel auch direkt von Modus zu Modus.
- **Semantisch gesteuert:** Gewechselt wird, wenn eine Nutzeräußerung es motiviert — kein fest verdrahteter Ablauf.
- **Wechsel-Politik ist konfigurierbar:** Modell, Nutzer, beide, oder fest verdrahtet (ein Modus pro [Agent-Definition](../glossary/agent-definition.md)). Der letzte Fall ist die von D-032 ausdrücklich offengelassene Einstiegsstufe „abgegrenzter Spezialagent".
- **[Instructions](../glossary/instructions.md) bleiben unberührt.** Ein Modus, der Identität, Guardrails oder Berechtigungen verschiebt, ist ein Verstoß, kein Feature.
- **Interne Skills** werden nach zwei unabhängigen Achsen unterschieden — Sichtbarkeit (intern / User-Org) und Bindung (global / modus-gebunden). Kein `eager`-Flag; was immer im Prompt stehen muss, ist Modus-Körper.

## Konsequenzen

- Positiv: Ein Chat trägt beliebig viele Fachfunktionen, ohne dass der Nutzer wählen muss, welchen Bot er anspricht. Der Baustein bleibt klein — eine Prompt-Sektion und ein Schlüssel, kein Teilsystem. D-031 und der Check W10.1 bleiben unangetastet.
- Negativ: Ein Wechsel entwertet den Prompt-Cache ab der Modus-Sektion ([D-044](./D-044-cache-grenze.md)). Und die Qualität hängt vollständig an den Modus-Beschreibungen — dieselbe Abhängigkeit wie bei Skills, mit derselben Konsequenz: sie gehören in die Eval-Suite ([D-038](./D-038-eval-gate-in-ci.md)).
- Grenze, die Aufmerksamkeit braucht: Weil der Fortschritt **nur** im Verlauf lebt, wird die [Kompaktierung](../concepts/context-compaction.md) fachlich relevant. Eine Zusammenfassung, die „vier Posten sind erfasst" verliert, lässt den Agenten von vorn anfangen. Der Modus-Wechsel ist deshalb ein natürlicher Punkt, den Fortschritt bewusst festzuschreiben.
