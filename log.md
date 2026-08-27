# Änderungshistorie

## 2026-08-27

**Blueprint v2.10: Erhaltungspflicht der Kompaktierung, Telemetrie-Standardvokabular**

* **Creation**: [D-070](decisions/D-070-erhaltungspflicht-kompaktierung.md) trennt Schutzzone (wird nicht angefasst) von Erhaltungspflicht (muss in der Zusammenfassung stehen) — der Stand der laufenden Aufgabe fällt unter das Zweite, und laufverkritischer Zustand gehört ins Working Memory oder in Artefakte statt ausschließlich in die Historie. [D-071](decisions/D-071-telemetrie-standardvokabular.md) normiert die Telemetrie-Projektion auf die OpenTelemetry-GenAI-Konventionen: Standardschlüssel, wo die Konvention den Sachverhalt abdeckt, Eigenvokabular unter genau einem host-eigenen Präfix, Konventionsstand (Commit plus Datum) aufgezeichnet und zur Laufzeit auslesbar. [D-072](decisions/D-072-telemetrie-ohne-inhalte.md) hält Inhalte aus der Telemetrie heraus — Referenzen auf den Payload-Speicher statt Payloads am Span; die Stufe-3-Berechtigung wandert nicht mit. Neuer Referenzknoten [OTel-GenAI-Vokabular](reference/otel-genai-vokabular.md) (Span-Zuschnitt, Feldabbildung, Eigenvokabular-Liste, Konventionsstand) und neuer Begriff [Telemetrie](glossary/telemetrie.md). Kap. 16 wächst auf 56 Fragen.
* **Update**: Kap. 8 ersetzt die pauschale Unantastbarkeit durch das Begriffspaar Schutzzone/Erhaltungspflicht; Kap. 5 bekommt den Block „Telemetrie" (Projektion, kein zweiter Datenpfad) und den dritten Konsumenten im Decision Log. Neue Konformitätsprüfungen W2.8/W2.9 (Erhaltungspflicht im Compactor-Auftrag, Fortsetzung nach Kompaktierung) und W15.20–W15.25 (Namensraum-Disziplin, Inhaltsverbot, auslesbarer Konventionsstand, keine synthetisierte `gen_ai.conversation.id`, keine Dauer-Metrik für suspendierte Runs).

## 2026-08-24

**Blueprint v2.9: Wartezeit, Retry-Kette, Kontextbudget**

* **Creation**: [D-066](decisions/D-066-wartezeit-an-limitern.md) vervollständigt die Zeitbasis — Wartezeit an einem Limiter zählt nicht als Arbeit, Einreihen hat eine Frist, Aufgeben ist ein `TransientError`. [D-067](decisions/D-067-retry-kette-beschraenkt.md) normiert, dass die Retry-Kette endlich, sichtbar und baumweit verrechnet ist (Voraussetzung dafür, dass die Warte-Frist eine Grenze ist und keine Schleife). [D-068](decisions/D-068-kontextbudget-konservativer-endpoint.md) schließt das Kontextbudget an die Endpoint-Ebene an: gerechnet wird gegen die kleinste `contextLength` der zulässigen Endpoints. [D-069](decisions/D-069-resultschema-verletzung.md) definiert den Bruch: beschränkte Feedback-Kette, danach `FAILED(code=result_schema_invalid)`; ein Delegate liefert nie das ungültige Ergebnis.
* **Update**: Fan-out-Asymmetrie ausgeschrieben (kein Default, anders als bei der Tiefe). Idempotenz-Key-Stabilität und Resume-Berechtigung aus dem Guide in Kap. 7 gehoben. Kap. 16 wächst auf 54 Fragen. Der Richtwert 70 % verlässt den normativen Text.

## 2026-08-23

**Nachtrag: Allquantor in manifest.yaml**

Die Bundle-Beschreibung behauptete weiterhin, jeder Suspend setze eine Frist. Auf „Warten hat eine Frist" umformuliert — die Aussage bleibt mit der Ausnahme aus D-061 wahr, weil ein propagierter Suspend eine Frist hat, sie nur nicht selbst führt.

## 2026-08-23

**Nachtrag zu Patch 03: Allquantoren**

