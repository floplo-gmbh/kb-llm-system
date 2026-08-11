---
id: blueprint:kap-01
type: blueprint
title: Zielbild & Prinzipien
description: Definiert, was das System ist, für wen der Plan gilt und welche nicht
  verhandelbaren Prinzipien alle Folgeentscheidungen binden.
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:action-parity
- predicate: decided_in
  target: decision:D-028-action-paritaet
- predicate: decided_in
  target: decision:D-038-eval-gate-in-ci
- predicate: decided_in
  target: decision:D-022-single-invocation-runs
- predicate: defines
  target: term:run
- predicate: taught_in
  target: guide:schritt-01
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.5.0 (konsolidiert)
---

## 1. Zielbild & Prinzipien

### Zweck
Definiert, was das System ist, für wen der Plan gilt und welche nicht verhandelbaren Prinzipien alle Folgeentscheidungen binden.

### Festgelegt
- **Self-contained:** Keine harte Abhängigkeit von externen Observability-/Orchestrierungsplattformen (kein Langfuse, kein LangSmith). Logging, Audit, Kosten sind Kernfunktionen des Systems selbst.
- **Auditierbar by default:** Jeder LLM-Aufruf hinterlässt eine vollständige, replay-fähige Spur — Request-Payload exakt wie gesendet.
- **Alles ist ein Run:** Chat-Nachricht, Klassifikations-Job, Cron-Agent — derselbe Ausführungs- und Audit-Pfad. Chat ist ein [Adapter](../glossary/adapter.md), kein Sonderfall. *„Alles ist ein Run" heißt jedoch nicht „alles ist eine Loop"* — Single-Invocation-Runs brauchen keine Step-Maschinerie (→ Kap. 5/7).
- **Plan ist system-agnostisch:** Nuxony (PHP/Symfony + Nuxt) ist Inspirationsquelle und erster Anwendungsfall, nicht Vorlage. Der Plan muss auch auf Node.js- oder andere Stacks anwendbar sein.
- **Migrationsfreundlichkeit als Constraint:** Wo eine Umsetzung vom Plan abweicht, wird die Abweichung explizit dokumentiert (→ Kap. 17).
- **OSI-Konformität** für alle vorausgesetzten Komponenten.
- **Zielgruppe:** primär Architektur-Referenz für die Anwendung auf eigene und fremde Systeme; so geschrieben, dass Kapitel als Content-Grundlage (Blog/Serie) extrahierbar sind — ohne didaktische Kompromisse im Dokument selbst.
- **Nicht-Ziele:** Multi-Tenant-Billing (Kostendaten liegen vor, Abrechnung ist Host-Sache), Fine-Tuning/Modell-Hosting, RAG-/Knowledge-Interna (= [Tools](../glossary/tool.md), Kap. 6), Evals-/Testing-Framework (V2-Kandidat), volle Workflow-Engine (V2, Schnittstelle in Kap. 3/13 definiert), UI-Framework-Spezifika.


**Agent-/Menschen-Parität**

- **Der [Agent](../glossary/agent.md) kann, was der Mensch kann:** Fähigkeiten der Anwendung werden **einmal** definiert und von allen Oberflächen konsumiert — UI, Agent, HTTP, MCP, CLI ([Action-Parität](../concepts/action-parity.md), [D-028](../decisions/D-028-action-paritaet.md)). Der Plan gibt damit Existenz und Vertrag einer Anwendungs-Operationsschicht vor, ohne ihre Implementierung vorzuschreiben; er bleibt system-agnostisch.
- **Sichtbarkeit ist getrennt von Fähigkeit:** Parität heißt gleiche *Möglichkeit*, nicht gleiche *Sichtbarkeit* — geregelt über [Exposure Flags](../glossary/exposure-flag.md) ([D-029](../decisions/D-029-expositions-flags.md)).
- **Auditierbarkeit erweitert sich auf den [Caller](../glossary/caller.md):** nicht nur, was das LLM tat, sondern wer handelte — Mensch, Agent oder fremdes System ([D-030](../decisions/D-030-audit-aufrufer-dimension.md)).
- **Geändertes Nicht-Ziel:** Ein Evals-/Testing-*Framework* bleibt out of scope — ein **Eval-Gate in CI** ist ab v2.1 Anforderung ([D-038](../decisions/D-038-eval-gate-in-ci.md)).

### Decision Log
- **Referenz vor Didaktik:** Ein Dokument, das beides gleichzeitig sein will, wird beides schlecht; Extraktion für Content ist der bessere Weg als Vereinfachung an der Quelle.

- **Parität als Prinzip statt als Feature:** Getrennt gebaute Agent- und Anwendungsfähigkeiten driften unweigerlich auseinander; die Trennung ist die Ursache, nicht das Symptom. Deshalb steht sie bei den Prinzipien.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [action-parity](../concepts/action-parity.md)

**Entscheidungen (Warum so?):** [D-022](../decisions/D-022-single-invocation-runs.md) · [D-028](../decisions/D-028-action-paritaet.md) · [D-038](../decisions/D-038-eval-gate-in-ci.md)

**Begriffe:** [run](../glossary/run.md)

**Im Guide:** [schritt-01](../guide/schritt-01-der-eine-call.md)
