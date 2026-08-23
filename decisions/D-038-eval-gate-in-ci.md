---
id: decision:D-038-eval-gate-in-ci
type: decision
title: Eval-Gate in CI — Evals sind kein Nicht-Ziel mehr
description: Eval-Gate in CI — Evals sind kein Nicht-Ziel mehr
maturity: final
tags: [entscheidung]
relations:
- predicate: specified_in
  target: blueprint:kap-01
- predicate: taught_in
  target: guide:modul-w10
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-038 — Eval-Gate in CI — Evals sind kein Nicht-Ziel mehr

## Kontext

Kap. 1 führte ein Evals-/Testing-Framework als Nicht-Ziel. Mit Skills, dynamischer Auflösung und einem wachsenden Tool-Katalog hängt die Systemqualität aber an Dingen, die kein Unit-Test erfasst: Lädt das Modell den richtigen [Skill](../glossary/skill.md)? Wählt es das richtige [Tool](../glossary/tool.md)? Bleibt die Freigabe-Schwelle wirksam?

## Alternativen

1. **Nicht-Ziel beibehalten** — Prompt-, Skill- und Tool-Änderungen werden dauerhaft ungeprüft ausgeliefert.
2. **Vollständiges Eval-Framework spezifizieren** — sprengt den Rahmen des Plans und dupliziert existierende Werkzeuge.
3. **Anforderung statt Framework:** Der Plan verlangt ein **Eval-Gate in CI** — eine Menge fixierter Szenarien mit deterministisch prüfbaren Erwartungen (Tool-Auswahl, Skill-Ladung, Approval-Auslösung, Schema-Konformität), die bei Änderungen an [Instructions](../glossary/instructions.md), Skills oder Tool-Katalog läuft — und bei [Endpoint](../glossary/endpoint.md)- oder Quantisierungswechsel, denn das ist die Änderung, die man nicht im Diff sieht, weil sie außerhalb des Repositories passiert. Die Werkzeugwahl bleibt frei.

## Entscheidung

Variante 3. Damit wird die Philosophie der Konformitätsprüfungen des Guides auf den laufenden Betrieb angewandt: deterministische Checks statt Prosa-Vertrauen.

## Konsequenzen

- Positiv: Skill-Beschreibungen und Tool-Schnitt bekommen ein Sicherheitsnetz; Regressionen zeigen sich vor dem Deployment.
- Negativ: Evals kosten Modellaufrufe und damit Geld — deshalb szenariobasiert und an Änderungen gekoppelt, nicht bei jedem Commit.
- Konsequenz für Kap. 1: „Evals/Testing" wandert von den Nicht-Zielen in die Anforderungen; spezifiziert wird das Gate, nicht das Werkzeug.