Drei Stellen behaupteten weiterhin, jeder Suspend setze eine Frist (Kap. 7, concepts/suspend-resume, Guide Schritt 9). Nachgezogen; die Ausnahme `awaiting_child_input` ist jetzt überall genannt.

## 2026-08-23

**Präzisierung: Frist bei propagiertem Suspend**

Kollision zwischen D-061 (Suspend propagiert bis zur Wurzel) und D-065 (jeder Suspend setzt eine
Frist) aufgelöst: `awaiting_child_input` setzt keine eigene Frist, sondern liest die des über
`waitingRunId` benannten Runs. Überfällig ist im Baum immer genau ein Run. Kein neuer ADR —
Präzisierung an D-061, D-065, Kap. 5 und Kap. 7, neue Prüfung W8.11.

## 2026-08-23

**Blueprint v2.9: Zeitbasis und Suspend-Frist**

* **Creation**: [D-065](decisions/D-065-zeitbasis-und-suspend-frist.md) normiert, dass der Run-Timeout aktive Arbeitszeit misst und dass jeder Suspend eine Frist setzt. Beide Hälften gehören zusammen — einzeln angewandt verschlechtert jede das Verhalten. Die V2-Vertagung der Frist-Durchsetzung wandert aus dem Guide in Kap. 7. Kap. 16 wächst auf 50 Fragen. Neue Run-Felder: `suspendedAt`, `suspendedMsTotal`, `suspendDueAt`.
* **Update**: Nachtrag zum Endpoint-Plan — `maxConcurrent`-Auflösung modusabhängig (Endpoint-Ebene nur bei `hard`, Limiter keyt dann auf `(ModelRef, Endpoint)`), Konformitätsprüfungen für die Endpoint-Invarianten (W15.16/17 Pflicht, W15.18/19), und der verletzte harte Pin bekommt einen Adressaten: `onViolation: report | fail` an der Routing-Policy, Bus-Event `call.routing_violation`.

**Blueprint v2.8: Endpoint-Ebene**

* **Creation**: Drei ADRs normieren die dritte Adressierungsebene unterhalb von Provider und ModelRef: [D-062](decisions/D-062-served-endpoint-am-call.md) hält den beobachteten Endpoint am Call fest (`servedEndpoint`, `servedModelId`, `servedQuantization`, `providerGenerationId`, `routingMode` — unbekannt ist `null`, nicht geraten; ein verletzter harter Pin ist ein Befund), [D-063](decisions/D-063-affinitaetsschluessel-am-thread.md) führt Cache-Affinität über einen thread-stabilen, opaken Affinitätsschlüssel ein (Runtime führt ihn am Thread, der Adapter übersetzt), [D-064](decisions/D-064-routing-policy-pro-einsatzzweck.md) normiert die Routing-Policy pro Einsatzzweck (`none | sticky | hard`, Pin-Liste, Quantisierungsmenge — der Rest bleibt Passthrough). Neue Begriffe [Endpoint](glossary/endpoint.md) und [Quantization](glossary/quantization.md), neues Konzept [Cache-Affinität](concepts/endpoint-affinity.md). Neue Entity `LlmModelEndpoint`, `LlmPricing` bekommt `endpointSlug?` im Schlüssel (`null` = gilt für alle Endpoints), `AgentDefinition` das Feld `routingPolicy?`. Kap. 16 wächst auf 49 Fragen.
* **Update**: [Prompt Caching](reference/prompt-caching.md) deckt Aggregatoren ab — Router-Zeile in der Provider-Matrix, Sticky Routing, Quantisierung als eigene Achse, Abgrenzung Response-Caching, Endpoint-Hop-Rate als neue Kennzahl; `stale_after` neu gesetzt.

**Blueprint v2.7: Delegationsbaum**

* **Creation**: Fünf ADRs ([D-057](decisions/D-057-delegationsbaum-budget.md) bis [D-061](decisions/D-061-suspend-propagation.md)) normieren die Baum-Eigenschaften der Sub-Agent-Delegation: Budget baumweit statt pro Run, Tiefen-Default 1 mit Tool-Entzug am Limit, Abgrenzung von Handoff gegen Modus-Wechsel und Delegation, Untrusted-Vererbung durch Delegations-Tools, Suspend-Propagation bis zur Wurzel. Neuer Begriff [Delegation Tree](glossary/delegation-tree.md). Kap. 16 wächst auf 46 Fragen. Verworfen: Peer-Kommunikation zwischen Kind-Runs, Fork mit geteiltem Prompt-Cache.

