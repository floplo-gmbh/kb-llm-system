---
id: blueprint:kap-17
type: blueprint
title: Gap-Analyse & Migrations-Roadmap (Nuxony)
description: 'Mapping des Plans auf das Nuxony-Ist: was bleibt, was wird refaktoriert,
  was fehlt — priorisiert.'
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: decided_in
  target: decision:D-028-action-paritaet
- predicate: decided_in
  target: decision:D-030-audit-aufrufer-dimension
- predicate: decided_in
  target: decision:D-031-progressive-offenlegung
- predicate: decided_in
  target: decision:D-033-resource-scope-kaskade
- predicate: decided_in
  target: decision:D-039-mcp-server-und-a2a
- predicate: decided_in
  target: decision:D-028-action-paritaet
- predicate: decided_in
  target: decision:D-030-audit-aufrufer-dimension
- predicate: decided_in
  target: decision:D-031-progressive-offenlegung
- predicate: decided_in
  target: decision:D-033-resource-scope-kaskade
- predicate: decided_in
  target: decision:D-039-mcp-server-und-a2a
- predicate: decided_in
  target: decision:D-015-deltas-nicht-persistieren
- predicate: decided_in
  target: decision:D-016-returns-untrusted-content
- predicate: decided_in
  target: decision:D-022-single-invocation-runs
- predicate: decided_in
  target: decision:D-023-payload-blob-empfehlung
- predicate: decided_in
  target: decision:D-014-loop-ownership
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 17. Gap-Analyse & Migrations-Roadmap (Nuxony)

### Zweck
Mapping des Plans auf das Nuxony-Ist: was bleibt, was wird refaktoriert, was fehlt — priorisiert.

### Status
**Ausgefüllt in Task 111** (`task-llm-chat-module-optimization.md`): Code-verifizierte Gap-Analyse, priorisierte Roadmap (P0–P4 + Web-Tools-Slice), Grill-Beschlüsse zum Ausführungsmodell (sync-im-Request, transport-agnostische Runtime, State-in-DB) und die ausgefüllte Nuxony-Instanz der Checkliste (Kap. 16). Task 111 ist die lebende, kanonische Instanz dieses Kapitels; dieses Dokument bleibt der system-agnostische Blueprint.

### Rückgeflossenes Architektur-Feedback (Task 111 → Blueprint v2.0)
1. **Reconnect-Mindestvertrag** (Kap. 11) — „Replay" präzise definiert, Delta-Replay als Optimierung deklariert.
2. **`returnsUntrustedContent` als Tool-Flag** (Kap. 6) — Envelope entlang der Datenquelle statt des Transportwegs; gilt auch für interne [Tools](../glossary/tool.md) (`web_fetch`, `email_read`).
3. **Single-Invocation-Runs** (Kap. 1/5/7) — „Alles ist ein [Run](../glossary/run.md)" ≠ „alles ist eine Loop"; `LlmCall.stepId` nullable.
4. **Payload-Blob zur Empfehlung abgeschwächt** (Kap. 5) — Anforderung ist Entkopplung, nicht ein bestimmtes Entity.
5. **Loop-Eigentümerschaft als Prinzip** (Kap. 7) — Fremd-SDKs nur unterhalb der L1-Naht; erspart künftigen Implementierungen den teuersten Migrationsposten.

**zweite Feedback-Runde (agent-native-Review, Juli 2026)**

Ein Review gegen das agent-native-Framework (BuilderIO) deckte eine systematische Lücke auf: Der Blueprint beschrieb das LLM-Subsystem vollständig, ließ aber die **Beziehung zwischen [Agent](../glossary/agent.md) und Anwendung** undefiniert. Daraus entstand v2.1:

**Architektur (neue Kapitelinhalte):**
1. **Action-Parität** (Kap. 1/3/6) — eine Operation, viele Channels; Tools sind Projektionen.
2. **[Exposure Flags](../glossary/exposure-flag.md)** (Kap. 6) — Sichtbarkeit getrennt von Fähigkeit.
3. **Caller-Dimension im Audit** (Kap. 5) — wer handelte: Mensch, Agent, fremdes System.
4. **Progressive Offenlegung / Skills** (Kap. 10) — Kontext-Expansion als Gegenstück zur Kompaktierung.
5. **Ein Chat statt vieler Bots** (Kap. 7) — dynamische Auflösung pro Turn, statische Guardrails.
6. **[Agent-Resources](../glossary/agent-resource.md) & Scope-Kaskade** (Kap. 8) — ein Datentyp, drei Ebenen, Per-User-Anpassung.
7. **Outbound-Interop** (Kap. 13) — MCP-Server sein und A2A-Peer, nicht nur Client.
8. **Tool-Katalog-Skalierung** (Kap. 6) — Schnitt, Sichtbarkeit, Katalog-Stufen.
9. **[Agent-Teams](../glossary/agent-team.md)** (Kap. 7) — Authoring-Schicht über der Delegation.

**[Adapter](../glossary/adapter.md)/UI (Kap. 12):** angedockte und Vollbild-Oberfläche · UI-Kontext-Awareness (`view_screen`/`navigate`) · selektive Modellwahl durch den Nutzer.

