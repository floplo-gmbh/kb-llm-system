# Änderungshistorie

## 2026-08-02

* **Creation**: Blueprint v2.3 — [Progressive Materialisierung](concepts/progressive-materialization.md): undurchsichtige Inputs zuerst billig beschreiben, Materialisierung wählt der [Agent](glossary/agent.md) situativ ([D-046](decisions/D-046-agent-entscheidet-verarbeitung.md)). Kapitel 9 und Wahlmodul W3 erweitert; Musterfamilie mit progressiver Offenlegung und Tool-Katalog-Skalierung verknüpft.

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
