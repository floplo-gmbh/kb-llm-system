---
id: term:user-specifications
type: term
title: User Specifications
term_de: Nutzervorgaben
description: Die vom Nutzer selbst gesetzten Form-Vorgaben als eigene Prompt-Sektion
  — Anrede, Ton, Sprache, Länge; niemals Identität oder Guardrails.
maturity: final
tags: [begriff]
relations:
- predicate: decided_in
  target: decision:D-045-user-specifications
- predicate: uses
  target: concept:agent-resource-scoping
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w11
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# User Specifications

Die **vom Nutzer selbst gesetzten Vorgaben zur Form** der Antworten, als eigene Sektion des [System-Prompts](./system-prompt.md): Anrede (gesiezt/geduzt), Tonfall, Sprache, Antwortlänge, Formatvorlieben.

**Eng begrenzter Gegenstandsbereich — normativ:** Nur Form. Nicht Identität, nicht Guardrails, nicht Berechtigungen, nicht Werkzeugumfang, nicht Prozesswissen. Sie **ergänzen** die [Instructions](./instructions.md) und überschreiben sie nie ([D-045](../decisions/D-045-user-specifications.md)).

**Geschrieben wird über ein [Tool](tool.md), nicht durch Durchreichen von Freitext.** Dasselbe asymmetrische Muster wie beim [Working Memory](./working-memory.md): Lesen wird injiziert, Schreiben läuft über einen validierenden, auditierten Tool-Step ([D-018](../decisions/D-018-injektion-beim-lesen.md)). Wer Nutzertext ungeprüft in den System-Prompt hängt, hat eine Prompt-Injection-Fläche gebaut, die er selbst befüllt.

**Cache-freundlich:** Sie ändern sich fast nie und stehen deshalb **vor** der Cache-Grenze ([D-044](../decisions/D-044-cache-grenze.md)).
