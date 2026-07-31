---
id: term:conversation-history
type: term
title: Conversation History
term_de: Konversationshistorie
description: Die persistierten Chat-Nachrichten eines Chats — ein Konzept des Chat-Adapters,
  nicht der Runtime.
maturity: final
tags: [begriff]
relations:
- predicate: specified_in
  target: blueprint:kap-12
- predicate: taught_in
  target: guide:schritt-06
status: stable
generated: { by: claude/opus-5, at: 2026-07-11 00:00:00+00:00 }
---

# Conversation History

Die **persistierten Chat-Nachrichten** eines Chats — ein Konzept des Chat-Adapters, nicht der Runtime. Der [Adapter](adapter.md) reicht die volle Historie durch; Fensterung und Kompaktierung sind Sache der [Context Processors](./context-processor.md).
