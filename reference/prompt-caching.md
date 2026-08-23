---
id: reference:prompt-caching
type: reference
title: Prompt Caching — Mechanik, Provider-Matrix, Betriebsregeln
description: Die Anbieter-Ebene zur Cache-Grenze aus D-044 — Fachbegriffe, prefix-basierte
  Mechanik, Provider-Matrix, Invalidierungsregeln und die Messgrößen, die das Audit
  dafür führen muss.
maturity: final
tags: [spezifikation]
relations:
- predicate: decided_in
  target: decision:D-044-cache-grenze
- predicate: uses
  target: concept:prompt-assembly-pipeline
- predicate: uses
  target: concept:provider-spi
- predicate: specified_in
  target: blueprint:kap-05
- predicate: taught_in
  target: guide:schritt-03
status: stable
stale_after: 2027-02-28
generated: { by: kimi/k3, at: 2026-08-23 00:00:00+00:00 }
sources:
- id: anthropic-prompt-caching
  resource: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
  title: Prompt caching — Claude Platform Docs
  author: org:Anthropic
  last_modified: 2026-08-07
- id: openai-prompt-caching
  resource: https://developers.openai.com/api/docs/guides/prompt-caching
  title: Prompt caching — OpenAI API
  author: org:OpenAI
  last_modified: 2026-08-07
- id: vertex-context-cache
  resource: https://cloud.google.com/vertex-ai/generative-ai/docs/context-cache/context-cache-overview
  title: Context caching overview — Vertex AI
  author: org:Google
  last_modified: 2026-08-07
- id: deepseek-context-caching
  resource: https://api-docs.deepseek.com/guides/kv_cache/
  title: Context Caching — DeepSeek API Docs
  author: org:DeepSeek
  last_modified: 2026-08-07
- id: azure-prompt-caching
  resource: https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/prompt-caching
  title: Prompt caching with Azure OpenAI in Microsoft Foundry Models
  author: org:Microsoft
  last_modified: 2026-08-07
- id: openrouter-provider-routing
  resource: https://openrouter.ai/docs/provider-routing
  title: Provider Routing — OpenRouter Docs
  author: org:OpenRouter
  last_modified: 2026-08-23
---

# Prompt Caching — Mechanik, Provider-Matrix, Betriebsregeln

[D-044](../decisions/D-044-cache-grenze.md) legt die **Cache-Grenze** als architektonische Norm fest und schließt „konkrete Cache-Mechanik und Mindest-Präfixlängen einzelner Anbieter" ausdrücklich aus. Dieser Knoten liefert genau diese ausgeschlossene Ebene — nicht normativ, sondern als datierte Anbieter-Kenntnis, die der [Adapter](../glossary/adapter.md) und die Kostenrechnung brauchen.

**Warum reference und nicht blueprint:** Anbieter-Details veralten in Monaten, der Plan gilt in Jahren. Verbindlich bleibt die Stabilitätsordnung aus der [Prompt-Assembly-Pipeline](../concepts/prompt-assembly-pipeline.md); dieser Knoten ist Nachschlagewerk mit `stale_after`.

## 1 — Mechanik in einem Absatz

Beim Prefill berechnet das Modell für jedes Eingabetoken Key- und Value-Tensoren je Attention-Layer. Normalerweise verwirft der Server sie nach der Antwort. Prompt Caching hält sie für ein **Präfix** vor und setzt eine spätere Anfrage darauf auf, statt neu zu rechnen. Drei Konsequenzen folgen daraus unmittelbar und gelten bei allen Anbietern:

1. **Nur Präfixe.** Gecacht wird ab Position 0 bis zu einem Punkt. Ein identischer Block *in der Mitte* nützt nichts, wenn davor etwas abweicht.
2. **Exakter Match.** Der Schlüssel ist ein Hash über die Tokenfolge. Ein geändertes Leerzeichen, eine umsortierte JSON-Property, ein anderes Bildkodierungsdetail — der Hash ist ein anderer, der Cache ist kalt.
3. **Nur die Eingabeseite.** Ausgabetokens werden immer voll berechnet und voll berechnet. Jede Ersparnisrechnung, die den Rabatt auf die Ausgabe hochrechnet, ist falsch.

