---
id: guide:modul-w5
type: guide
title: W5 — MCP-Gateway
description: Externe Tools über ein Gateway mit Vertrauensstufen und konservativen
  Defaults.
maturity: final
tags: [anleitung]
relations:
- predicate: depends_on
  target: guide:schritt-07
- predicate: uses
  target: concept:untrusted-content-envelope
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
modul: W5
serie: LLM-System von Grund auf
voraussetzung: Schritt 7
---

# Wahlmodul W5 — MCP-Gateway

> **Wahlmodul-Format:** kompakter als Hauptpfad-Schritte — Schmerz, Bauplan, Konformitätsprüfung. Die Mechanismen sind in den verlinkten Concepts vollständig erklärt; hier steht, *wann* und *in welcher Reihenfolge* du sie baust.

## Schmerz & Payoff

Jedes externe [Tool](../../glossary/tool.md) selbst zu schreiben skaliert nicht — MCP ist der Standard, über den fremde Tool-Server andocken. Aber: fremde Server heißt fremde Credentials, fremde Schemas, fremdes Vertrauen. Payoff: externe Tools per Konfiguration statt Code — mit kontrolliertem Sicherheitsmodell.

## Bauplan

1. **Gateway** (Referenz: MCPJungle) als einziger Ort für Server-Registrierung und Credentials — das System spricht nur mit dem Gateway (Checkliste #12).
2. **Registry-Anbindung:** MCP-Tools kommen schema-first, werden auf den Tool-Deskriptor normalisiert, `source: mcp`.
3. **Sicherheits-Defaults:** Vertrauensstufe pro Server; untrusted → `returnsUntrustedContent: true` als Default ([D-016](../../decisions/D-016-returns-untrusted-content.md)); **alle MCP-Tools default `idempotent: false`** — sie erben die konservative Crash-Recovery; Deklaration kann lockern.
4. **Allowlisting:** MCP-Tools erscheinen nur per expliziter Allowlist in Definitionen; `requiresApproval` ist auf jedes MCP-Tool legbar ([D-017](../../decisions/D-017-approval-in-runtime.md)).

## Konformitätsprüfung

| # | Check | Bestehenskriterium | Pflicht |
|---|---|---|---|
| W5.1 | Kein MCP-Server wird direkt angesprochen; Credentials nur im Gateway | Netzwerk-/Code-Analyse | ja |
| W5.2 | MCP-Tools tragen `source: mcp`, default `idempotent: false` | Registry-Dump | ja |
| W5.3 | Tools untrusted Server tragen `returnsUntrustedContent: true`; Ergebnisse laufen durch den Envelope | Payload-Inspektion | ja |
| W5.4 | Crash während MCP-Tool → `SUSPENDED(uncertain_tool_state)` (kein Auto-Retry) — sofern Schritt 8 gebaut ist | Crash-Test | ja |
| W5.5 | `requiresApproval` funktioniert auf einem MCP-Tool ohne Server-Änderung | Approval-Test | nein (braucht Schritt 9) |