Datei — Art der Änderung — Arbeitspaket (generierte `index.md`-Dateien ausgenommen):

| Datei | Art | Paket |
|---|---|---|
| `glossary/endpoint.md` | neu | AP-1 |
| `glossary/quantization.md` | neu | AP-1 |
| `glossary/provider.md`, `glossary/model-ref.md` | Satz + Link | AP-1 |
| `blueprint/02-glossar.md` | zwei Begriffszeilen + `defines`-Relationen | AP-1 |
| `guide/schritt-05-streaming.md`, `concepts/cooperative-cancellation.md` | B7-Link auf `endpoint.md` | AP-1 |
| `decisions/D-062-served-endpoint-am-call.md` | neu | AP-2 |
| `blueprint/05-audit-datenmodell.md` | `served*`-Felder am `LlmCall`, Modell-Entscheidung (6) | AP-2 |
| `blueprint/04-llm-invocation.md` | SPI-Pflicht 4 um Endpoint-Extraktion | AP-2 |
| `glossary/call.md`, `guide/schritt-03-modelle-fehler-geld.md`, `guide/module/w15-run-analyse.md` | Feld + Invarianten in Kurzform | AP-2 |
| `blueprint/05-audit-datenmodell.md` | `LlmModelEndpoint`, `endpointSlug?` im Pricing-Schlüssel, Modell-Entscheidung (7) | AP-3 |
| `blueprint/04-llm-invocation.md` | Capability-Prüfung bei Aggregatoren | AP-3 |
| `concepts/parameter-modell.md`, `concepts/provider-spi.md`, `guide/schritt-03-modelle-fehler-geld.md` | Auflösungsregel wortgleich, SPI-Pflichten 4/6 präzisiert | AP-3 |
| `concepts/endpoint-affinity.md`, `decisions/D-063-affinitaetsschluessel-am-thread.md` | neu | AP-4 |
| `glossary/thread.md`, `decisions/D-044-cache-grenze.md`, `blueprint/07-agent-runtime.md`, `blueprint/04-llm-invocation.md` | Affinitätsschlüssel am Thread, Adapter-Übersetzung | AP-4 |
| `decisions/D-064-routing-policy-pro-einsatzzweck.md` | neu | AP-5 |
| `blueprint/04-llm-invocation.md` | Routing-Policy-Bullet, Fehlertaxonomie, V2-Hinweis | AP-5 |
| `blueprint/05-audit-datenmodell.md`, `glossary/agent-definition.md`, `blueprint/07-agent-runtime.md`, `concepts/declarative-agent-seeding.md` | Feld `routingPolicy?` an allen vier Feldlisten | AP-5 |
| `concepts/parameter-modell.md` | minimaler Routing-Vertrag auf Stufe 1 | AP-5 |
| `reference/prompt-caching.md` | Endpoint-Dimension + Endpoint-Hop-Rate in den Kennzahlen | AP-6 |
| `decisions/D-048-abgeleitete-kennzahlen-default.md`, `guide/module/w15-run-analyse.md` | Endpoint-Hop-Rate im Default, Selektor `servedEndpoint` | AP-6 |
| `decisions/D-062-served-endpoint-am-call.md`, `blueprint/05-audit-datenmodell.md` | `LlmUsageDaily`-Frage als Host-Entscheidung markiert | AP-6 |
| `reference/prompt-caching.md` | Aggregator-Zeile, Sticky Routing, Quantisierung, Response-Caching-Abgrenzung, Betriebsregeln 3+9 | AP-7 |
| `blueprint/16-umsetzungs-checkliste.md` | #47–49 (Endpoint-Politik, Endpoint- und Preispflege, Affinitätsschlüssel) | AP-8 |
| `decisions/D-038-eval-gate-in-ci.md` | Auslöserliste um Endpoint-/Quantisierungswechsel | AP-8 |
| `blueprint/05-audit-datenmodell.md` | `servedEndpoint` als Compliance-Nachweis, Replay-Voraussetzung | AP-8 |
| `reference/umsetzungs-checkliste.md` | Titel 46 → 49 Fragen | AP-8 |

