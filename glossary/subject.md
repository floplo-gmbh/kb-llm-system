---
id: term:subject
type: term
title: Subject
term_de: Fachbezug
description: 'Polymorphe Verknüpfung an einem Run: *womit* hängt er fachlich zusammen
  (subjectType + subjectId, z.'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-02
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Subject

**Polymorphe Verknüpfung** an einem [Run](./run.md): *womit* hängt er fachlich zusammen (`subjectType` + `subjectId`, z. B. `invoice:4711`). Optional — aber der Schlüssel, um vom Fachobjekt zu seinen LLM-Vorgängen zu navigieren.
