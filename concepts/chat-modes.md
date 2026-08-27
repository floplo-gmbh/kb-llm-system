---
id: concept:chat-modes
type: concept
title: Modi — exklusive Funktionsabschnitte in einem Chat
description: Ein Chat, viele Funktionen — der Modus ist die gröbere Körnung der dynamischen
  Auflösung, exklusiv statt additiv.
tags: [mechanismus]
relations:
- predicate: defines
  target: term:mode
- predicate: uses
  target: concept:prompt-assembly-pipeline
- predicate: uses
  target: concept:progressive-disclosure
- predicate: uses
  target: concept:tool-catalog-scaling
- predicate: decided_in
  target: decision:D-043-modus-als-prompt-sektion
- predicate: constrains
  target: decision:D-032-ein-chat-dynamische-aufloesung
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w10
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# Modi — exklusive Funktionsabschnitte in einem Chat

**Problem:** [Ein Chat statt vieler Bots](../decisions/D-032-ein-chat-dynamische-aufloesung.md) ist entschieden, und [progressive Offenlegung](./progressive-disclosure.md) liefert dafür die feine Körnung: einzelne Wissenseinheiten, situativ geladen, additiv. Was fehlt, ist die **gröbere** Körnung. Ein Portal, das Rechnungen erstellt, prüft und verbucht, braucht pro Aufgabe nicht drei Skills, sondern *einen anderen Arbeitsmodus* — mit eigenem Prozesswissen, eigenem Werkzeugzuschnitt und der Eigenschaft, dass der vorige [Modus](../glossary/mode.md) dabei **endet**. Mit Skills lässt sich das nicht ausdrücken, weil Skills sich ansammeln; mit Session-Overrides nicht, weil die nicht aufzählbar und nicht auffindbar sind.

**Mechanismus — eine Sektion, ein Schlüssel, ein Wechsel-Tool:**

1. **Der aktive Modus steht im Prompt** — Schlüssel *und* Körper, als eigene Sektion direkt nach den [Instructions](../glossary/instructions.md). Ohne den Schlüssel im Klartext kann das Modell nicht wissen, wo es steht, und damit auch nicht sinnvoll wechseln.
2. **Die Instructions tragen die Wechsel-Fähigkeit** — in *jedem* Modus steht dort, dass gewechselt werden kann und wie. Das ist der eine Satz, der den Mechanismus überhaupt erreichbar macht.
3. **Der Wechsel ist ein Tool-Step** (`switch_mode`) und wird auditiert wie `load_skill`.
4. **Der Modus-Körper verweist auf interne Skills** („Schritt 1: alle Daten erfassen — dazu [Skill](../glossary/skill.md) `invoice-intake` laden"). Damit bleibt der Körper knapp und das Detail nachladbar.

**Die Beschreibung ist der Schaltpunkt** — genauso wie bei Skills. Sie benennt die *Auslösesituation* („wenn der Nutzer eine Rechnung erstellen, prüfen oder korrigieren will"), nicht den Inhalt („Modus für Rechnungswesen"). Sie ist der einzige Text, den das Modell liest, bevor es wechselt, und gehört damit in die Eval-Suite ([D-038](../decisions/D-038-eval-gate-in-ci.md)).

**Kein Widerspruch zu D-032, sondern dessen Fortsetzung:** Verworfen wurden dort Bot-Auswahl und Routing — beide, weil sie beim Wechsel Verlauf und Kontext verlieren. Ein Modus-Wechsel findet **innerhalb** derselben Konversation statt; genau die beiden Ausschlussgründe treffen nicht zu. Die Grenze aus D-032 bleibt unangetastet: dynamisch ist, was der [Agent](../glossary/agent.md) *weiß* und *kann* — nie, wer er ist oder was er *darf*.

**Werkzeugumfang — Default uneingeschränkt.** Ein Modus ist ein Hinweis auf die Funktion, kein Käfig: auch mitten in einem Modus kann ein Nutzer legitim etwas Themenfremdes brauchen. Deshalb sieht ein Modus zunächst alles, was die [Agent-Definition](../glossary/agent-definition.md) erlaubt; `modeToolAllowlist` und `modeToolDenylist` sind optional (Formel in Kap. 6). Wer verengt, tut das aus Katalog-Hygiene — **nie** aus Sicherheit, denn die Autorisierung sitzt in der Operation ([Action-Parität](./action-parity.md)).

**Zustandslos, und das ist eine Entscheidung:** Der Modus trägt keinen Fortschritt. Was schon erledigt ist, steht im Verlauf. Das hält den Baustein klein — verschiebt aber Verantwortung in die [Kompaktierung](./context-compaction.md): wer Prozesswissen in Modi legt und Fortschritt im Verlauf hält, muss so zusammenfassen, dass Aufgabenfortschritt erhalten bleibt ([D-070](../decisions/D-070-erhaltungspflicht-kompaktierung.md)).

**Grenzen:** Modi sind kein Ersatz für Autorisierung und kein Ersatz für gute Skill-Beschreibungen. Und sie kosten Cache: ein Wechsel entwertet alles ab der Modus-Sektion. Das ist bewusst bezahlt — gewechselt wird ein- bis zweimal pro Gespräch, gesprochen ständig ([D-044](../decisions/D-044-cache-grenze.md)).