## 2 — Fachbegriffe

| Begriff | Bedeutung |
|---|---|
| **KV-Cache / Prefix Cache** | Die vorgehaltenen Key-Value-Tensoren des Präfixes. Das physische Ding hinter dem Feature. |
| **Cache Breakpoint** | Markierung des Präfixendes. Alles bis einschließlich dieser Stelle ist Cache-Kandidat. |
| **Implicit / Automatic Caching** | Der Anbieter setzt den Breakpoint selbst. Kein Code, keine Garantie. |
| **Explicit Caching** | Die Anwendung setzt den Breakpoint. Mehr Aufwand, deterministisches Verhalten. |
| **Cache Write** | Erstmaliges Ablegen eines Präfixes. Bei mehreren Anbietern teurer als normale Eingabe. |
| **Cache Read / Hit** | Wiederverwendung. Der eigentliche Rabatt. |
| **Cache Miss** | Kein passender Eintrag; volle Eingabeberechnung. |
| **TTL** | Mindestlebensdauer eines Eintrags. Wird bei Anthropic und Google durch Nutzung aufgefrischt. |
| **Minimum Cacheable Length** | Präfix-Mindestlänge. Darunter passiert schlicht nichts — **ohne Fehlermeldung**. |
| **Lookback Window** | Wie viele Blockpositionen rückwärts nach einem früheren Write gesucht wird. |
| **Cache Isolation** | Grenze, innerhalb derer Einträge geteilt werden (Organisation, Workspace, Projekt). |
| **Cache Routing Key** | Hinweis an den Lastverteiler, Anfragen mit gleichem Präfix auf dieselbe Maschine zu leiten. |
| **Pre-Warming** | Cache vor dem ersten echten Aufruf füllen, um die Erstlatenz zu vermeiden. |
| **Write Waste** | Geschriebene Präfixe, die nie gelesen wurden. Reiner Verlust, nur über Messung sichtbar. |
| **Sticky Routing** | Anbieterseitige Endpunkt-Bindung: Nach einem Cache-Request leitet der Aggregator Folgeanfragen derselben Konversation an denselben Endpoint. |
| **Affinitätsschlüssel** | Der Wert, an dem die Bindung hängt — vom System vorgegeben oder vom Anbieter aus den ersten Nachrichten abgeleitet. |
| **Endpoint-Hop** | Zwei aufeinanderfolgende Calls eines Threads werden von verschiedenen Endpoints bedient — ein garantierter Cache-Miss bei vollem Präfix. |

## 3 — Zwei Familien, eine Architekturentscheidung

**Implizit** — der Anbieter erkennt geteilte Präfixe selbst (OpenAI vor GPT-5.6, Google-Implicit, DeepSeek). Steuerbar nur über die *Form* des Prompts. Keine Garantie, keine Sichtbarkeit im Voraus, dafür kein Integrationsaufwand.

**Explizit** — die Anwendung markiert das Präfixende (Anthropic `cache_control`, OpenAI `prompt_cache_breakpoint` ab GPT-5.6, Google Explicit Context Cache mit eigener Ressource). Kostet Integrationsarbeit und bringt Determinismus.

Für ein anbieterneutrales System heißt das: **Cache-Steuerung ist eine Capability, kein Standardfeature.** Sie gehört in die Fähigkeitsbeschreibung des Modells und in die [Provider-SPI](../concepts/provider-spi.md) — der [Provider](../glossary/provider.md)-[Adapter](../glossary/adapter.md) entscheidet, ob aus der Cache-Grenze der Assembly ein tatsächlicher Marker wird oder nur eine Sektionsreihenfolge bleibt. Die Grenze setzt die Pipeline, den Marker setzt der Adapter.

## 4 — Provider-Matrix

> Stand 2026-08-07. Preise und Mindestlängen sind modellabhängig und ändern sich; sie gehören in den [Pricing](../glossary/pricing.md)-Katalog des Systems, nicht in dieses Dokument. Vor jeder Kostenaussage: Anbieterdoku prüfen.

