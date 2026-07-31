---
id: decision:D-039-mcp-server-und-a2a
type: decision
title: Das System ist MCP-Server und A2A-Peer, nicht nur Client
description: Das System ist MCP-Server und A2A-Peer, nicht nur Client
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:outbound-interop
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

# D-039 — Das System ist MCP-Server und A2A-Peer, nicht nur Client

## Kontext

Kap. 6 kennt MCP ausschließlich eingehend: Wir konsumieren fremde [Tools](../glossary/tool.md). Niemand kann uns aufrufen — jede Automatisierung endet an der Systemgrenze.

## Alternativen

1. **Geschlossen bleiben** — der Editor-Agent des Entwicklers, der Desktop-Client des Nutzers und Partnersysteme bleiben ausgesperrt.
2. **Separate öffentliche API bauen** — eine dritte Implementierung derselben Fähigkeiten.
3. **Zwei zusätzliche Projektionen der [Actions](../glossary/action.md):** ein MCP-Server-Endpunkt für freigegebene Operationen und ein A2A-Eingang, über den fremde Agenten unsere Runtime beauftragen.

## Entscheidung

Variante 3 — möglich **nur** auf Basis der Action-Parität ([D-028](./D-028-action-paritaet.md)); ohne sie wäre es Variante 2.

## Konsequenzen

- Positiv: Das System wird Teil fremder Agenten-Workflows statt eine Insel; keine zweite Implementierung.
- Negativ: Nach außen exponierte Operationen sind ein dauerhafter Vertrag (Umbenennungen brechen Integrationen) und vergrößern die Angriffsfläche — deshalb öffentliche Exposition ausschließlich als Opt-in-Flag.
- A2A-Aufträge sind untrusted Input und laufen durch den Daten-Envelope ([D-016](./D-016-returns-untrusted-content.md)).
