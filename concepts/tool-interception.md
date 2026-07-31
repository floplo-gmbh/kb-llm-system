---
id: concept:tool-interception
type: concept
title: Tool-Interception
description: Generative UI über abgefangene Stub-Tools — Mechanismus generisch, Semantik
  im Chat-Adapter.
maturity: final
tags: [mechanismus]
relations:
- predicate: defines
  target: term:tool
- predicate: specified_in
  target: blueprint:kap-12
- predicate: taught_in
  target: guide:modul-w4
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Tool-Interception

**Problem:** Das LLM soll dem Frontend interaktive Elemente anzeigen können (Buttons, Formulare, Diagramme) — aber „UI rendern" ist kein [Tool](../glossary/tool.md) im eigentlichen Sinn: Es gibt kein Backend-Ergebnis, das Ergebnis *ist* die Anzeige.

**Mechanismus — Stub-Tools mit Abfangschicht:**

1. Das LLM ruft `render_*`-Tools auf, die wie normale Tools in seiner Allowlist stehen.
2. Ein **Interceptor** fängt den Aufruf vor der Ausführung ab, validiert die Props gegen das JSON-Schema der UI-Komponente, streamt ein `ui.*`-Event ans Frontend — und gibt dem LLM ein **synthetisches Tool-Result** zurück („angezeigt").
3. Das Frontend rendert über eine **Komponenten-Registry** (Allowlist pro [Agent-Definition](../glossary/agent-definition.md)) und sendet Interaktionen über den Rückkanal (`chat.send`, Navigation, Host-Actions) zurück.

**Schichtung:** Der Interception-*Mechanismus* ist generisch (L2); die Generative-UI-*Semantik* definiert der Chat-Adapter (L4) — L2 bleibt chat-frei.

**Grenzen:** UI-Anweisungen sind bewusst **kein ToolResult-Typ** — sie laufen ausschließlich über diesen Pfad; Tool-Progress läuft über den Event-Emitter des Tool-Kontexts.
