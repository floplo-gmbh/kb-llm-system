---
id: decision:D-041-inspector-sichtbarkeitsstufen
type: decision
title: Run-Inspector mit drei Sichtbarkeitsstufen — Rollenzuordnung beim Host
description: Run-Inspector mit drei Sichtbarkeitsstufen — Rollenzuordnung beim Host
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-chain
- predicate: defines
  target: term:run-inspector
- predicate: specified_in
  target: blueprint:kap-12
- predicate: taught_in
  target: guide:modul-w14
status: stable
generated: { by: claude/opus-5, at: 2026-07-25 00:00:00+00:00 }
---

# D-041 — Run-Inspector: drei Sichtbarkeitsstufen

## Kontext

Ein System, dessen erstes Prinzip Auditierbarkeit ist, sollte Nachvollziehbarkeit **dort** zeigen, wo sie erlebt wird: an der Antwort selbst. Der CLI-Reader (Kap. 5) und die Admin-UI (W1) sind Betreiber-Oberflächen; sie beantworten die Frage „warum hat der Bot *das* geantwortet?" nicht im Moment des Zweifels.

Zugleich gilt die AuthZ-Invariante aus Kap. 5: **Payload-Einsicht ist eine eigene, auditierte Berechtigung** — [Payloads](../glossary/payload.md) enthalten per Definition alles, inklusive personenbezogener Daten und des vollständigen System-Prompts. Ein Inspector, der jedem alles zeigt, hebelt diese Invariante aus; ein Inspector, den niemand sieht, verschenkt den größten Transparenzgewinn des Systems.

## Alternativen

1. **Kein Inspector, nur Admin-UI** — Transparenz bleibt Betreibern vorbehalten; der Nutzer erlebt eine Blackbox.
2. **Voller Inspector für alle** — bequem, aber gibt [System-Prompt](../glossary/system-prompt.md) und rohe Payloads (fremde Daten, interne Anweisungen) preis und umgeht die Berechtigungsinvariante.
3. **Ein Inspector mit gestuftem Umfang**, dessen Stufen der Blueprint festlegt und dessen Rollenzuordnung der Host entscheidet.

## Entscheidung

Variante 3. Verbindlich sind **die Stufen und ihre Trennung**, nicht ihre Zuordnung:

| Stufe | Umfang | typische Zuordnung |
|---|---|---|
| **1 — Zusammenfassung** | eigener [Run](../glossary/run.md): Modell (Tier + aufgelöster [ModelRef](../glossary/model-ref.md)), Tokens, Kosten, Dauer, Statusverlauf, Schritt-Timeline, Tool-Aufrufe mit Name und Status, geladene [Skills](../glossary/skill.md), Instructions-Version | Endnutzer am eigenen Run |
| **2 — Vorgangsdetails** | zusätzlich Tool-Argumente und -Ergebnisse, Kompaktierungs-Artefakte, Suspend-/Resume-Vorgänge, Retry-Versuche pro [Call](../glossary/call.md) | Power-User, Support, Projektrollen |
| **3 — Rohdaten** | zusätzlich System-Prompt, vollständige Request-/Response-Payloads, `providerOptions` | Betreiber/Administration |

**Zwei harte Regeln, unabhängig von der Zuordnung:**

1. **Stufe 3 ist immer eine eigene Berechtigung** — nie an eine allgemeine „darf Chat nutzen"-Rolle gekoppelt.
2. **Jeder Stufe-3-Zugriff wird selbst auditiert** (wer, wann, welcher Run) — die Payload-Einsicht ist ein Vorgang, kein Nebeneffekt.

Ergänzend: Der Inspector ist eine **Lese-Sicht auf die bestehende Audit-Kette**, kein zweiter Datenpfad. Zeigt er etwas, das nicht aus Run, [Steps](../glossary/step.md), Calls und Artefakten rekonstruierbar ist, ist das ein Fehler im Audit, nicht im Inspector.

## Konsequenzen

- Positiv: Nachvollziehbarkeit wird am Ort der Antwort erlebbar; die AuthZ-Invariante bleibt intakt; die Zuordnung bleibt eine bewusste Host-Entscheidung (Checkliste #27) statt einer stillen Vorgabe.
- Negativ: Drei Umfänge bedeuten drei Serialisierungen und drei Berechtigungspfade — der Aufwand ist real, aber sie sind additiv aufeinander aufgebaut.
- Nebeneffekt: Stufe 1 ist ein starkes Produktmerkmal — sie macht Kosten und Werkzeugeinsatz sichtbar und ersetzt oft die Frage an den Support.
- Grenze: Der Inspector zeigt **fremde Runs nie** ohne die entsprechende Scope-Berechtigung; die Run-Sichtbarkeit folgt weiterhin den Scopes aus Kap. 5.