## 2026-08-22

**Parallelität als Default — und ein Konsistenz-Durchgang über das ganze Bundle**

* **Creation**: [D-056](decisions/D-056-parallelitaet-als-default.md) — die Tool-Calls einer Runde laufen nebenläufig, serialisiert wird nur bei Schreib-Schreib-Überschneidung. Der Tool-Deskriptor trägt dafür den Geltungsbereich `scope(args) → { reads, writes }` statt eines Flags: ein Aufruf deklariert, *was er anfasst*, nicht ob er sich nebenläufig wohlfühlt. Ergebnis-Messages gehen immer in der Eingangsreihenfolge der `tool_calls` zurück. `source: mcp` bleibt konservativ (`writes: [mcp:<serverKey>]`), weil die MCP-Spezifikation keinen Kanal für eine Nebenläufigkeits-Zusage kennt.
* **Creation**: [D-055](decisions/D-055-concurrency-kappe-pro-modell.md) — `maxConcurrent` als Limiter **an der Ressource**, nicht als Scheduler. Provider-Default in `endpointConfig`, optionaler Override je Modell, Auflösung → 1. Wer wartet, bleibt ein nebenläufiger Aufruf.
* **Update**: [D-035](decisions/D-035-parallelitaet-per-flag.md) auf `status: deprecated` mit Ablöse-Banner. Das Flag `parallelSafe` ist aus dem gesamten Bundle verschwunden; die Zahl der Verhaltens-Flags am Deskriptor bleibt bei **vier**.
* **Update**: Die Voraussetzungen von vier Wahlmodulen standen unter dem Schritt, ab dem ihre Pflicht-Checks überhaupt prüfbar sind — W2 und W3 brauchen die Step-Timeline (jetzt Schritt 8, W3.10 zusätzlich Schritt 9), W10 und W13 brauchen Tools (jetzt Schritt 7). Modultabelle, Abhängigkeitsgraph und die Freischalt-Hinweise in den Schritten 3, 6, 7 und 8 sind mitgezogen; W11.8 nennt jetzt W8 als Voraussetzung des Delegations-Tests.
* **Update**: `scripts/build_indexes.py` ist durch [`scripts/build_indexes.ts`](scripts/build_indexes.ts) ersetzt (Deno/TypeScript). Der alte Stand war unbenutzbar: ein absoluter `chdir` auf eine fremde Maschine, und er hätte `log.md` aus einem eingebetteten Literal mit Stand 2026-07-30 neu geschrieben. Die Neufassung leitet ihre Wurzel aus dem eigenen Modulpfad ab, lässt `log.md` unangetastet, **leitet die Zählungen im Root-Index ab** statt sie zu pflegen, und kennt `--check` für CI. Verifiziert: erzeugt alle neun Indexdateien byte-identisch zum geprüften Stand.
* **Update**: `scripts/check_bundle.py` ist ebenfalls nach Deno/TypeScript gezogen ([`scripts/check_bundle.ts`](scripts/check_bundle.ts)); der Python-Aufruf steht nicht mehr in README, Manifest und OKF-Konformitätsknoten. Dieselben Checks A1–A7 und B1–B8, gleicher Bericht (`189 Dateien, 179 IDs` / PASS).
* **Update**: Konsistenz-Durchgang über alle 189 Dateien. Aufgelöst: „Parallelität per Flag" in Kap. 15 und der Guide-Übersicht · die Kapitel-Zuordnungstabelle des Guides war ab Kapitel 14 um eins verschoben und ließ Kapitel 14 ganz aus · `SUSPENDED` stand in Kap. 7 unter den Terminal-Status, obwohl es der wartende Zustand ist · `LlmRequest` nannte nur `modelRef` statt `modelRef | tier` und machte Subject zur Pflicht, gegen [D-001](decisions/D-001-audit-im-vertrag.md) · „Prinzip 1" verwies auf das falsche Prinzip · der Tool-Deskriptor nannte `source: internal|mcp` statt `action|internal|mcp` und die Expositions-Flags ohne `uiOnly` · `AgentResourceFeedback` fehlte im Datenmodell in Kap. 5 · die L1-Typen `call.*` fehlten im kanonischen Event-Katalog · [D-031](decisions/D-031-progressive-offenlegung.md) sprach von zwei Ladestufen, [D-051](decisions/D-051-skill-format-offener-standard.md) von drei · interne Skills standen als flache `.md`-Dateien statt im Verzeichnisformat · die Glossar-Einträge [`system-prompt`](glossary/system-prompt.md), [`pricing`](glossary/pricing.md) und [`call`](glossary/call.md) hingen hinter D-044/D-049/D-050 zurück · Guide-Schritt 3 verbot ModelTiers, die W2/W3 brauchen · die Freischalt-Hinweise in Schritt 6 und 7 nannten nicht alle Module · Schritt 9 lehrte `requiresApproval` nur als Boolean, obwohl [D-034](decisions/D-034-approval-praedikat.md) ein fail-closed ausgewertetes Prädikat vorschreibt (neuer Check 9.9) · Zählungen: Checkliste 43 statt 20 Fragen, Chat-Funktionskatalog 41 statt 32, Blueprint 17 statt 16 Kapitel.

