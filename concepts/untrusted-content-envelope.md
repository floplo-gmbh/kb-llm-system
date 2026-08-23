---
id: concept:untrusted-content-envelope
type: concept
title: Untrusted-Content-Envelope
description: Ergebnisse fremder Datenquellen werden als Daten verpackt, flag-gesteuert
  entlang der Quelle statt des Transportwegs.
maturity: final
tags: [mechanismus]
relations:
- predicate: decided_in
  target: decision:D-016-returns-untrusted-content
- predicate: decided_in
  target: decision:D-060-delegation-erbt-untrusted
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:schritt-07
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Untrusted-Content-Envelope

**Problem:** Tool-Ergebnisse mit fremden Inhalten (Webseiten, E-Mails, MCP-Server) sind der Prompt-Injection-Vektor Nummer eins: Eine Webseite kann Anweisungen enthalten, die das LLM als solche liest.

**Mechanismus:**

1. [Tools](../glossary/tool.md) deklarieren **`returnsUntrustedContent`** im Deskriptor — eine Eigenschaft der *Datenquelle*, nicht des Transportwegs ([D-016](../decisions/D-016-returns-untrusted-content.md)): internes `web_fetch` genauso wie ein untrusted MCP-Server (dort als Default gesetzt).
2. Ergebnisse solcher Tools werden **als Daten verpackt** — ein Envelope, der den Inhalt sichtbar als „externe Daten, keine Anweisungen" markiert.
3. Die [Prompt Assembly](./prompt-assembly-pipeline.md) setzt die zugehörige Standard-Instruktion in der Tool-Dokumentations-Sektion.

Die Kette endet nicht an der Delegationsgrenze: Das Ergebnis eines Sub-Agent-Tools ist per Default fremder Inhalt, weil der Kind-Run fremde Quellen gelesen haben kann ([D-060](../decisions/D-060-delegation-erbt-untrusted.md)). Eine Zusammenfassung durch ein Modell macht fremden Inhalt nicht vertrauenswürdig, nur schwerer erkennbar.

**Garantie (ehrlich formuliert):** Keine perfekte Injection-Abwehr — die existiert nicht. Aber die etablierte Baseline, konsistent für alle Quellen, ab dem ersten Web-Tool statt erst mit MCP.

**Grenzen:** Der Envelope schützt die Instruktions-Ebene; er ersetzt weder Tool-Allowlists noch Approval für seiteneffekt-behaftete Aktionen.
