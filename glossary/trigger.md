---
id: term:trigger
type: term
title: Trigger
term_de: Auslöser
description: 'Der Auslöser eines Runs: HTTP (Chat), Cron/Schedule, Event oder manuell
  (API/CLI).'
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-02
- predicate: taught_in
  target: guide:schritt-10
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Trigger

Der **Auslöser eines Runs**: HTTP (Chat), Cron/Schedule, Event oder manuell (API/CLI). Der Trigger wird am [Run](./run.md) auditiert; das Scheduling selbst gehört dem Host ([D-020](../decisions/D-020-kein-interner-scheduler.md)).
