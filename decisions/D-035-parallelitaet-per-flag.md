---
id: decision:D-035-parallelitaet-per-flag
type: decision
title: Parallele Tool-Calls per Flag statt pauschaler Vertagung
description: Parallele Tool-Calls per Flag statt pauschaler Vertagung
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:step-state-machine
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-07
- predicate: superseded_by
  target: decision:D-056-parallelitaet-als-default
status: deprecated
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# D-035 — Parallele Tool-Calls per Flag statt pauschaler Vertagung

> **Abgelöst durch [D-056](./D-056-parallelitaet-als-default.md)** (`status: deprecated`). Das Flag `parallelSafe` existiert nicht mehr; Default ist parallel, serialisiert wird über den deklarierten Geltungsbereich eines Aufrufs. Warum die Abwägung hier nicht mehr trägt: Sie unterstellt, es gäbe innerhalb einer Runde Abhängigkeiten zu schützen — das Modell setzt aber alle `tool_calls` ab, bevor es ein Ergebnis gesehen hat, sodass nur Schreibkonflikte übrig bleiben, und die hängen am Argument, nicht am Tool. Dieser Knoten bleibt als Historie stehen und wird nicht mehr gepflegt.

## Kontext

Der Blueprint vertagte parallele Tool-Calls pauschal auf V2 — Begründung: mehrere gleichzeitig unsichere Tool-Zustände in der Crash-Recovery. Das Argument gilt aber nur für *mutierende, nicht-idempotente* Tools.

## Alternativen

1. **Pauschal V2** — verschenkt Latenzgewinne bei Lese-Tools, wo das Risiko nachweislich null ist.
2. **Pauschal parallel** — genau das Recovery-Problem, das wir vermeiden wollten.
3. **Default sequenziell, Opt-in pro [Tool](../glossary/tool.md):** Mutierende Operationen serialisieren; ein Flag (`parallelSafe`) erlaubt Nebenläufigkeit nur dort, wo die Operation nachweislich reihenfolgeunabhängig ist. Lesende Operationen sind der Regelfall dafür.

## Entscheidung

Variante 3. Damit wird aus einer Vertagung ein Vertrag: Die Deklaration liegt beim Tool-Autor, die Durchsetzung bei der Runtime.

## Konsequenzen

- Positiv: spürbar schnellere Recherche-Runden (n Lese-Tools gleichzeitig) ohne Risiko bei Seiteneffekten; die Crash-Recovery bleibt so konservativ wie zuvor.
- Negativ: ein weiteres Deklarations-Flag — die Ehrlichkeit der Deklaration ist wieder die Voraussetzung, wie bei `idempotent`.

**Nachfolge:** Die Frage „welche [Calls](../glossary/call.md) dürfen nebenläufig laufen" beantwortet jetzt [D-056](./D-056-parallelitaet-als-default.md) über den Geltungsbereich statt über ein Flag; „wie viele gleichzeitig" regelt unverändert die Concurrency-Kappe [D-055](./D-055-concurrency-kappe-pro-modell.md).
