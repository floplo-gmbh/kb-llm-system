---
id: decision:D-056-parallelitaet-als-default
type: decision
title: Parallelität ist der Default; serialisiert wird über den Geltungsbereich
description: Parallelität ist der Default; serialisiert wird über den Geltungsbereich
maturity: final
tags: [entscheidung]
relations:
- predicate: supersedes
  target: decision:D-035-parallelitaet-per-flag
- predicate: constrains
  target: concept:step-state-machine
- predicate: specified_in
  target: blueprint:kap-06
- predicate: specified_in
  target: blueprint:kap-07
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-08-22 00:00:00+00:00 }
sources:
- id: mcp-tool-annotations
  resource: https://modelcontextprotocol.io/specification/2025-11-25/schema#toolannotations
  title: MCP-Spezifikation — ToolAnnotations (readOnlyHint, destructiveHint, idempotentHint, openWorldHint)
  author: org:modelcontextprotocol
  last_modified: 2025-11-25
- id: mcp-annotations-risk-vocabulary
  resource: https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/blog/content/posts/2026-03-16-tool-annotations.md
  title: Tool Annotations as Risk Vocabulary — What Hints Can and Can't Do
  author: org:modelcontextprotocol
  last_modified: 2026-03-16
- id: litellm-24522
  resource: https://github.com/BerriAI/litellm/issues/24522
  title: Concurrent MCP tool calls fail in stateless mode — first request's lifespan teardown cancels all in-flight requests
  author: org:BerriAI
  last_modified: 2026-03-25
- id: n8n-15710
  resource: https://github.com/n8n-io/n8n/issues/15710
  title: Parallel calls to MCP Server tools showing as failure, but executions happen
  author: org:n8n-io
  last_modified: 2025-06-02
- id: fastmcp-3012
  resource: https://github.com/PrefectHQ/fastmcp/issues/3012
  title: Allow concurrent sample tool calls — Vorschlag für parallel_safe mit Default true
  author: org:PrefectHQ
  last_modified: 2026-02-10
---

# D-056 — Parallelität ist der Default; serialisiert wird über den Geltungsbereich

## Kontext

[D-035](./D-035-parallelitaet-per-flag.md) machte Nebenläufigkeit zur begründungspflichtigen Ausnahme: Default sequenziell, Opt-in je [Tool](../glossary/tool.md) per `parallelSafe`. Beim Einarbeiten ins Bundle zeigte sich, dass das Flag die falsche Frage stellt — und zwar aus vier unabhängigen Gründen.

**Ein Tool ist ein Endpunkt.** Keine HTTP-API sagt „ruf mich nicht zweimal gleichzeitig auf"; sie löst das intern, mit Transaktion, Sperre oder Idempotenz. Ein Tool mit LLM-lesbarem Schema ist nichts anderes. Ein Tool, das nur korrekt ist, wenn vorher ein bestimmtes anderes lief, ist ein verstecktes Kopplungsproblem — der Vertrag soll solche Tools durchfallen lassen, nicht bedienen.

**Datenfluss zwischen den [Calls](../glossary/call.md) einer Runde ist strukturell unmöglich.** Das Modell schreibt alle `tool_calls` in einem Zug, bevor es ein Ergebnis gesehen hat; es kann das Resultat von Call A gar nicht in die Argumente von Call B schreiben. Braucht B wirklich A, kommen sie zwangsläufig in zwei Runden — und zwischen Runden ist ohnehin alles sequenziell. Die Klasse „Abhängigkeit innerhalb einer Runde" ist damit leer.

**Was übrig bleibt, sind Schreibkonflikte** — zwei Aufrufe, die dieselbe Entität anfassen. Das ist eine viel kleinere Klasse als „Abhängigkeit" und von außen entscheidbar, ohne das Innere eines Tools zu kennen.

