---
id: decision:D-049-cache-klassen-im-call
type: decision
title: Cache-Klassen im Call statt Token-Summen
description: Cache-Klassen im Call statt Token-Summen
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: uses
  target: concept:provider-spi
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-03
status: stable
generated: { by: claude/opus-5, at: 2026-08-07 00:00:00+00:00 }
---

# D-049 — Cache-Klassen im Call statt Token-Summen

## Kontext

`LlmCall` führt `inputTokens`, `outputTokens` und `cost`. Das war richtig, solange Eingabetokens einen Preis hatten. Mit Prompt Caching zerfällt die Eingabeseite in **drei Preisklassen** — ungecacht, Cache-Read, Cache-Write — und der Write noch einmal nach TTL-Klasse. Die Spannweite ist erheblich: ein Read kostet bei mehreren Anbietern ein Zehntel der Basis, ein Write ein Vierfünftel mehr.

Damit hat das bestehende Modell zwei Defekte. Es rechnet Kosten **systematisch falsch**, und zwar in beide Richtungen. Und es macht die Cache-Wirkung unsichtbar — ausgerechnet die Prüfung, die [D-044](./D-044-cache-grenze.md) fordert, lässt sich mit einer Summe nicht durchführen.

## Alternativen

1. **Summen belassen** — der Fehler ist unsichtbar und wächst mit dem Verkehr. Genau die Eigenschaft, wegen der D-044 eine Norm und keine Empfehlung ist.
2. **Anbieter-Rohfelder durchreichen** — `cache_read_input_tokens`, `cached_tokens`, `prompt_cache_hit_tokens` nebeneinander im Schema. Bindet das Datenmodell an Anbieter und macht jede Auswertung anbieterspezifisch.
3. **Normalisierte Cache-Klassen im [Call](../glossary/call.md); der [Adapter](../glossary/adapter.md) übersetzt.**

## Entscheidung

Variante 3 — dieselbe Arbeitsteilung wie bei der [Provider-SPI](../concepts/provider-spi.md): der [Provider](../glossary/provider.md)-Adapter kennt die Anbieterfelder, das Datenmodell kennt sie nicht.

**`LlmCall` erhält:**

| Feld | Bedeutung |
|---|---|
| `uncachedInputTokens` | zum vollen Eingabepreis abgerechnet |
| `cacheReadTokens` | zum Read-Preis abgerechnet |
| `cacheWriteTokens` | zum Write-Preis abgerechnet |
| `cacheWriteByTtl` | Aufschlüsselung nach TTL-Klasse (`5m`, `1h`, `30m`, …) |
| `cacheMode` | `none` \| `implicit` \| `explicit` — was der Adapter tatsächlich gesendet hat |

**`LlmPricing` erhält** Read- und Write-Preise, letztere je TTL-Klasse. Der Preis-Snapshot pro [Run](../glossary/run.md) bleibt wie gehabt.

**Zwei Invarianten:**

1. `inputTokens = uncachedInputTokens + cacheReadTokens + cacheWriteTokens`. Deterministisch prüfbar; ein Normalisierungsfehler im Adapter fällt sofort auf.
2. **Unbekannt ist `null`, nicht `0`.** Anbieter, die keine Write-Tokens melden, dürfen nicht als „null Writes" verbucht werden — sonst rechnet die Kostenlogik still falsch und niemand sieht es je.

## Konsequenzen

- Positiv: Kosten werden richtig. Hit Rate, Write Waste und effektiver Eingabepreis werden überhaupt erst berechenbar, und damit die von D-044 geforderte Prüfung durchführbar.
- Negativ: fünf Felder statt einem, plus Normalisierungslogik je Adapter. Die Alternative ist eine Kostenrechnung, die man nicht benutzen kann.
- Nicht Teil dieser Entscheidung: die Anbieter-Mechanik selbst — Breakpoints, Mindestlängen, Invalidierungsregeln stehen in [Prompt Caching](../reference/prompt-caching.md) und veralten dort kontrolliert.
