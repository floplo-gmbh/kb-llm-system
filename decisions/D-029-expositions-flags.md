---
id: decision:D-029-expositions-flags
type: decision
title: Exposure Flags — Sichtbarkeit per Flag statt getrennter Implementierung
description: Exposure Flags — Sichtbarkeit per Flag statt getrennter Implementierung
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

# D-029 — Exposure Flags — Sichtbarkeit per Flag statt getrennter Implementierung

## Kontext

Mit [Action-Parität](./D-028-action-paritaet.md) wäre jede Anwendungsoperation automatisch ein Agent-Tool. Das ist weder sicher (Kontowechsel, Rechteänderung) noch sinnvoll (UI-Kleinkram wie Sidebar-Breite belegt einen Tool-Slot).

## Alternativen

1. **Zwei getrennte Mengen pflegen** (Agent-Tools vs. App-Operationen) — genau die Doppelpflege, die Parität abschaffen sollte.
2. **Nur Allowlists pro [Agent-Definition](../glossary/agent-definition.md)** — beantwortet „darf dieser [Agent](../glossary/agent.md)", nicht „darf diese Oberfläche"; UI-interne Operationen blieben grundsätzlich modell-sichtbar.
3. **[Exposure Flags](../glossary/exposure-flag.md) am Deskriptor**, unabhängig von den Verhaltens-Flags: Modellsicht, HTTP-Verfügbarkeit, öffentliche Exposition, Sandbox-Aufrufbarkeit — jeweils mit permissivem Default, restriktiv nur, wo nötig.

## Entscheidung

Variante 3, kombinierbar mit Allowlists: Die Flags bestimmen die **grundsätzliche** Channel-Sichtbarkeit, die Allowlist die **agentenspezifische** Auswahl daraus; ab v2.2 verengt der aktive [Modus](../glossary/mode.md) optional ein drittes Mal (Formel in Kap. 6). Keine dieser drei Ebenen ist eine Sicherheitsgrenze — die Autorisierung sitzt in der Operation.

## Konsequenzen

- Positiv: eine Operationsmenge, feingranulare Sichtbarkeit; Tool-Slots bleiben knapp und wertvoll ([Tool-Katalog-Skalierung](../concepts/tool-catalog-scaling.md)).
- Negativ: Flags sind Sicherheitsoberfläche — falsche Defaults sind gefährlich, deshalb: öffentlich ist immer Opt-in, und öffentliche Web-Routen implizieren nie öffentliche Tool-Exposition.
