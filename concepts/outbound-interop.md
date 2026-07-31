---
id: concept:outbound-interop
type: concept
title: Outbound-Interop — MCP-Server sein und A2A
description: 'MCP-Server sein und A2A-Peer werden: zwei weitere Projektionen derselben
  Operationsmenge.'
maturity: final
tags: [mechanismus]
relations:
- predicate: uses
  target: concept:action-parity
- predicate: uses
  target: concept:untrusted-content-envelope
- predicate: decided_in
  target: decision:D-039-mcp-server-und-a2a
- predicate: specified_in
  target: blueprint:kap-13
- predicate: taught_in
  target: guide:modul-w12
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# Outbound-Interop — MCP-Server sein und A2A

**Problem:** Unser System *konsumiert* fremde [Tools](../glossary/tool.md) (MCP-Gateway, W5) — aber niemand kann *uns* aufrufen. Damit endet jede Automatisierung an der Systemgrenze: Der Coding-Agent im Editor, der Desktop-Client des Nutzers und der [Agent](../glossary/agent.md) eines Partnersystems bleiben ausgesperrt.

**Mechanismus — dieselbe Operationsmenge, zwei zusätzliche Oberflächen:**

1. **MCP-Server:** Ein Endpunkt exponiert die per [Exposure Flag](../glossary/exposure-flag.md) freigegebenen [Actions](../glossary/action.md) als MCP-Tools. Externe Hosts (Editor-Agents, Desktop-Clients) rufen sie mit den Rechten des authentifizierten Nutzers auf. Katalog-Stufen wie in [Tool-Katalog-Skalierung](./tool-catalog-scaling.md): kompakt per Default, vollständig nur auf explizite Anforderung.
2. **A2A (Agent-zu-Agent):** Ein fremder Agent beauftragt *unseren* Agenten mit einer Aufgabe in natürlicher Sprache — er trifft also nicht die Tool-Ebene, sondern die Runtime. Technisch ist das ein weiterer [Trigger](../glossary/trigger.md) neben HTTP und Cron; der [Run](../glossary/run.md) läuft normal, mit Audit, Limits und Approval.

**Der entscheidende Punkt: Es ist keine zweite Implementierung.** Ohne [Action-Parität](./action-parity.md) müsste man dafür eine parallele API bauen; mit ihr sind beide Oberflächen Projektionen derselben Definition. Deshalb steht dieses Muster hinter der Parität, nicht neben ihr.

**Sicherheit:** Die Exposure Flags entscheiden, was nach außen sichtbar wird; öffentliche Web-Routen implizieren **nie** öffentliche Tool-Exposition; eingehende A2A-Aufträge sind untrusted Input und laufen durch denselben [Daten-Envelope](./untrusted-content-envelope.md) wie fremde Inhalte.

**Grenzen:** Nach außen exponierte Operationen sind ein dauerhafter Vertrag — Umbenennungen brechen fremde Integrationen. Das ist API-Design, mit allem, was dazugehört.
