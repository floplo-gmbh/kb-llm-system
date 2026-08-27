---
id: term:telemetrie
type: term
title: Telemetrie
term_de: Telemetrie
description: Die verdichtete, exportierbare Projektion der Audit-Kette in ein
  herstellerneutrales Vokabular.
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-05
- predicate: decided_in
  target: decision:D-071-telemetrie-standardvokabular
status: stable
generated: { by: claude/opus-5, at: 2026-08-27 00:00:00+00:00 }
---

# Telemetrie

Die **verdichtete, exportierbare Projektion der Audit-Kette** in das herstellerneutrale Vokabular der OpenTelemetry-GenAI-Konventionen. Telemetrie ist kein zweiter Datenpfad: Was sie zeigt, muss aus [Run](./run.md), [Steps](./step.md), [Calls](./call.md) und Artefakten rekonstruierbar sein. Sie trägt keine Inhalte, sondern Referenzen auf den [Payload](./payload.md)-Speicher. Abzugrenzen vom Ereignisprotokoll aus Kap. 11, das die Oberfläche bedient und nur Lifecycle-Typen führt.