| Anbieter | Steuerung | TTL | Write / Read (× Basis-Input) | Mindestlänge | Usage-Felder |
|---|---|---|---|---|---|
| **Anthropic Claude API** | explizit (`cache_control`, max. 4 Breakpoints) **und** automatisch (Top-Level-Feld) | 5m Standard, 1h optional; Lesen frischt auf | 1,25× (5m) / 2,0× (1h) — Read 0,1× | 512–4096 Tokens je Modell | `cache_creation_input_tokens`, `cache_read_input_tokens`, `cache_creation.ephemeral_5m_input_tokens` / `…_1h_…` |
| **OpenAI ab GPT-5.6** | impliziter Breakpoint auf der letzten Nachricht **plus** `prompt_cache_breakpoint`; `prompt_cache_options.mode: explicit` schaltet den impliziten ab | `ttl` derzeit nur `30m` (Mindestlebensdauer) | 1,25× Write — Read modellabhängig rabattiert | 1024 Tokens, striktes Minimum | `cached_tokens`, `cache_write_tokens` |
| **OpenAI bis GPT-5.5** | rein implizit, kein Eingriff | `in_memory` (5–10 min Inaktivität, max. 1 h) oder `24h` extended | Write kostenlos — Read rabattiert | 1024 Tokens, danach 128er-Schritte | `cached_tokens` |
| **Google Gemini / Vertex — implizit** | keine, standardmäßig aktiv | anbieterverwaltet | kein Write-Aufschlag, keine Speicherkosten — Read 0,1× (2.5+) | modellabhängig, auf Vertex ab 2048 Tokens | `cachedContentTokenCount` |
| **Google Gemini / Vertex — explizit** | benannte Cache-Ressource, per ID referenziert | TTL setzbar, Standard 60 min | Write zum Normalpreis **plus Speicherkosten pro Token-Stunde** — Read garantiert rabattiert | höher als bei implizit | `cachedContentTokenCount` |
| **DeepSeek** | keine, standardmäßig aktiv, plattenbasiert | anbieterverwaltet, best effort | kein Write-Aufschlag — Read stark rabattiert | Speichereinheit 64 Tokens | `prompt_cache_hit_tokens`, `prompt_cache_miss_tokens` |
| **Bedrock / Azure Foundry / Vertex als Re-Host** | Mechanik des jeweiligen Modells, aber **eigene Feldnamen, Limits und Isolationsgrenzen** | plattformabhängig | plattformabhängig | plattformabhängig | plattformabhängig |
| **Selbst gehostet (vLLM, SGLang)** | Automatic Prefix Caching bzw. RadixAttention, meist standardmäßig an | prozesslokal, Verdrängung nach Speicherdruck | keine Abrechnung — Wirkung auf Durchsatz und Erstlatenz | implementierungsabhängig | keine standardisierten Felder |
| **Aggregator / Router (OpenRouter u. ä.)** | Mechanik des jeweils bedienenden [Endpoints](../glossary/endpoint.md) | endpoint-abhängig | endpoint-abhängig | endpoint-abhängig | vom Aggregator normalisiert, aber nicht immer vollständig |

**Drei Fallen in dieser Tabelle.** Erstens: Ein Re-Host ist kein Durchreichen. Feldnamen, Mindestlängen und die Isolationsgrenze weichen ab, obwohl dasselbe Modell antwortet — der Adapter muss pro Plattform normalisieren, nicht pro Modellfamilie. Zweitens: Selbst gehostet gibt es keinen Preis, aber trotzdem einen Effekt — der Prefix-Cache ist an den Prozess gebunden, Lastverteilung ohne Affinität macht ihn wertlos. Drittens: Ob Caching den Router überhaupt überlebt, ist **pro Modell und Endpoint zu messen und nicht anzunehmen** — es gibt dokumentierte Fälle, in denen dieselbe Router-Anfrage bei einem Upstream Cache-Treffer meldet und bei einem anderen null.