## 2026-08-09

**Blueprint v2.6 — der Rückkanal**

* **Creation**: Neues **Kapitel 14 — Verbesserungsschleife: Rückmeldung, Triage, Beleg**. Kapitel 4–13 beschreiben, wie Wissen in den Agenten hineinkommt; dieses beschreibt, wie es besser wird. Platziert nach den Adaptern, weil die Schleife die Oberflächen braucht, über die gemeldet wird. Vergleich, Umsetzungs-Checkliste und Gap-Analyse sind auf 15–17 gerückt; alle Kapitel-IDs, Dateilinks und Prosa-Verweise wurden mitgezogen (`log.md` bewusst nicht — ein Changelog beschreibt, was damals galt).
* **Creation**: [Verbesserungsschleife](concepts/improvement-loop.md), Begriff [Resource Feedback](glossary/resource-feedback.md), Wahlmodul [W16](guide/module/w16-verbesserungsschleife.md) mit 14 Konformitätsprüfungen.
* **Creation**: [D-053](decisions/D-053-feedback-als-action.md) — Rückmeldung ist **eine** Action mit drei Expositionen; Ziel ist Agent-Resource **plus Version**, Beleg ist der `runId`. Ohne Versionsbindung altert eine Meldung nicht mit ihrem Gegenstand; ohne `runId` ist sie eine Meinung. Selbsteinschätzung im laufenden Turn ist ausdrücklich kein Meldeweg — Frustrationssignale werden aus dem Verlauf abgeleitet.
* **Creation**: [D-054](decisions/D-054-aufloesung-statt-loeschung.md) — Meldungen werden aufgelöst, nicht gelöscht. Zustand und Begründung sind Pflicht, auch beim Verwerfen: eine gelöschte Meldung ist von einer nie erfassten nicht zu unterscheiden.
* **Creation**: Entity `AgentResourceFeedback` (Block 4, Modul Agent). Kein Cluster-Entity — Muster sind eine Abfrage über `(resourcePath, resourceVersion, category)`.
* **Update**: Checkliste um #38–#43 (Aufbewahrung, Evidenz-Strategie, Sichtbarkeit, Triage, Kategorien, Berechtigungen) auf 43 lückenlose Punkte; Kapitel 8 und W10 mit Gegenreferenz auf den Rückkanal; Guide-Übersicht um W16.

## 2026-08-08

**Konsolidierung — die Kapitel beschreiben den gültigen Stand, nicht ihre Entstehung**

