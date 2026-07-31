---
id: concept:context-compaction
type: concept
title: Kontext-Kompaktierung
description: Prozessor-Pipeline aus Limiter, Trimmer und Compactor — mit Schutzzonen
  und persistierten Artefakten.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:context-processor
- predicate: decided_in
  target: decision:D-006-kompaktierung-artefakte-persistieren
- predicate: specified_in
  target: blueprint:kap-08
- predicate: taught_in
  target: guide:modul-w2
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Kontext-Kompaktierung

**Problem:** Lange Gespräche und lange Agent-Läufe sprengen das Kontextfenster — und naive Kürzung schneidet genau das weg, was der [Agent](../glossary/agent.md) noch braucht.

**Mechanismus — die Prozessor-Pipeline** (`process(messages, budget, runContext) → messages`, pro [Agent-Definition](../glossary/agent-definition.md) konfiguriert):

- **`TokenLimiter`** — hartes Fenster, läuft immer als letzter.
- **`ToolResultTrimmer`** — kürzt Tool-Results älterer Runden (der größte Kontextfresser).
- **`HistoryCompactor`** — LLM-Summarization ab Token-Schwelle (Richtwert 70 % des Budgets); der älteste Historienteil wird zum persistierten Summary-Artefakt ([D-006](../decisions/D-006-kompaktierung-artefakte-persistieren.md)) und ersetzt die Original-Messages. Der Compactor ist selbst ein [Run](../glossary/run.md) auf `fast`-Tier.

**Schutzzonen — unantastbar:** [System-Prompt](../glossary/system-prompt.md), aktuelle Runde, ursprünglicher Auftrag (erste User-Message). Ein Agent, der sein eigenes Ziel wegkomprimiert, ist der klassische Long-Run-Bug.

**Audit-Kohärenz by design:** Der Payload-Writer persistiert den *tatsächlich gesendeten* (kompaktierten) Kontext; die Artefakte erklären dessen Entstehung.

**Aufgabenfortschritt ist eine Schutzzone dem Sinn nach (v2.2):** [Modi](./chat-modes.md) sind zustandslos — wie weit ein Vorgang gediehen ist, steht ausschließlich im Verlauf. Eine Zusammenfassung, die „vier Rechnungsposten sind erfasst" verliert, lässt den Agenten von vorn anfangen; der Nutzer erlebt das als Aussetzer. Wer Prozesswissen in [Modi](../glossary/mode.md) legt, muss die Kompaktierung deshalb so führen, dass Aufgabenfortschritt erhalten bleibt — als ausdrückliche Vorgabe an den `HistoryCompactor`, nicht als Hoffnung.

**Der Modus-Wechsel ist ein natürlicher Kompaktierungspunkt:** Ohnehin wird der Kontext gewechselt, also ist es der günstigste Moment, den Fortschritt bewusst festzuschreiben statt ihn später zu rekonstruieren. Was dabei **nicht** angetastet wird, sind die bestehenden Schutzzonen — der System-Prompt und damit auch der Modus-Körper selbst.

**Grenzen:** Summarization ist verlustbehaftet — deshalb Artefakte persistieren statt beim Resume neu rechnen, und deshalb koexistieren bei [Attachments](./attachment-pipeline.md) native und Text-Repräsentation.
