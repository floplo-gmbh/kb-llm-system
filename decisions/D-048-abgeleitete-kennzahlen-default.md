---
id: decision:D-048-abgeleitete-kennzahlen-default
type: decision
title: Abgeleitete Kennzahlen als Default, Rohpayload als eigene Operation
description: Abgeleitete Kennzahlen als Default, Rohpayload als eigene Operation
maturity: final
tags: [entscheidung]
relations:
- predicate: constrains
  target: concept:audit-as-tooling
- predicate: uses
  target: concept:untrusted-content-envelope
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:modul-w15
status: stable
generated: { by: claude/opus-5, at: 2026-08-07 00:00:00+00:00 }
---

# D-048 — Abgeleitete Kennzahlen als Default

## Kontext

Sobald die Audit-Kette agent-erreichbar ist ([D-047](./D-047-audit-leseschnittstelle-agent.md)), liegt der naive Weg nahe: der Entwickler-KI die [Payloads](../glossary/payload.md) geben und sie lesen lassen. Drei Gründe sprechen dagegen.

**Größe.** Zwanzig [Runs](../glossary/run.md) mit je einigen Tausend Tokens Prompt sprengen jedes Kontextfenster. Was durchpasst, ist eine Stichprobe — und eine Stichprobe beantwortet Kostenfragen nicht.

**Genauigkeit.** „Wo weicht das Präfix zwischen Turn 7 und Turn 8 ab" ist ein Byte-Diff. Ein Modell beantwortet ihn teuer und gelegentlich falsch, weil es zusammenfasst statt vergleicht.

**Kontamination.** Payloads enthalten fremden Nutzertext. Wandert er ungefiltert in den Kontext der Entwickler-KI, ist das eine Prompt-Injection-Fläche — und die Runtime-Regeln [D-016](./D-016-returns-untrusted-content.md) und [D-018](./D-018-injektion-beim-lesen.md) greifen dort nicht, weil die Entwickler-KI außerhalb des Systems läuft.

## Alternativen

1. **Rohpayloads als Standardantwort** — bequem, teuer, ungenau, und die Angriffsfläche ist maximal.
2. **Nur Kennzahlen, kein Rohzugriff** — nimmt der Entwickler-KI genau die Fähigkeit, für die man sie holt: den konkreten Fehler im konkreten Prompt zu finden.
3. **Abgeleitete Kennzahlen als Default, Rohzugriff als separate, höher berechtigte Operation.**

## Entscheidung

Variante 3.

**Deterministisch berechnet und klein zurückgeliefert werden mindestens:**

| Kennzahl | Inhalt |
|---|---|
| Präfix-Diff | erste abweichende Position zwischen zwei Prompts, bezogen auf die Cache-Grenze ([D-044](./D-044-cache-grenze.md)) |
| Cache-Kennzahlen | Read-, Write- und ungecachte Tokens, Hit Rate, Write Waste ([D-049](./D-049-cache-klassen-im-call.md)) |
| Token und Kosten | je [Step](../glossary/step.md) und je [Call](../glossary/call.md), inklusive Retries |
| Struktur-Fingerprint | Sektionsfolge, Instructions-Version, aktiver [Modus](../glossary/mode.md), Hash des Werkzeugkatalogs |
| Verlaufsform | Schrittzahl, [Tool](../glossary/tool.md)-Sequenz, Abbruchgründe |
| Endpoint-Hop-Rate | Anteil aufeinanderfolgender Calls eines [Threads](../glossary/thread.md), die ein anderer [Endpoint](../glossary/endpoint.md) bedient hat ([D-062](./D-062-served-endpoint-am-call.md)) |

**Rohpayload-Zugriff ist Stufe 3** im Sinne von [D-041](./D-041-inspector-sichtbarkeitsstufen.md): eigene Berechtigung, eigener Audit-Satz, unabhängig vom Kanal.

**Ausgelieferte Payload-Inhalte werden als untrusted gekennzeichnet** — derselbe [Envelope](../concepts/untrusted-content-envelope.md), den die Runtime für Tool-Ergebnisse benutzt. Der Reader kann zusätzlich redigiert ausliefern (pseudonymisierte Nutzerinhalte, entfernte Geheimfelder); ob redigiert der Default ist, entscheidet der Host anhand seines Datenbestands.

## Konsequenzen

- Positiv: Die häufigsten Fragen werden exakt, billig und ohne Modellaufruf beantwortet. Die Angriffsfläche schrumpft auf die Fälle, in denen jemand bewusst Rohdaten anfordert.
- Negativ: Jede neue Kennzahl ist Arbeit in der Pipeline statt einer Prompt-Zeile. Das ist beabsichtigt — es ist derselbe Handel wie in [D-046](./D-046-agent-entscheidet-verarbeitung.md): der [Agent](../glossary/agent.md) entscheidet das Was, die Pipeline liefert das Wie.
- Nebeneffekt: Die Kennzahlen sind zugleich CI-tauglich. Was eine Entwickler-KI abfragt, kann ein Test als Schwellwert prüfen.