## 5 — Was den Cache invalidiert

Die Reihenfolge im Request ist eine Hierarchie: Werkzeugdefinitionen, dann [System-Prompt](../glossary/system-prompt.md), dann Nachrichten. Eine Änderung entwertet ihre Ebene **und alle folgenden**.

| Auslöser | Wirkung | Praxisrelevanz |
|---|---|---|
| Werkzeugdefinition geändert (Name, Beschreibung, Parameter) | invalidiert **alles** | Ein Tippfehler-Fix in einer [Tool](../glossary/tool.md)-Beschreibung kostet den gesamten Cache aller Threads |
| Werkzeugliste umsortiert | invalidiert alles | Allowlists deterministisch sortieren, nicht in Hash-Map-Reihenfolge serialisieren |
| Nichtdeterministische JSON-Key-Reihenfolge | invalidiert alles | Go und Swift randomisieren Map-Iteration; auch PHP-Arrays und JS-Objekte brauchen eine feste Ordnung |
| Uhrzeit, Request-ID, User-ID im System-Prompt | invalidiert System und Nachrichten in **jedem** Turn | genau der Fall, den [D-044](../decisions/D-044-cache-grenze.md) verbietet |
| Thinking- oder Effort-Konfiguration geändert | invalidiert mindestens die Nachrichtenebene | Modellwahl pro Turn zu variieren, ist teurer als es aussieht |
| Bild hinzugefügt oder entfernt | invalidiert die Nachrichtenebene | betrifft Chats mit [Attachment](../glossary/attachment.md)-Wechsel |
| `tool_choice` geändert | invalidiert die Nachrichtenebene | |
| Modell-Alias statt gepinnter Version | stiller Totalverlust bei Anbieter-Rollout | ein Grund mehr für aufgelöste [ModelRef](../glossary/model-ref.md)s im Audit |
| Breakpoint auf variablem Block | Write ohne je einen Read — teurer als gar kein Caching | häufigster Anfängerfehler, siehe unten |
| **Endpoint-Wechsel** | invalidiert **alles** | der einzige Auslöser, den nicht eigener Code verursacht — nur über die Messung (Endpoint-Hop-Rate) sichtbar |

**Der teuerste Einzelfehler.** Ein Breakpoint auf dem letzten Block scheint naheliegend, ist aber falsch, wenn dieser Block pro Anfrage variiert. Der Write erfolgt **nur** am Breakpoint; das Rückwärtssuchen findet frühere Writes, nicht „stabilen Inhalt". Steht am Breakpoint ein Zeitstempel, schreibt jede Anfrage einen neuen Eintrag und liest nie. Das ist teurer als Caching auszuschalten, und es fällt funktional nicht auf. Der Breakpoint gehört auf den letzten Block, der über alle beteiligten Anfragen **identisch** ist.

## 6 — Break-even

Bei einem Write-Aufschlag von 1,25× und einem Read von 0,1× amortisiert sich ein Eintrag ab dem **zweiten** Zugriff innerhalb der TTL: 1,25 + 0,1 = 1,35 statt 2,0. Bei 2,0× Write (1h-TTL) liegt die Schwelle beim **dritten**. Daraus folgt die Betriebsregel: Wird das Präfix häufiger als die TTL wiederverwendet, ist die kurze TTL richtig, weil sie sich beim Lesen kostenlos verlängert. Die lange TTL lohnt nur bei Lücken, die über die kurze hinausgehen — lange Agent-Schritte, Nutzerpausen, geteilte [Instructions](../glossary/instructions.md) über viele Sitzungen.

Kein Write-Aufschlag (Google implizit, DeepSeek, OpenAI vor GPT-5.6) heißt: Break-even beim ersten Treffer, kein Risiko, keine Entscheidung.

## 7 — Sticky Routing bei Aggregatoren

Anbieterseitige Affinität funktioniert typischerweise so: Nach einem Request, der einen Cache-Write ausgelöst hat, bindet der Aggregator Folgeanfragen an denselben [Endpoint](../glossary/endpoint.md); der Bindungsschlüssel ist konversationsbezogen; die Bindung verfällt nach Inaktivität. Drei Fallen:

1. **Der Standardschlüssel wird oft aus den *ersten* Nachrichten abgeleitet** — und bricht damit bei Kompaktierung: Die ersten Nachrichten ändern sich genau dann, wenn der Kontext am größten und der Cache am wertvollsten ist.
2. **Ein expliziter Sitzungsschlüssel überschreibt den Standard** und greift früher — genau das ist der Affinitätsschlüssel, den die Runtime am [Thread](../glossary/thread.md) führt ([D-063](../decisions/D-063-affinitaetsschluessel-am-thread.md)).
3. **Ein manueller Pin kann die Affinitätslogik abschalten** — Pin und Sticky schließen sich unter Umständen aus, statt sich zu ergänzen ([D-064](../decisions/D-064-routing-policy-pro-einsatzzweck.md)).

## 8 — Quantisierung

[Quantization](../glossary/quantization.md) — die Präzision der Modellgewichte am Endpoint — ist eine **eigene Achse**: Sie steckt nicht verlässlich im Endpoint-Slug; derselbe Slug kann verschiedene Quantisierungen bedienen, verschiedene Slugs dieselbe. Und sie kann sich **am selben Endpoint ohne Slug-Änderung ändern** — der Anbieter muss dafür nichts umbenennen. Konsequenz: filtern *und* protokollieren, nicht filtern *statt* protokollieren. Was gemeldet wurde, steht in `servedQuantization`; was erlaubt ist, steht in der Routing-Policy.

## 9 — Abgrenzung: Response-Caching

Ein Cache der **vollständigen Antwort** ist etwas anderes als Prompt-Caching: Beim Treffer findet **kein Provider-Roundtrip statt** — Latenz, Kosten, Endpoint und Payload-Semantik sind andere. Für das Audit heißt das: Ein solcher Treffer darf nicht als normaler [Call](../glossary/call.md) mit auffällig guter Latenz erscheinen. Ob und wie das Bundle Response-Caching als Mechanismus aufnimmt, ist ein eigener Befund — dieser Abschnitt zieht nur die Grenze.

## 10 — Was das Audit dafür messen muss

Drei Zahlen pro [Call](../glossary/call.md) genügen nicht mehr. Die Anbieter melden je eigene Felder; der Adapter normalisiert sie auf eine gemeinsame Struktur:

| Feld | Bedeutung | Regel |
|---|---|---|
| `uncachedInputTokens` | zum vollen Eingabepreis abgerechnet | |
| `cacheReadTokens` | zum Read-Preis abgerechnet | |
| `cacheWriteTokens` | zum Write-Preis abgerechnet | |
| `cacheWriteByTtl` | Aufschlüsselung nach TTL-Klasse (`5m`, `1h`, `30m`, …) | nötig, weil TTL-Klassen unterschiedlich bepreist sind |
| `cacheMode` | `none` \| `implicit` \| `explicit` | dokumentiert, was der Adapter tatsächlich gesendet hat |

**Invariante:** `totalInputTokens = uncachedInputTokens + cacheReadTokens + cacheWriteTokens`. Sie ist deterministisch prüfbar und deckt Normalisierungsfehler im Adapter sofort auf.

**Unbekannt ist nicht null.** Meldet ein Anbieter keine Write-Tokens (Google implizit, DeepSeek), muss das Feld `null` sein und nicht `0` — sonst rechnet die Kostenlogik still falsch und der Fehler wird nie sichtbar. Die drei Anbieterfelder aus der Matrix oben mappen dabei nicht deckungsgleich: Anthropic meldet Read und Write getrennt, DeepSeek meldet Hit und Miss (Miss ist Write *und* nicht-cachebar in einem), Google meldet nur den gecachten Anteil.

**Abgeleitete Kennzahlen**, aggregierbar über [Topic](../glossary/topic.md), [Agent-Definition](../glossary/agent-definition.md), [Endpoint](../glossary/endpoint.md) (`servedEndpoint`) und Zeitraum:

