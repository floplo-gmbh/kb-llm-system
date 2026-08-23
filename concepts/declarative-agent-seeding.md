---
id: concept:declarative-agent-seeding
type: concept
title: Deklarative Agents & Seeding
description: 'Agents als Markdown-Datei mit idempotentem Seeding: Datei ist Quelle,
  DB ist Laufzeitwahrheit.'
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:agent-definition
- predicate: decided_in
  target: decision:D-011-datei-db-seeding
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:modul-w6
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Deklarative Agents & Seeding

**Problem:** [Agents](../glossary/agent.md) als Markdown-Datei (Frontmatter-Konfiguration + Prosa-Instructions) sind reviewbar, diffbar, portabel — aber die Laufzeit braucht versionierte, referenzierbare Definitionen. Zwei Wahrheiten drohen.

**Mechanismus:**

1. **Format:** Frontmatter (`key`, `name`, `model` *oder* `tier`, `tools`, `ui`, `limits`, `thinking`, `memory`, `contextProcessors`, optional `trigger`, optional `maxDelegationDepth` — Default `1` — und `maxChildConcurrency`, → [D-058](../decisions/D-058-delegationstiefe.md), optional `routingPolicy`, → [D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)) + Prosa = [Instructions](../glossary/instructions.md).
2. **Seeding:** Ein idempotenter Sync-Befehl lädt Dateien in die Agent-Definition-Registry; ein geänderter Content-Hash erzeugt eine neue Instructions-Version (alte → RETIRED). **Datei ist Quelle, DB ist Laufzeitwahrheit** ([D-011](../decisions/D-011-datei-db-seeding.md)).
3. **Eine Registry, eine Runtime:** Der deklarative [Modus](../glossary/mode.md) ist eine Ladeschicht — programmatische und deklarative Agents sind zur Laufzeit ununterscheidbar.

**Garantie:** Git-Diffs und Reviews für Prompts; das Audit referenziert immer eine stabile DB-Version.

**Grenzen:** Das Frontmatter-Schema braucht CI-Validierung (Checkliste #14) — ein Tippfehler im YAML darf nicht erst zur Laufzeit auffallen.
