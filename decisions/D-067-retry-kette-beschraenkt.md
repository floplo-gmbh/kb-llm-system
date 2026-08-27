---
id: decision:D-067-retry-kette-beschraenkt
type: decision
title: Die Retry-Kette ist beschränkt, sichtbar und baumweit verrechnet
description: Die Retry-Kette ist beschränkt, sichtbar und baumweit verrechnet
tags: [entscheidung]
relations:
- predicate: part_of
  target: bundle:llm-system
- predicate: specified_in
  target: blueprint:kap-04
- predicate: depends_on
  target: decision:D-066-wartezeit-an-limitern
- predicate: depends_on
  target: decision:D-057-delegationsbaum-budget
- predicate: depends_on
  target: decision:D-004-schema-strategiekette
- predicate: taught_in
  target: guide:schritt-03
status: stable
generated: { by: claude/opus-5, at: 2026-08-24 00:00:00+00:00 }
---

# D-067 — Die Retry-Kette ist beschränkt, sichtbar und baumweit verrechnet

## Kontext

Der Retry-Wrapper wird an sieben Stellen des Bundles referenziert — Kap. 4 (Fehlertaxonomie), Kap. 7 (Retry-Ebenen), [D-055](./D-055-concurrency-kappe-pro-modell.md) (429-Verhalten), [D-064](./D-064-routing-policy-pro-einsatzzweck.md) (Pin ohne [Endpoint](../glossary/endpoint.md) durchläuft die Kette nicht), [D-041](./D-041-inspector-sichtbarkeitsstufen.md) (Stufe 2 zeigt Versuche) und zweimal im Guide. **Kein normativer Knoten sagt, dass die Kette beschränkt ist.**

Die vorhandenen Limits fangen das nicht auf: `maxSteps` zählt [Steps](../glossary/step.md), Retries sind aber [Calls](../glossary/call.md) innerhalb eines Steps. Das Kostenbudget greift nicht, weil ein 429 oder ein Verbindungsabbruch nichts kostet. Übrig bleibt der Timeout als einziger Backstop — und der wird durch [D-066](./D-066-wartezeit-an-limitern.md) für Backoff-Pausen gerade entschärft. Ohne diesen ADR wäre die Kette nach P1 unbeschränkt.

Die Schranke *existiert* in jeder vernünftigen Implementierung; sie steht nur an der falschen Stelle. Guide-Schritt 3 fordert sie als Konformitätscheck („Backoff + maxAttempts konfigurierbar"). Ein abgeleitetes System kann einen didaktischen Check nicht referenzieren.

## Alternativen

1. **Weiter offen lassen.** Jede Umsetzung erfindet die Schranke neu; der Plan kann sie nicht zusichern und ein Portal nicht darauf bauen.
2. **Zahlen normieren** (z. B. „drei Versuche, exponentiell"). Verletzt die Trennung: Ein [Provider](../glossary/provider.md) mit großzügigen Limits und einer mit engen brauchen verschiedene Kurven.
3. **Den Mindestvertrag normieren, die Zahlen an den Host geben** — dieselbe Figur wie beim Reconnect-Mindestvertrag in Kap. 11 und bei der Suspend-Frist in [D-065](./D-065-zeitbasis-und-suspend-frist.md).

## Entscheidung

Variante 3. Normiert ist:

1. **Die Kette ist endlich.** Ein `TransientError` wird eine beschränkte Zahl von Malen wiederholt; danach verlässt der Fehler L1 unverändert nach oben. Zahl, Backoff-Kurve und Jitter sind Host-Sache (Kap. 16 #51).
2. **Jeder Versuch ist ein eigener `LlmCall` mit inkrementiertem `attempt`.** Das steht bereits im Datenmodell (Kap. 5, verbindliche Modell-Entscheidung 2) und wird hier zur Regel für die Kette selbst: Es gibt keinen stillen Versuch.
3. **Ein `Retry-After` des Providers wird respektiert, wo er vorhanden ist.** Die Host-Politik darf ihn deckeln — ein Hinweis von zwanzig Minuten muss nicht befolgt werden —, aber nicht unterbieten. Wer früher wiederholt, als der Provider sagt, produziert den nächsten 429.
4. **Die Backoff-Pause ist Wartezeit im Sinne von [D-066](./D-066-wartezeit-an-limitern.md)** — sie zählt nicht als aktive Arbeitszeit. Sie wird dadurch nicht unbeschränkt: Die Kettenlänge ist die Grenze, nicht die Uhr.
5. **Verbrauch wird normal verbucht.** Ein Versuch, der Tokens erzeugt hat — etwa ein Timeout nach angefangenem Stream —, zählt mit seinen Tokens und Kosten gegen das Baum-Budget ([D-057](./D-057-delegationsbaum-budget.md)). Ein Versuch ohne Antwort kostet nichts und zählt nur gegen die Kettenlänge. Es gibt keine neue Zählgröße.
6. **`maxSteps` ist keine Schranke für die Call-Zahl.** Das war implizit wahr und ist jetzt ausdrücklich gesagt, damit niemand es für eine hält.
7. **Andere Ketten sind eigene Ketten.** Die Schema-Feedback-Kette (Kap. 4, Strategie 3) und die `resultSchema`-Kette ([D-069](./D-069-resultschema-verletzung.md)) sind ebenfalls beschränkt, aber nicht notwendig mit derselben Zahl. Ob der Host eine Zahl für alle drei führt oder drei, ist seine Entscheidung (Kap. 16 #51).

## Konsequenzen

- Positiv: „Das System wiederholt endlich oft" ist eine Zusage, auf die ein abgeleitetes System bauen kann — und die Voraussetzung dafür, dass die Warte-Frist aus D-066 eine Grenze ist und keine Schleife.
- Positiv: Die Kosten eines Fehlschlags sind abschätzbar: Kettenlänge × Preis des teuersten Teilversuchs, nach oben durch das Baum-Budget gedeckelt.
- Negativ: Der Host muss eine Zahl mehr entscheiden — genauer: er muss die Zahl, die er ohnehin gesetzt hätte, jetzt aufschreiben.
- Grenze: Der ADR sagt nichts darüber, *wann* wiederholt werden sollte. Die Fehlerklasse entscheidet das weiterhin allein (Kap. 4).
