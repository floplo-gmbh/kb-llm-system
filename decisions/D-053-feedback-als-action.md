---
id: decision:D-053-feedback-als-action
type: decision
title: Rückmeldung ist eine Action auf Resource plus Version
description: Rückmeldung ist eine Action auf Resource plus Version
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:improvement-loop
- predicate: uses
  target: concept:action-parity
- predicate: defines
  target: term:resource-feedback
- predicate: specified_in
  target: blueprint:kap-14
- predicate: taught_in
  target: guide:modul-w16
status: stable
generated: { by: claude/opus-5, at: 2026-08-08 00:00:00+00:00 }
---

# D-053 — Rückmeldung ist eine Action auf Resource plus Version

## Kontext

Fehler an [Skills](../glossary/skill.md), [Modi](../glossary/mode.md) und [Instructions](../glossary/instructions.md) fallen an drei Stellen auf: dem [Agent](../glossary/agent.md), dem Nutzer und einer Auswertung über die Audit-Kette. Ohne Rückkanal bleiben sie folgenlos — Wissen fließt nur hinein.

Zwei naheliegende Bauweisen führen in bekannte Sackgassen. Drei getrennte Meldewege bedeuten drei Berechtigungsmodelle und drei Datenpfade. Und eine Freitexttabelle „was schiefging" ist im Moment der Erfassung bequem und ein halbes Jahr später unauswertbar.

## Alternativen

1. **Freitext-Meldungen ohne Ziel- und Evidenzbindung** — leicht zu bauen, nicht zu clustern, nicht zu verifizieren, nicht zu schließen.
2. **Getrennte Wege je Quelle** — Nutzer-Feedback in der Chat-UI, Agent-Feedback als [Tool](../glossary/tool.md), System-Signale in einem Job. Dreifacher Bau derselben Fähigkeit; genau der Zustand, den [D-028](./D-028-action-paritaet.md) abschafft.
3. **Eine [Action](../glossary/action.md), unterschiedlich exponiert; Ziel ist Resource + Version, Beleg ist der `runId`.**

## Entscheidung

Variante 3.

- **Eine Operation, drei Aufrufer.** Wer melden darf, entscheiden [Exposure Flags](../glossary/exposure-flag.md); der [Caller](../glossary/caller.md) unterscheidet die Quellen im Audit ([D-030](./D-030-audit-aufrufer-dimension.md)) ohne Zusatzerfassung.
- **Ziel ist [Agent-Resource](../glossary/agent-resource.md) + Scope + Version** — nie ein Name. Eine Meldung ohne Versionsbindung altert nicht mit ihrem Gegenstand; sie sieht gültig aus, nachdem das Problem behoben wurde, und erzeugt die Rauschmenge, an der solche Schleifen sterben.
- **Nicht auf Skills begrenzt.** Modi und Instructions haben Körper, verursachen dieselbe Fehlerart und teilen dieselbe Kaskade. Ein gemeinsames Ziel-Modell kostet nichts.
- **`runId` ist Pflicht, Freitext ist Zusatz.** Was eine Meldung behauptet, muss aus [Run](../glossary/run.md), [Steps](../glossary/step.md) und [Payloads](../glossary/payload.md) nachprüfbar sein — kein zweiter Datenpfad, dieselbe Invariante wie beim [Run-Inspector](../glossary/run-inspector.md).
- **Festes Kategorien-Vokabular statt Freitext-Klassifikation.** Welche Kategorien, ist Host-Sache; *dass* es ein geschlossenes Vokabular ist, nicht — Clustering über Kategorien ist eine Abfrage, über Freitext eine Modellaufgabe.
- **Selbsteinschätzung im laufenden Turn ist kein Meldeweg.** Der Agent meldet bewusstes Scheitern an einer Wissenslücke; Frustrationssignale werden aus dem Verlauf **abgeleitet** ([D-048](./D-048-abgeleitete-kennzahlen-default.md)), nicht erfragt.
- **Feedback bleibt Daten.** Zwischen Meldung und wirksamem Resource-Körper steht ein Freigabeschritt. Andernfalls entstünde ein Weg von jedem Nutzer in den [System-Prompt](../glossary/system-prompt.md) aller anderen im selben Scope — dieselbe Grenze wie in [D-045](./D-045-user-specifications.md).

## Konsequenzen

- Positiv: Meldungen sind clusterbar, verifizierbar und verfallen von selbst. Die Fehlerrate ergibt sich gegen die protokollierten Ladungen ohne Zusatzerfassung.
- Positiv: Der Agent bekommt einen Weg, eine Wissenslücke zu benennen, statt sie zu überspielen.
- Negativ: Melden ist aufwendiger als ein Freitextfeld — ohne aufgelösten Resource-Verweis und `runId` geht es nicht. Das ist der Preis dafür, dass die Meldung später etwas wert ist.
- Nicht Teil: Aufbewahrung, Sichtbarkeit für den Nutzer, Triage-Rhythmus, Kategorien-Vokabular und Berechtigungen — Host-Entscheidungen, Kap. 16 (#38–#43).