**Der [Agent](../glossary/agent.md) darf nicht der Wächter sein.** Er kann Reihenfolge nur ausdrücken, indem er zwei Runden nimmt; einen Kanal „diese bitte nacheinander" gibt es im Protokoll nicht. Ob er es richtig macht, ist nicht überprüfbar. Eine Korrektheitseigenschaft an eine probabilistische Komponente zu hängen, ist derselbe Fehler wie eine Regel in den Prompt zu schreiben statt in den Code.

Der Preis von D-035 ist konkret: Fünfzehn unabhängige Aufrufe desselben Tools auf fünfzehn verschiedenen Entitäten laufen nacheinander, weil das Tool *irgendwo* auch schreiben könnte.

## Alternativen

1. **Default sequenziell, Opt-in per Flag** (= D-035) — macht die Ausnahme zur Regel und bestraft unabhängige Aufrufe desselben Tools. Entspricht dem konservativen Industriestandard, der lesende von zustandsverändernden Tools trennt und den ganzen Batch serialisiert, sobald ein schreibendes Tool dabei ist.
2. **Liste unverträglicher Toolpaare im Runtime-Code** — wächst quadratisch, veraltet, zerschneidet die Schichtentrennung (Domänenwissen im Loop-Code) und kann den entscheidenden Fall gar nicht ausdrücken: derselbe Toolname kollidiert je nach Argument, oder eben nicht.
3. **Der Agent entscheidet** — nicht überprüfbar; siehe Kontext.
4. **Default parallel, Serialisierung über den deklarierten Geltungsbereich eines Aufrufs.**

## Entscheidung

Variante 4. Deklariert wird nicht mehr, ob ein Tool sich nebenläufig wohlfühlt, sondern **was ein konkreter Aufruf anfasst**.

- **Der Default ist parallel** — nicht „darf", sondern „wird": Die Runtime führt die Tool-Calls einer Runde nebenläufig aus. Sequenzielle Ausführung ist die begründungspflichtige Ausnahme.
- **Über die Ausnahme entscheidet die Runtime, nie der Agent.** Reihenfolgebedarf drückt der Agent aus, indem er zwei Runden nimmt. Ein Signal innerhalb einer Runde existiert nicht und wird nicht eingeführt.
- **Der Geltungsbereich hängt am Aufruf, nicht am Toolnamen.** Der Tool-Deskriptor trägt statt eines Flags eine aus den Argumenten abgeleitete Deklaration `scope(args) → { reads, writes }` über Schlüsseln der Form `<typ>:<id>`; `<typ>:*` deckt den ganzen Namensraum und wirkt als Riegel (→ [Kap. 6](../blueprint/06-tools.md)).

  ```text
  update_segment(S1)   →  schreibt:  segment:S1
  update_segment(S2)   →  schreibt:  segment:S2      parallel zu S1
  update_segment(S1)   →  schreibt:  segment:S1      serialisiert gegen den ersten
  breakdown(item:42)   →  schreibt:  item:42
  person_assets(id:7)  →  liest:     person:7
  switch_mode(dialog)  →  schreibt:  session:*       wirkt als Riegel
  ```

