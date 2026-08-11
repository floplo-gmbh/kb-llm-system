---
id: blueprint:kap-14
type: blueprint
title: Verbesserungsschleife — Rückmeldung, Triage, Beleg
description: Der Rückkanal des Systems — wie Fehler an Skills, Modi und Instructions
  erfasst, belegt, aufgelöst und in eine bessere Version überführt werden.
maturity: final
tags: [norm]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: uses
  target: concept:improvement-loop
- predicate: uses
  target: concept:action-parity
- predicate: uses
  target: concept:agent-resource-scoping
- predicate: defines
  target: term:resource-feedback
- predicate: decided_in
  target: decision:D-053-feedback-als-action
- predicate: decided_in
  target: decision:D-054-aufloesung-statt-loeschung
- predicate: taught_in
  target: guide:modul-w16
status: stable
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
part_of: blueprint
source: llm-blueprint.md v2.6.0 (konsolidiert)
---

## 14. Verbesserungsschleife: Rückmeldung, Triage, Beleg

### Zweck
Der Rückkanal. Kapitel 4–13 beschreiben, wie Wissen in den [Agent](../glossary/agent.md) hineinkommt; dieses Kapitel beschreibt, wie es besser wird — wie Fehler an [Skills](../glossary/skill.md), [Modi](../glossary/mode.md) und [Instructions](../glossary/instructions.md) erfasst, belegt, aufgelöst und in eine neue Version überführt werden.

### Festgelegt

**Eine Operation, drei Aufrufer**

