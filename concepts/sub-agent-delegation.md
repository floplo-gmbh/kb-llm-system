---
id: concept:sub-agent-delegation
type: concept
title: Sub-Agent-Delegation
description: Modell-Heterogenität über Tiers und Sub-Agent-Tools statt über freie
  Modellwahl des LLM.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:model-tier
- predicate: decided_in
  target: decision:D-012-keine-freie-modellwahl
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w8
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Sub-Agent-Delegation

**Problem:** Große Aufgaben brauchen große Modelle — ihre Teilaufgaben oft nicht. Wie kommt Modell-Heterogenität ins System, ohne Kostenkontrolle und Erklärbarkeit zu verlieren?

**Mechanismus:**

1. **[ModelTiers](../glossary/model-tier.md)** machen Modellwahl semantisch (`fast`/`standard`/`reasoning`); System-Tasks defaulten auf `fast`.
2. **Delegation als [Tool](../glossary/tool.md):** Der Orchestrator (großer Tier) hat Sub-Agent-Tools (`triage_email(...)`) in seiner Allowlist; deren Agent-Definitionen pinnen kleine Tiers. Das LLM entscheidet *dass* und *an wen* — nie das rohe Modell ([D-012](../decisions/D-012-keine-freie-modellwahl.md)).
3. Der Sub-Agent läuft als **Kind-Run mit `parentRunId`** — Logging-Baum, Kostenzuordnung und Beobachtbarkeit entstehen strukturell; Events werden gemäß [Routing-Policy](./event-routing-policy.md) in den Eltern-Stream gemultiplext.

**Garantie:** Jede Modellwahl ist aus einer Definition erklärbar; kein [Agent](../glossary/agent.md) kann sein eigenes Budget hochstufen.

**Grenzen:** Ein Delegate pro gewünschtem Profil ist gewollte Reibung; Tier-Eskalation als Retry-Strategie ist V2 (opt-in).
