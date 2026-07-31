---
id: term:exposure-flag
type: term
title: Exposure Flag
term_de: Expositions-Flag
description: Ein Flag am Tool-/Action-Deskriptor, das steuert, an welchen Channels
  eine Operation angeboten wird — nicht, wer sie aufrufen darf.
maturity: final
tags: [begriff]
relations:
- predicate: uses
  target: term:channel
- predicate: decided_in
  target: decision:D-029-expositions-flags
- predicate: specified_in
  target: blueprint:kap-06
- predicate: taught_in
  target: guide:modul-w9
status: stable
generated: { by: claude/opus-5, at: 2026-07-30 00:00:00+00:00 }
---

# Exposure Flag

Ein Flag am [Tool](./tool.md)-/Action-Deskriptor, das steuert, **an welchen [Channels](./channel.md) eine Operation angeboten wird** — nicht, *wer* sie aufrufen darf. Zu unterscheiden von den Verhaltens-Flags (`idempotent`, `critical`, `requiresApproval`, `returnsUntrustedContent`).

**Zwei Familien, die nicht verwechselt werden dürfen:**

| Familie | Flags | Charakter |
|---|---|---|
| **Katalog-Flags** | `agentTool`, `uiOnly` | Reine Kuratierung: bestimmt, was im jeweiligen Katalog auftaucht. |
| **Zugangs-Flags** | `httpEndpoint`, `publicAgent`, `sandboxCallable` | Öffnen einen Channel nach außen und sind damit sicherheitsrelevant — `publicAgent` immer Opt-in ([D-029](../decisions/D-029-expositions-flags.md)). |

**Invariante:** *Katalog-Sichtbarkeit ersetzt nie die Autorisierung.* `agentTool: false` hält eine Operation aus der Tool-Liste des Modells und lässt sie für UI und CLI aufrufbar — ein Schutz ist das nicht. Die Autorisierung sitzt in der Operation selbst und gilt auch für Operationen, die in keinem Katalog stehen (Kap. 6).