* **Update**: Alle 16 Blueprint-Kapitel konsolidiert. Die 28 angehängten „Ergänzung vX"-Blöcke sind in den Abschnitt `Festgelegt` eingearbeitet, Inline-Versionsmarker aus dem normativen Text entfernt, `Verknüpfte Knoten` thematisch statt chronologisch gruppiert (Konzepte · Entscheidungen · Begriffe · Referenz · Im Guide).
* **Update**: Kapitel 5 und 10 von Hand neu gegliedert, weil sie am stärksten gewachsen waren. In Kapitel 10 stand die Sektionsreihenfolge aus v2.0 und v2.1 noch **vor** der gültigen Fassung, ausdrücklich als überholt markiert — beide Fassungen sind entfernt. Kapitel 5 ist jetzt nach Sachthemen gegliedert (Kette · Payloads · Kosten · Leseseite · Autorisierung).
* **Update**: `ActionExecution` als Zeile ins logische Datenmodell aufgenommen statt nur in der Prosa; die Enum-Werte von `modeSwitch` stehen wieder am `AgentDefinition`-Eintrag.
* **Update**: Kapitel 15 ist wieder **eine** Checkliste mit 37 lückenlos nummerierten Punkten statt fünf angewachsener Tabellen.
* **Creation**: Prüfung **B8** in `scripts/check_bundle.py` — Blueprint-Kapitel dürfen keine „Ergänzung vX"-Blöcke, keine Inline-Versionsmarker und keinen als überholt markierten Text enthalten. H1-Überschriften und Frontmatter sind ausgenommen, damit die Planversion weiter genannt werden darf. Gegen einen absichtlich eingefügten Block getestet.
* **Hinweis**: Die Chronologie steht in dieser Datei, die Begründungen in `decisions/` — die Kapitel brauchen sie nicht zu wiederholen.

**Blueprint v2.5 — Skill-Format als offener Standard**