**Präzisierungen bestehender Entscheidungen:** Approval als Prädikat mit fail-closed ([D-034](../decisions/D-034-approval-praedikat.md)) · Output-Schema auf Tool-Ebene ([D-036](../decisions/D-036-output-schema-tool-ebene.md)) · Parallelität statt Vertagung ([D-035](../decisions/D-035-parallelitaet-per-flag.md), inzwischen abgelöst durch [D-056](../decisions/D-056-parallelitaet-als-default.md)) · Learnings-Erfassung als [Skill](../glossary/skill.md) ([D-040](../decisions/D-040-learnings-als-skill.md)) · Eval-Gate in CI ([D-038](../decisions/D-038-eval-gate-in-ci.md)).

**Geprüft und verworfen:** „maximale Iterationen" und „MCP-Server einbinden" standen auf der Kandidatenliste, waren aber bereits abgedeckt (`maxSteps`/[D-007](../decisions/D-007-limits-als-failed.md) bzw. Wahlmodul W5).

**[Modi](../glossary/mode.md), Cache-Grenze, Begriffsschärfungen (Juli 2026)**

Eine Durchsicht der Operations-Oberflächen und der Chat-Struktur legte zwei Lücken und einen Defekt offen:

1. **Autorisierung war Prosa, nicht Norm.** Dass die Berechtigungsprüfung an allen Channels identisch ist, stand in einem Concept-Satz — nicht im Blueprint und in keiner Prüfung. Jetzt Invariante in Kap. 6 plus Check W9.11. Der zugehörige Glossar-Defekt („welche Oberfläche eine Operation *aufrufen darf*") ist an allen vier Fundstellen korrigiert.
2. **„Oberfläche" war zweideutig** — Auslöseweg in Kap. 6 gegenüber Frontend in W13/W14. Aufgelöst durch das Lemma [Channel](../glossary/channel.md); [Caller](../glossary/caller.md) ist derselbe Wert als Auditfeld.
3. **Die gröbere Körnung der dynamischen Auflösung fehlte.** D-032 kannte nur additive Skills pro Turn; eine wechselnde *Funktion* mit eigenem Prozesswissen war nicht ausdrückbar. Jetzt [Modi](../concepts/chat-modes.md) — exklusiv, zustandslos ([D-043](../decisions/D-043-modus-als-prompt-sektion.md)).

**Zwei Funde, die außerhalb des ursprünglichen Auftrags lagen:**

- **Prompt-Caches waren nirgends bedacht.** Die Sektionsordnung war zufällig richtig sortiert, aber nur mit Lesbarkeit begründet. Jetzt Norm mit Kostenwirkung ([D-044](../decisions/D-044-cache-grenze.md)).
- **Die Resource-Kaskade hatte ein Loch:** `instructions/<slug>.md` war ein kaskadierbarer Pfad — wörtlich gelesen durfte ein einzelner Nutzer Identität und Guardrails überschreiben, entgegen D-032. Geschlossen ([D-045](../decisions/D-045-user-specifications.md)).

**Geprüft und verworfen:** ein `eager`-Flag an Skills (bricht D-031 und Check W10.1 — was immer präsent sein muss, ist Modus-Körper) · eigene Lemmata „Operation" und „Eingang" ([Action](../glossary/action.md), Channel und Caller decken das ab) · die flache Invariante „Exposition ist nie Sicherheitsgrenze" (widerspricht D-029; korrekt ist *Katalog-Sichtbarkeit* ersetzt nie die Autorisierung).

**Progressive Materialisierung (August 2026)**

Kap. 9 beantwortete *wann* [Attachments](../glossary/attachment.md) verarbeitet werden (lazy default), ließ aber *was* offen: feste Verarbeitungsketten sind für unbekannte Absicht zu teuer und oft falsch. Jetzt entscheidet die Pipeline das *Wie* der Einspeisung und der [Agent](../glossary/agent.md) situativ das *Was* über Materialisierungs-[Tools](../glossary/tool.md) ([D-046](../decisions/D-046-agent-entscheidet-verarbeitung.md), [Progressive Materialisierung](../concepts/progressive-materialization.md)). Dasselbe Muster schließt die Musterfamilie mit Wissen (progressive Offenlegung) und Fähigkeiten (Tool-Katalog-Skalierung).

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [chat-modes](../concepts/chat-modes.md) · [progressive-materialization](../concepts/progressive-materialization.md)

**Entscheidungen (Warum so?):** [D-014](../decisions/D-014-loop-ownership.md) · [D-015](../decisions/D-015-deltas-nicht-persistieren.md) · [D-016](../decisions/D-016-returns-untrusted-content.md) · [D-022](../decisions/D-022-single-invocation-runs.md) · [D-023](../decisions/D-023-payload-blob-empfehlung.md) · [D-028](../decisions/D-028-action-paritaet.md) · [D-030](../decisions/D-030-audit-aufrufer-dimension.md) · [D-031](../decisions/D-031-progressive-offenlegung.md) · [D-033](../decisions/D-033-resource-scope-kaskade.md) · [D-039](../decisions/D-039-mcp-server-und-a2a.md) · [D-043](../decisions/D-043-modus-als-prompt-sektion.md) · [D-044](../decisions/D-044-cache-grenze.md) · [D-045](../decisions/D-045-user-specifications.md) · [D-046](../decisions/D-046-agent-entscheidet-verarbeitung.md)

**Begriffe:** [channel](../glossary/channel.md)
