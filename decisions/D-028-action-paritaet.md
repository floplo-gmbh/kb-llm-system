---
id: decision:D-028-action-paritaet
type: decision
title: Action-Parität — der Agent kann, was der Mensch kann
description: Action-Parität — der Agent kann, was der Mensch kann
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:action-parity
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w9
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-028 — Action-Parität — der Agent kann, was der Mensch kann

## Kontext

Bisher galt: Tools sind native Funktionen, die sich per Attribut selbst deklarieren; die Host-Anwendung war ausdrücklich Nicht-Ziel. In der Praxis führt das dazu, dass Agent-Fähigkeiten und Anwendungsfähigkeiten getrennt gebaut werden und auseinanderdriften.

## Alternativen

1. **Getrennte Tool-Schicht beibehalten** — jede Fähigkeit zweimal bauen, zweimal berechtigen, zweimal testen; der [Agent](../glossary/agent.md) hinkt der UI dauerhaft hinterher.
2. **Tools automatisch aus vorhandenen HTTP-Routen generieren** — verlockend, aber Routen sind transport-, nicht fähigkeitsorientiert (Pfadparameter, Statuscodes, Formulare); die abgeleiteten Schemas wären für ein LLM unbrauchbar.
3. **Operation als Quelle, [Tool](../glossary/tool.md) als Projektion:** eine Definition mit Schema, Verhaltens- und [Exposure Flags](../glossary/exposure-flag.md) und einem `run()`-Körper; UI, Agent, HTTP, MCP und CLI sind Konsumenten.

## Entscheidung

Variante 3. Das System deklariert damit eine **Anwendungs-Operationsschicht** als Teil des Plans — der Blueprint bleibt system-agnostisch, gibt die Existenz und den Vertrag dieser Schicht aber vor.

## Konsequenzen

- Positiv: Jede neue Fähigkeit ist automatisch beidseitig verfügbar; Validierung und Autorisierung liegen an einer Stelle; MCP-Server und A2A ([D-039](./D-039-mcp-server-und-a2a.md)) kosten keine zweite Implementierung.
- Negativ: Ein weiteres Kernkonzept im Blueprint; Bestandssysteme müssen ihre Operationen erst konsolidieren.
- Zwingende Folgeentscheidungen: Exposure Flags ([D-029](./D-029-expositions-flags.md)) und Caller-Attribution im Audit ([D-030](./D-030-audit-aufrufer-dimension.md)). Ohne beide ist Parität unsicher bzw. nicht nachvollziehbar.