* **Creation**: Referenz [Agent Skills — Format](reference/agent-skills-format.md) — Verzeichnislayout, erlaubte Frontmatter-Schlüssel, harte Constraints und die drei Ladestufen des offenen Standards; mit `stale_after`, weil das Ökosystem schnell wächst.
* **Creation**: [D-051](decisions/D-051-skill-format-offener-standard.md) — das Skill-Format ist der offene Standard, nicht ein eigenes. Bundle-eigene Angaben (`visibility`, `binding`, `modeKey`, `scope`) liegen unter `metadata`, weil der Standard zusätzliche Top-Level-Schlüssel zurückweist. Ein Skill-Verzeichnis ist ein **Pfadpräfix** über mehreren [Agent-Resources](glossary/agent-resource.md); `AgentResource` bleibt unverändert.
* **Creation**: [D-052](decisions/D-052-allowed-tools-verengt-nur.md) — `allowed-tools` wird als **vierte** Verengungsebene in die Formel aus Kap. 6 aufgenommen und kann den Werkzeugumfang nie erweitern. Fremde Skills sind zugelassen; die Verantwortung liegt beim Installierenden, was auf Organisations-Scope ausdrücklich nicht mehr trägt (Checkliste #37).
* **Update**: [Skill](glossary/skill.md) und [Progressive Offenlegung](concepts/progressive-disclosure.md) korrigiert — ein [Skill](glossary/skill.md) ist ein Verzeichnis, nicht eine Datei, und das Laden hat **drei** Stufen statt zwei: Metadaten immer, Körper bei Aktivierung, Beidateien auf Abruf.
* **Update**: Kapitel 6 (Formel um `Skill.allowedTools` erweitert, plus die Klarstellung, dass ein Skill deklariert und nichts erzwingt), Kapitel 8 (Skill-Verzeichnis als Pfadpräfix), Kapitel 10 (Ergänzung v2.5), Kapitel 15 (Checklistenpunkt 37), [W10](guide/module/w10-skills.md) um Format-Check und vier Pflichtprüfungen W10.18–W10.21.

## 2026-08-07

**Blueprint v2.4 — Kostenwahrheit und agent-erreichbares Audit**

* **Creation**: [Audit-Kette als Werkzeug der Entwickler-KI](concepts/audit-as-tooling.md) — die Kette hat zwei Konsumenten: den Menschen am [Run-Inspector](glossary/run-inspector.md) und die Entwickler-KI außerhalb der Anwendung. Leseoperationen sind [Actions](glossary/action.md) mit strukturierter Ausgabe, stabilen Selektoren und Kanal-Exposition per Flag ([D-047](decisions/D-047-audit-leseschnittstelle-agent.md)); abgeleitete Kennzahlen sind der Default, Rohpayload bleibt Stufe 3 und wird als untrusted gekennzeichnet ([D-048](decisions/D-048-abgeleitete-kennzahlen-default.md)). Neues Wahlmodul [W15](guide/module/w15-run-analyse.md).
* **Creation**: Cache-Klassen im [Call](glossary/call.md) statt Token-Summen ([D-049](decisions/D-049-cache-klassen-im-call.md)) — die Eingabeseite hat mit Prompt Caching drei Preisklassen; `inputTokens` als Summe rechnete systematisch und unsichtbar falsch. Invariante über die drei Klassen, `null` statt `0` für nicht gemeldete Werte, Read-/Write-Preise je TTL-Klasse am [Pricing](glossary/pricing.md)-Katalog.
* **Creation**: Berechnete und gemeldete Kosten getrennt ([D-050](decisions/D-050-kostenabgleich-provider.md)) — `costEstimated` trägt Budget-Limits, `costReported` ist die Wahrheit, der Drift ist eine Kennzahl und meldet den Preiskatalog, nicht den Run.
* **Creation**: Referenz [Prompt Caching](reference/prompt-caching.md) — Mechanik, Fachbegriffe, Provider-Matrix, Invalidierungstabelle und Break-even. Die Anbieter-Ebene, die [D-044](decisions/D-044-cache-grenze.md) bewusst ausklammert; mit `stale_after`, weil Anbieter-Details in Monaten veralten.
* **Update**: Kapitel 5 um Ergänzung v2.4 erweitert (Datenmodell, Leseseite, Prüfbarkeit); Kapitel 15 um Checklistenpunkte 34–36 (Analyse-Kanal, Kosten-Drift, Redaktion für Analyse).
* **Hinweis**: `scripts/build_indexes.py` ist defekt — es schreibt `log.md` aus einem eingebetteten Literal neu (Stand 2026-07-30) und würde jüngere Einträge verlieren; außerdem enthält es einen absoluten `chdir`. Die Indexdateien wurden für diesen Durchgang separat erzeugt.

## 2026-08-02

* **Creation**: Blueprint v2.3 — [Progressive Materialisierung](concepts/progressive-materialization.md): undurchsichtige Inputs zuerst billig beschreiben, Materialisierung wählt der [Agent](glossary/agent.md) situativ ([D-046](decisions/D-046-agent-entscheidet-verarbeitung.md)). Kapitel 9 und Wahlmodul W3 erweitert; Musterfamilie mit progressiver Offenlegung und Tool-Katalog-Skalierung verknüpft.
* **Fix**: Fehlgenerierung im Working Tree verworfen (Glossar-Links, Blueprint-v2.2-Modi, Allowlist/`term_de`/B6/B7 waren entfernt worden); D-043-Kollision vermieden — neue Entscheidung trägt D-046.

## 2026-07-30

**Audit und Verlinkungskonvention**

* **Update**: Glossarbegriffe werden im Fließtext durch **Markdown-Links** markiert (Erstnennung pro Knoten), nicht durch Backticks — die sind für Code-, Konfigurations- und CLI-Bezeichner belegt. 476 Links ergänzt; neue deterministische Prüfung **B7** (pluralfähig, mit Negativtest verifiziert).
* **Fix**: Der Defekt „welche Oberfläche eine Operation *aufrufen darf*" stand noch ein viertes Mal im Blueprint-Glossar (Kap. 2) und widersprach dort der neuen Invariante aus Kap. 6.
* **Fix**: Kapitel 10 nannte die Sektionsreihenfolge dreimal (v2.0, v2.1, v2.2), alle als normativ — die überholten Fassungen sind jetzt als solche markiert.
* **Fix**: `defaultModeKey` und `modeSwitch` fehlten im Begriff [Agent-Definition](glossary/agent-definition.md) und in Kap. 2; „Oberfläche" im Channel-Sinn an fünf Stellen nachgezogen; D-029 um die dritte Verengungsebene ergänzt; W10.1 auf katalogisierte Skills präzisiert; Kap. 16 um den v2.2-Abschnitt ergänzt; doppelte Überschriften in Kap. 14 und 16 entfernt.
* **Hinweis**: `Mode` bleibt englisches Lemma; die deutsche Prosa benutzt „Modus" (falscher Freund), die Zuordnung wird durch den Link auf die Erstnennung sichtbar. Regel im Manifest dokumentiert.

**Blueprint v2.2**

* **Update**: Blueprint v2.2 — [Modi](concepts/chat-modes.md) als exklusive, zustandslose Prompt-Sektion ([D-043](decisions/D-043-modus-als-prompt-sektion.md)), [Cache-Grenze](decisions/D-044-cache-grenze.md) in der Prompt Assembly, [User Specifications](glossary/user-specifications.md) als eigene Sektion mit Sperre des Instructions-Pfads in der Resource-Kaskade ([D-045](decisions/D-045-user-specifications.md)). Neue Sektionsreihenfolge in Kap. 10; Modus-Werkzeugumfang als normierte Formel in Kap. 6; aktiver Modus im Audit (Kap. 5) und im Run-Inspector.
* **Update**: Interne Skills nach zwei unabhängigen Achsen getrennt (intern/User-Org × global/modus-gebunden); ein `eager`-Flag wurde erwogen und verworfen, weil es die progressive Offenlegung und Check W10.1 bricht.
* **Creation**: Begriff [Channel](glossary/channel.md) — der Weg, über den eine Action ausgelöst wird; löst die Doppelbedeutung von „Oberfläche" (Auslöseweg vs. Frontend) auf. [Caller](glossary/caller.md) ist derselbe Wert als Auditfeld.
* **Update**: Invariante *Katalog-Sichtbarkeit ersetzt nie die Autorisierung* in Kap. 6, plus Trennung der Exposure Flags in Katalog- und Zugangs-Flags. Der Glossar-Defekt „welche Oberfläche eine Operation aufrufen darf" ist korrigiert; REST übersetzt nicht-exponiert als `404`, unberechtigt als `403` (Checks W9.11/W9.12).
* **Update**: Glossar-Lemmata auf Englisch umgestellt, deutsche Entsprechung als Pflichtfeld `term_de` mit deterministischer Prüfung **B6**; `konversationshistorie` → `conversation-history`.
* **Update**: Terminologie `Whitelist` → `Allowlist` vollständig vollzogen, inklusive der Datenmodell-Feldnamen `toolAllowlist` / `uiAllowlist`.

## 2026-07-25
* **Update**: Migration auf [Open Knowledge Format v0.2](concepts/okf-conformance.md) — `status`-Vokabular, `description`, `tags`, `generated`, `sources`, `stale_after`, Index- und Log-Dateien, `okf_version` im Root-Index.
* **Creation**: [D-042](decisions/D-042-okf-v02-zielformat.md) — OKF v0.2 als Zielformat, typisierte Relationen als deklarierte Erweiterung.
* **Creation**: Funktionskatalog der Chat-Oberfläche, [Run-Inspector](glossary/run-inspector.md) mit drei Sichtbarkeitsstufen ([D-041](decisions/D-041-inspector-sichtbarkeitsstufen.md)) und Wahlmodul W14.
* **Update**: Blueprint v2.1 — Agent-/Menschen-Parität und Folgen: Action-Parität, Exposure Flags, Caller-Dimension im Audit, Skills mit progressiver Offenlegung, Agent-Resources mit Scope-Kaskade, Outbound-Interop, Tool-Katalog-Skalierung, Agent-Teams. Neue Wahlmodule W9 bis W13.

## 2026-07-11
* **Update**: Vollausarbeitung — Glossar, Konzepte, Entscheidungen im ADR-Stil, Guide-Schritte 3 bis 10, Wahlmodule W1 bis W8; Blueprint-Kapitel auf Verlinkung umgestellt.
* **Creation**: Deterministische Integritätsprüfung `scripts/check_bundle.py`.
* **Initialization**: Bundle-Skelett — Manifest, Verzeichnisstruktur, Blueprint-Kapitelsplit, Musterdateien je Wissensart.

## 2026-07-09
* **Creation**: Architektur-Blueprint v2.0 (16 Kapitel) und die ersten Schritte der geführten Umsetzungsserie.