- **Cache Hit Rate** = `cacheReadTokens / totalInputTokens` — die eine Zahl, die zeigt, ob die Cache-Grenze hält.
- **Write Waste** = geschriebene Präfixe ohne späteren Read im TTL-Fenster. Direkte Verschwendung, nur über die Zeitreihe erkennbar.
- **Effektiver Eingabepreis pro MTok** — die geblendete Realität statt des Listenpreises.
- **Präfix-Drift** = Anteil aufeinanderfolgender [Run](../glossary/run.md)s am selben [Thread](../glossary/thread.md), deren Prompt-Präfix bis zur Cache-Grenze byte-identisch ist. Weil die [Payload](../glossary/payload.md)s byte-exakt vorliegen, ist das ein Diff und keine Schätzung — und damit die maschinelle Prüfung, die [D-044](../decisions/D-044-cache-grenze.md) fordert.
- **Endpoint-Hop-Rate** = Anteil aufeinanderfolgender Calls eines Threads, die ein anderer Endpoint bedient hat. *Präfix-Drift misst unsere Stabilität, Endpoint-Hop misst die des Anbieters — beide müssen null sein, damit ein Treffer entsteht.*

Der Cache lebt pro Endpoint, die Kennzahlen waren bisher pro `ModelRef` definiert — ein Mittelwert über vier Endpoints hinweg versteckt genau den Fehlermodus, den er sichtbar machen soll. Deshalb gilt: Ein Cache-Aggregat **ohne** Endpoint-Dimension wird bei Aggregator-Providern als solches gekennzeichnet ausgeliefert und nicht als Kennzahl ausgegeben.

## 11 — Betriebsregeln

1. **Cache-Wirkung wird gemessen, nicht angenommen.** Ohne die Felder aus Abschnitt 10 im Audit ist jede Aussage über Caching eine Vermutung.
2. **Präfix-Drift ist ein Regressionstest.** Zwei aufeinanderfolgende [Step](../glossary/step.md)s ohne Modus- und Memory-Wechsel müssen ein identisches Präfix erzeugen. Das gehört in die CI, nicht in ein Dashboard.
3. **Modelle pinnen — und Endpoint und Quantisierung pinnen oder protokollieren.** Aufgelöste Versionen, keine `latest`-Aliase, sonst verschiebt ein Anbieter-Rollout die Kosten unbemerkt; bei Aggregatoren gilt dieselbe Regel eine Ebene tiefer (`servedEndpoint`, `servedQuantization`).
4. **Werkzeugkataloge deterministisch serialisieren.** Feste Sortierung, feste Key-Reihenfolge, stabile Beschreibungen. Ein Katalog, der pro Prozessstart anders serialisiert, macht Caching unmöglich.
5. **Mandantendaten hinter die Grenze.** Steht eine Nutzer-ID im Präfix, ist der Cache pro Nutzer statt pro Anwendung — die Trefferquote bricht mit der Nutzerzahl ein.
6. **Mindestlänge prüfen, bevor optimiert wird.** Unterhalb der Schwelle passiert nichts und niemand meldet es. Ein Präfix knapp unter der Grenze lohnt sich eher zu verlängern als zu kürzen.
7. **Parallelität beachten.** Ein Eintrag steht erst zur Verfügung, wenn die erste Antwort begonnen hat. Ein Fan-out von zwanzig gleichzeitigen Anfragen erzeugt zwanzig Writes.
8. **Token sparen und Cache halten sind zwei Ziele.** Ein Prompt um 10 % zu kürzen und dabei die Grenze zu verschieben, verteuert den Betrieb. Erst die Grenze festziehen, dann hinter der Grenze kürzen.
9. **Affinität ist Architektur, nicht Konfiguration.** Der Affinitätsschlüssel lebt am [Thread](../glossary/thread.md) und wird von der Runtime geführt — er ist kein Request-Parameter, den ein Aufruf nach Belieben setzt ([D-063](../decisions/D-063-affinitaetsschluessel-am-thread.md)).