- **Die Regel ist Schreib-Schreib-Überschneidung:** Zwei Aufrufe werden genau dann serialisiert, wenn ihre `writes` sich schneiden. Alles andere läuft gleichzeitig. Lesen kollidiert nicht — auch nicht mit einem Schreiber, denn das Modell hat beide Aufrufe blind abgesetzt und damit keine Reihenfolge gemeint, die verletzt werden könnte. `reads` wird trotzdem deklariert: für das Audit, für die Erklärbarkeit einer Runde und als Grundlage späterer Regeln.
- **Kein Toolname steht im Loop-Code.** Die Runtime bleibt generisch, die Domäne bleibt bei den Tools — dieselbe Aufteilung, die D-035 mit „Deklaration beim Tool-Autor, Durchsetzung bei der Runtime" schon richtig hatte.
- **Die Ergebnisreihenfolge ist festgelegt:** Die Tool-Result-Messages gehen dem Modell **immer in der Eingangsreihenfolge der `tool_calls`** zurück, unabhängig davon, welcher Aufruf zuerst fertig war. Nebenläufigkeit ändert die Ausführungsreihenfolge, nie die Kontextreihenfolge.
- **Fremde Tools (`source: mcp`) bleiben konservativ.** Der Vertrag oben gilt für Tools, die man verpflichten kann. MCP kennt keine Parallelitäts-Annotation: `readOnlyHint`, `destructiveHint`, `idempotentHint` und `openWorldHint` beschreiben Wiederholbarkeit und Reichweite, nicht Gleichzeitigkeit — ein MCP-Server *kann* Nebenläufigkeitssicherheit also nicht zusagen. Es fehlt der Kanal, nicht das Vertrauen. Ohne vom Betreiber im Gateway hinterlegten Geltungsbereich bekommt ein MCP-Tool darum den Default `writes: [mcp:<serverKey>]`: Aufrufe gegen denselben Server serialisieren, verschiedene Server laufen parallel, interne Tools werden nicht ausgebremst. Das braucht keinen Sonderfall in der Runtime — es ist derselbe Mechanismus mit einem gröberen Schlüssel.

Wie viele der so freigegebenen Aufrufe tatsächlich gleichzeitig laufen, ist eine andere Frage und in [D-055](./D-055-concurrency-kappe-pro-modell.md) entschieden.

## Konsequenzen

- Positiv: Der Regelfall — viele unabhängige Aufrufe in einer Runde — ist jetzt der schnelle Fall, ohne dass jemand ein Flag pflegen muss. Fünfzehn Aufrufe desselben Tools auf fünfzehn Entitäten sind keine Kollision mehr.
- Positiv: Die Deklaration ist prüfbar und lokal. `scope(args)` ist eine reine Funktion der Argumente — testbar ohne Runtime, im Gegensatz zu „ist dieses Tool nebenläufigkeitssicher?".
- Positiv: Ein Tool, dessen Korrektheit von der Ausführung eines anderen abhängt, fällt jetzt auf — es kann seinen Bedarf nicht deklarieren, weil es dafür keine Ausdrucksform gibt. Genau so soll der Vertrag wirken.
- Negativ: Die Deklaration ist reichhaltiger als ein Boolean und damit teurer im Review. Ein zu weit gefasster Geltungsbereich (`entity:*`, wo `entity:42` gereicht hätte) kostet still Parallelität; ein zu enger erzeugt echte Schreibkonflikte. Die Ehrlichkeit der Deklaration bleibt Voraussetzung, wie bei `idempotent`.
- Negativ: Die Crash-Recovery muss mit mehreren gleichzeitig unsicheren Tool-Zuständen einer Runde umgehen — genau die Sorge, mit der der Blueprint Parallelität ursprünglich vertagt hatte. Sie löst sich nicht auf, sie wird bezahlt: Das Modell der [Steps](../glossary/step.md) behandelt jede Tool-Ausführung einzeln, und `SUSPENDED(reason=uncertain_tool_state)` gilt pro Step, nicht pro Runde (→ [Kap. 7](../blueprint/07-agent-runtime.md)).
- **Beobachtung zur Belegkraft der Praxis:** Berichte über scheiternde parallele MCP-Aufrufe sind durchweg Infrastrukturfehler, nicht Tool-Semantik — bei LiteLLM reißt im Stateless-Modus das Lifespan-Teardown des ersten Requests alle übrigen mit, bei n8n melden parallele Aufrufe Fehler, obwohl die Ausführungen tatsächlich stattfinden. Beides stützt, dass Auflösung Sache der Ausführungsschicht ist. Gegenläufig ist die MCP-Praxis bei den Annotationen: Die Defaults sind bewusst pessimistisch (ohne Annotation gilt ein Tool als potenziell destruktiv, nicht idempotent, open-world), aber Annotationen sind kaum verbreitet — ihre Abwesenheit ist deshalb kein Sicherheitsbeleg, was den konservativen MCP-Default oben trägt.
