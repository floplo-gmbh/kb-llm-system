---
id: concept:action-parity
type: concept
title: Action-Parität — eine Operation, viele Channels
description: Eine Anwendungsoperation, viele Channels — das Agent-Tool ist Projektion,
  nicht Zweitimplementierung.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:action
- predicate: defines
  target: term:exposure-flag
- predicate: defines
  target: term:channel
- predicate: uses
  target: concept:audit-chain
- predicate: decided_in
  target: decision:D-028-action-paritaet
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w9
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
sources:
- id: agent-native
  resource: https://github.com/BuilderIO/agent-native
  title: BuilderIO/agent-native — agent-natives Anwendungs-Framework
  author: org:BuilderIO
  last_modified: 2026-07-25
---

# Action-Parität — eine Operation, viele Channels

**Problem:** Baut man Agent-Tools getrennt von der Anwendungslogik, entstehen zwei Wahrheiten: Die UI kann Dinge, die der [Agent](../glossary/agent.md) nicht kann, und umgekehrt. Beide driften auseinander, jede neue Fähigkeit muss doppelt gebaut, doppelt berechtigt und doppelt getestet werden — und der Agent bleibt dauerhaft ein Bürger zweiter Klasse in der eigenen Anwendung.

**Mechanismus — die Operation ist die Quelle, das Tool die Projektion:**

```
defineAction({
  key, description,
  inputSchema, outputSchema?,
  behaviorFlags:  { idempotent, critical, requiresApproval, returnsUntrustedContent },
  exposureFlags:  { agentTool, httpEndpoint, publicAgent, uiOnly, … },
  run(args, ctx) → ActionResult          // ctx trägt Caller + Identität
})
```

Aus **einer** Definition entstehen: das Agent-[Tool](../glossary/tool.md) (Schema aus dem Eingabe-Schema abgeleitet), der HTTP-Endpunkt für UI und externe Clients, das MCP-Tool nach außen, der CLI-Befehl. Der `run()`-Körper ist der einzige Ort, an dem die Operation existiert — der Button in der UI und der Tool-Call des Modells führen exakt denselben Code aus.

**Zwei unverzichtbare Begleiter**, ohne die Parität gefährlich oder nutzlos wäre:

1. **[Exposure Flags](../glossary/exposure-flag.md)** — Parität heißt *gleiche Möglichkeit*, nicht *gleiche Sichtbarkeit*. Kontowechsel, Rechteänderung und UI-Kleinkram (Sidebar-Breite) gehören nicht in die Tool-Liste des Modells. Die Flags sind die einzige Stelle, an der Sichtbarkeit entschieden wird ([D-029](../decisions/D-029-expositions-flags.md)).
2. **[Caller-Attribution im Audit](./audit-chain.md)** — sobald Mensch und Agent dieselbe Operation ausführen, muss jeder Ausführungssatz den [Caller](../glossary/caller.md) tragen ([D-030](../decisions/D-030-audit-aufrufer-dimension.md)).

**Die Projektion ist beidseitig.** Nicht nur der Aufruf wird pro [Channel](../glossary/channel.md) übersetzt, auch das Ergebnis: `run()` liefert ein `ActionResult`, und jeder Channel formt es in seine eigene Wire-Form — REST in Statuscode plus Fehlerkörper, der Agent in ein Tool-Ergebnis, MCP in ein MCP-Result. Es gibt **keine drei parallelen Ausgabepfade** aus der Operation heraus; es gibt einen Rückgabewert und drei Übersetzer. Wo das verletzt wird, driften Fehlermeldungen zwischen UI und Agent auseinander, obwohl derselbe Code lief.

**Autorisierung ist channel-unabhängig, Exposition ist es nicht.** Zwei Mechanismen, die getrennt bleiben müssen:

| Mechanismus | Hängt an | Bedeutung |
|---|---|---|
| **Autorisierung** | Operation × Aktor | Was ist *erlaubt*? Identisch an allen Channels. Die Sicherheitsgrenze. |
| **Exposition** | Operation × Channel | Was steht im *Katalog*? Reine Kuratierung ([Exposure Flags](../glossary/exposure-flag.md)). |

*Katalog-Sichtbarkeit ersetzt nie die Autorisierung.* Eine Operation, die in keinem Katalog steht, ist deshalb nicht geschützt — sie ist nur unbeworben. Deshalb prüft die Operation selbst, und zwar bevor sie wirkt.

**Übersetzung der beiden Fälle in REST**, damit die Antwort nicht mehr verrät, als die Exposition verstecken sollte:

- **an diesem Channel nicht exponiert → 404** — an dieser Stelle existiert sie nicht.
- **exponiert, aber nicht berechtigt → 403** — sie existiert, du darfst nicht.

**Garantien:** Jede Fähigkeit der Anwendung ist automatisch eine Fähigkeit des Agenten (sofern nicht per Flag entzogen); Berechtigung und Validierung liegen an einer Stelle; neue Channels (MCP, A2A) kosten keine neue Implementierung.

**Grenzen:** Die Operationsmenge muss klein und CRUD-artig geschnitten bleiben, sonst kippt die Tool-Auswahl des Modells ([Tool-Katalog-Skalierung](./tool-catalog-scaling.md)). Und Parität ersetzt keine Autorisierung: Der Tool-Kontext scopt den Datenzugriff, nie das LLM.