- Rückmeldung ist **eine** [Action](../glossary/action.md), nicht drei Wege ([Action-Parität](../concepts/action-parity.md), [D-053](../decisions/D-053-feedback-als-action.md)). Wer sie aufrufen darf, ist eine Frage der [Exposure Flags](../glossary/exposure-flag.md):
  - **Der Agent** meldet, wenn er *bewusst* an einer Wissenslücke scheitert („der Skill sagt nichts zu Teillieferungen"). Das kann ein Modell zuverlässig.
  - **Der Nutzer** meldet über die Oberfläche, an der Antwort, die ihn gestört hat.
  - **Das System** meldet aus einer Auswertung heraus (unten).
- Der [Caller](../glossary/caller.md) steht durch [D-030](../decisions/D-030-audit-aufrufer-dimension.md) ohnehin im Audit — „wer hat gemeldet" ist keine Zusatzerfassung.
- **Selbsteinschätzung im laufenden Turn ist kein Meldeweg.** Ein Modell, das seine eigene Leistung beurteilt, meldet systematisch zu selten; hält man es per Prompt dazu an, zu oft. Frustrationssignale werden **abgeleitet**, nicht erfragt.

**Das Ziel ist Resource + Version**

- Eine Meldung zeigt auf eine [Agent-Resource](../glossary/agent-resource.md) **mit ihrer Version**, nie auf einen Namen. Ohne Versionsbindung ist sie weder auswertbar noch verfallbar — und schleppt sich über Änderungen hinweg, die sie längst erledigt haben.
- **Nicht auf Skills begrenzt.** Skills, Modi und Instructions haben Körper, verursachen dieselbe Fehlerart und teilen dieselbe [Kaskade](../concepts/agent-resource-scoping.md). Ein gemeinsames Ziel-Modell kostet nichts extra.
- Der Scope der gemeldeten Resource (global / Organisation / persönlich) gehört zur Meldung: eine Lücke im globalen Skill ist ein anderer Vorgang als eine im persönlichen.

**Die Meldung verweist, sie beschreibt nicht**

- Pflichtfelder sind `runId` und, wo einschlägig, `stepId` — nicht eine nacherzählte Situation. Dieselbe Invariante wie beim [Run-Inspector](../glossary/run-inspector.md): **kein zweiter Datenpfad**, alles muss aus der Audit-Kette rekonstruierbar sein.
- Freitext ist Zusatz, nicht Ersatz. Eine Meldung ohne Evidenzverweis ist eine Meinung.
- **Kategorien sind Host-Sache**, aber ein **festes, kleines Vokabular** ist verbindlich gegenüber Freitext: Clustering über Freitext ist eine Modellaufgabe, Clustering über Kategorien ein `GROUP BY`.

**Auflösung statt Löschung**

- Jede Meldung wird **aufgelöst, nicht gelöscht** ([D-054](../decisions/D-054-aufloesung-statt-loeschung.md)). Zustand und **Begründung** sind Pflichtfelder — auch beim Verwerfen.
- Eine verworfene Meldung mit Grund ist ein **Ergebnis**, keine Lücke: sie verhindert, dass dieselbe Sache in sechs Monaten erneut diskutiert wird.
- Mindestens unterscheidbar: offen · umgesetzt (mit Zielversion) · verworfen (mit Grund) · verfallen (Zielversion existiert nicht mehr).

**Feedback bleibt Daten**

- Eine Meldung wird **nicht automatisch zu Anleitung**. Der Weg von der Meldung in einen Resource-Körper führt über einen Freigabeschritt — Entwurf ja, `ACTIVE` nie automatisch.
- Begründung: Ein Skill wird zu Instructions und trägt Autorität. Flösse Nutzertext automatisch in einen Körper, wäre das ein Injektionspfad von jedem Nutzer in den [System-Prompt](../glossary/system-prompt.md) aller anderen im selben Scope — dieselbe Grenze wie bei [D-045](../decisions/D-045-user-specifications.md).
- Meldungstexte werden als untrusted geführt ([Envelope](../concepts/untrusted-content-envelope.md)), wo sie in einen Modellkontext gelangen.

**Abgeleitete Signale**

- Die stärkeren Hinweise liegen **schon in der Audit-Kette** und sind Zähler und Diffs, keine Klassifikation: Umformulierung derselben Frage, Korrektur durch den Nutzer, Abbruch des [Threads](../glossary/thread.md), Regenerieren einer Antwort, Erreichen von `maxSteps`, wiederholt derselbe Tool-Fehler.
- Ableiten ist deterministisch, Triagieren darf ein Modell übernehmen — dieselbe Arbeitsteilung wie in [D-048](../decisions/D-048-abgeleitete-kennzahlen-default.md).
- **Der Nenner kommt aus dem Audit:** Fehlerrate = Meldungen ÷ Ladungen dieser Version. Die Ladungen sind bereits protokolliert (`load_skill`, `switch_mode`); ohne Nenner ist eine Meldungszahl bedeutungslos, weil sie nur die Nutzung misst.

**Beleg**

- Wo ein Eval-Gate existiert ([D-038](../decisions/D-038-eval-gate-in-ci.md)), ist die Kette **Meldung → Muster → Eval-Szenario → Änderung → Gate**. Das Szenario entsteht **vor** der Änderung: es beweist, dass das Problem real ist, schützt gegen Rückfall und beantwortet „hat es geholfen".
- Wo keines existiert, ist die Wirkung einer Änderung **nicht messbar**. Das ist zulässig, muss aber als bewusste Inkaufnahme benannt werden — nicht als Nebensache durchrutschen.

### Datenmodell

Ergänzt Block 4 aus Kap. 5. Prefix-Konvention wie dort.

| Entity | Kernfelder | Modul |
|---|---|---|
| `AgentResourceFeedback` | id, resourcePath, resourceScope, resourceVersion, category, note?, runId, stepId?, caller, actorId, orgId?, status, resolutionReason?, resolvedInVersion?, resolvedBy?, createdAt, resolvedAt? | Agent |

- `resourcePath` + `resourceScope` + `resourceVersion` identifizieren das Ziel eindeutig in der Kaskade.
- `status` und `resolutionReason` tragen die Auflösung; `resolvedInVersion` verbindet Meldung und Wirkung.
- Ein eigener Cluster- oder Muster-Datensatz ist **nicht** vorgeschrieben: Gruppierung über `(resourcePath, resourceVersion, category)` ist eine Abfrage, keine Entity.

### Offene Host-Entscheidungen

Der Plan schreibt hier bewusst nichts vor; die Fragen stehen in Kap. 16 (#38–#43): Aufbewahrung und Evidenz-Strategie, Sichtbarkeit für den meldenden Nutzer, Triage-Rhythmus, Kategorien-Vokabular sowie Melde- und Auflösungsberechtigung.

**Die Frage mit der größten Konsequenz** ist die Evidenz: Eine Meldung soll bleiben, die Audit-Kette hat eine Aufbewahrungsfrist (Kap. 5) — irgendwann überlebt die Meldung ihren eigenen Beweis. Drei vertretbare Antworten, jede mit Preis: bei der Erfassung ein Beweis-Minimum mitschneiden (Speicher, Duplikation) · den Verweis als tot markieren, wenn der [Run](../glossary/run.md) verfällt (ehrlich, aber unprüfbar) · Runs mit Meldung von der Löschung ausnehmen (sauber, aber eine Hintertür an der Retention vorbei).

### Decision Log
- **Rückkanal als eigenes Kapitel:** Der Fluss quert Erfassung (Kap. 6), Evidenz (Kap. 5), Ziel (Kap. 8), Wirkung (Kap. 10) und Beleg (D-038). Kein bestehendes Kapitel ist sein natürlicher Ort; ihn irgendwo anzuhängen hätte ihn zum Nachtrag gemacht.
- **Ziel ist Resource + Version, nicht Skill:** Eine Meldung ohne Versionsbindung altert nicht mit ihrem Gegenstand. Sie bleibt gültig aussehend, nachdem das Problem behoben wurde — und erzeugt genau die Rauschmenge, an der solche Schleifen sterben.
- **Auflösung statt Löschung:** Eine gelöschte Meldung ist nicht von einer nie erfassten unterscheidbar. Der Grund einer Ablehnung ist der eigentliche Wert — er beendet eine Diskussion dauerhaft statt nur für heute.
- **Verhalten schlägt Selbsteinschätzung:** Frustrationssignale aus dem Verlauf sind deterministisch und billig; ein Modell nach seiner eigenen Leistung zu fragen, ist teuer und verzerrt.
- **Kein Cluster-Entity:** Muster sind eine Abfrage über Ziel und Kategorie. Sie zu materialisieren hieße, eine zweite Wahrheit mit Invalidierungskosten zu schaffen — dieselbe Zurückhaltung wie bei der Aggregation in Kap. 5.

### Verknüpfte Knoten

**Konzepte (Wie funktioniert es?):** [action-parity](../concepts/action-parity.md) · [agent-resource-scoping](../concepts/agent-resource-scoping.md) · [improvement-loop](../concepts/improvement-loop.md) · [untrusted-content-envelope](../concepts/untrusted-content-envelope.md)

**Entscheidungen (Warum so?):** [D-030](../decisions/D-030-audit-aufrufer-dimension.md) · [D-038](../decisions/D-038-eval-gate-in-ci.md) · [D-045](../decisions/D-045-user-specifications.md) · [D-048](../decisions/D-048-abgeleitete-kennzahlen-default.md) · [D-053](../decisions/D-053-feedback-als-action.md) · [D-054](../decisions/D-054-aufloesung-statt-loeschung.md)

**Begriffe:** [agent-resource](../glossary/agent-resource.md) · [resource-feedback](../glossary/resource-feedback.md) · [skill](../glossary/skill.md)

**Im Guide:** [W16](../guide/module/w16-verbesserungsschleife.md)
