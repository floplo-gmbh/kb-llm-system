---
id: concept:parameter-modell
type: concept
title: Das dreistufige Parametermodell
description: Dreistufiges Modell aus normalisiertem Kern, Capability-Flags und Provider-Passthrough.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:model-ref
- predicate: decided_in
  target: decision:D-003-thinking-normalisiert
- predicate: decided_in
  target: decision:D-064-routing-policy-pro-einsatzzweck
- predicate: specified_in
  target: blueprint:kap-04
- predicate: taught_in
  target: guide:schritt-01
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Das dreistufige Parametermodell

**Problem:** Modellparameter sind teils universell (temperature), teils provider-spezifisch (Thinking-Budgets vs. reasoning_effort), teils modellabhängig verfügbar. Alles zu normalisieren scheitert; nichts zu normalisieren macht Definitionen providergebunden.

**Mechanismus — normalisiere die 80 %, reiche den Rest durch:**

1. **Normalisierter Kern:** `temperature`, `topP`, `maxTokens`, `stop`, `seed`, `thinking` — überall gleich benannt, pro [Provider](../glossary/provider.md) gemappt (Thinking: [D-003](../decisions/D-003-thinking-normalisiert.md)). Ab v2.8 gehört der minimale Routing-Vertrag hierher (`routingMode`, Pin-Liste, erlaubte [Quantization](../glossary/quantization.md)) — auf Stufe 1 **weil kostenrelevant und auditierbar**, nicht weil häufig ([D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)).
2. **Capability-Flags im Modellkatalog:** `tools`, `json_schema`, `thinking`, `vision`, `audio`, `contextLength` — entscheiden, was ein Modell überhaupt kann; L1 prüft und wirft `PermanentError` bei fehlender Capability. Bei Aggregatoren hängen die Flags am [Endpoint](../glossary/endpoint.md) und werden über die Auflösungsregel Endpoint-Override → Modell-Wert → Provider-Default bestimmt.
3. **`providerOptions`-Passthrough:** unangetastet durchgereicht, vollständig geloggt — das Ventil für alles Exotische.

**Garantie:** [Agent-Definitionen](../glossary/agent-definition.md) bleiben modellwechselfest; kein neues Provider-Feature bricht das Modell (es fließt durch Stufe 3, bis es häufig genug für Stufe 1 ist).

**Grenzen:** Stufe-1-Mappings sind teils verlustbehaftet (dokumentiert und geloggt); die Pflege des Capability-Katalogs ist Betriebsaufgabe (Checkliste #19 und #48).
