---
id: decision:D-045-user-specifications
type: decision
title: User Specifications als eigene Sektion — Instructions sind nicht überschreibbar
description: User Specifications als eigene Sektion — Instructions sind nicht überschreibbar
maturity: final
tags: [entscheidung]
relations:
- predicate: defines
  target: term:user-specifications
- predicate: constrains
  target: concept:agent-resource-scoping
- predicate: specified_in
  target: blueprint:kap-10
- predicate: taught_in
  target: guide:modul-w11
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# D-045 — User Specifications als eigene Sektion — Instructions sind nicht überschreibbar

## Kontext

Nutzer wollen die Form der Antworten beeinflussen: gesiezt oder geduzt, knapper oder ausführlicher, andere Sprache. Das ist eine gute Produktfunktion und braucht einen Platz im Prompt.

Dabei fällt eine Lücke im Bestand auf: Die [Scope-Kaskade](../concepts/agent-resource-scoping.md) löst pro Pfad zum **spezifischsten** Scope auf (`global → organization → personal`), und `instructions/<slug>.md` ist ein zulässiger Pfad. Wörtlich gelesen darf damit eine persönliche Resource die [Instructions](../glossary/instructions.md) ersetzen — also Identität und Guardrails. Das widerspricht [D-032](./D-032-ein-chat-dynamische-aufloesung.md), wonach genau diese Teile statisch bleiben. Die Lücke existiert unabhängig von der Nutzeranpassung; sie wird hier mitgeschlossen.

## Alternativen

1. **Nutzertext in die Instructions kaskadieren** — bequem, aber genau das Loch: der Nutzer schreibt in den Teil, der Guardrails trägt.
2. **Nutzertext in die Overrides-Sektion** — technisch harmlos, aber Overrides sind Sitzungs-/Run-Mechanik; dauerhafte Nutzervorlieben dort abzulegen vermischt zwei Lebensdauern und landet hinter der Cache-Grenze, obwohl sich der Inhalt fast nie ändert.
3. **Eigene, eng begrenzte Sektion mit validiertem Schreibweg.**

## Entscheidung

Variante 3.

- **Eigene Sektion** vor der Cache-Grenze ([D-044](./D-044-cache-grenze.md)), da sich der Inhalt selten ändert. Sie **ergänzt** die Instructions und ersetzt sie nie.
- **Normierter Gegenstandsbereich:** ausschließlich Form — Anrede, Ton, Sprache, Antwortlänge, Formatvorlieben. Nicht Identität, nicht Guardrails, nicht Berechtigungen, nicht Werkzeugumfang, nicht Prozesswissen.
- **Schreiben über ein validierendes [Tool](../glossary/tool.md)**, nicht durch Durchreichen von Freitext — dasselbe asymmetrische Muster wie beim [Working Memory](../glossary/working-memory.md) ([D-018](./D-018-injektion-beim-lesen.md)): Lesen injiziert, Schreiben auditiert und geprüft.
- **Kaskaden-Zusatz:** Für den Instructions-Pfad gewinnt der **globale** Scope. Persönliche Anpassung läuft ausschließlich über [User Specifications](../glossary/user-specifications.md).

## Konsequenzen

- Positiv: Nutzer können anpassen, was sie anpassen dürfen, ohne dass jemand Guardrails verschiebt. Das Kaskaden-Loch ist geschlossen. Cache-neutral.
- Negativ: Eine Sektion mehr in der Assembly, und der erlaubte Dimensionskatalog muss gepflegt werden — sonst wächst er still zu einem zweiten Instructions-Kanal.
- Nicht Teil dieser Entscheidung: die Oberfläche dafür (gehört in den [Funktionskatalog](../reference/chat-feature-katalog.md)) und die Frage, ob Organisationen eigene Form-Vorgaben setzen dürfen.
