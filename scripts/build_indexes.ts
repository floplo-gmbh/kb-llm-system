#!/usr/bin/env -S deno run --allow-read --allow-write
/**
 * Erzeugt `index.md` je Verzeichnis und den Root-Index (mit `okf_version`).
 * Quelle der Einträge: `title` + `description` aus dem Frontmatter (OKF v0.2 §8).
 *
 * `log.md` wird nicht angefasst — die Änderungshistorie ist handgepflegt.
 *
 * Aufruf:  deno run --allow-read --allow-write scripts/build_indexes.ts [--check]
 * `--check` schreibt nichts und endet mit Exit-Code 1, sobald eine Indexdatei
 * vom erzeugten Stand abweicht (CI-tauglich).
 */

const BUNDLE_ROOT = new URL("..", import.meta.url).pathname;

type Section = { dir: string; heading: string; skip?: string[]; footer?: string };

const SECTIONS: Section[] = [
  { dir: "glossary", heading: "Glossar — Was bedeutet X?" },
  { dir: "concepts", heading: "Konzepte — Wie funktioniert X?" },
  {
    dir: "decisions",
    heading: "Entscheidungen — Warum X statt Y?",
    footer:
      "> **D-026 ist nicht vergeben.** ADR-Nummern sind eindeutige Kennungen, keine lückenlose Folge — eine fehlende Nummer bedeutet nicht, dass ein Knoten entfernt wurde. Kein Knoten des Bundles verweist auf D-026.",
  },
  { dir: "blueprint", heading: "Blueprint — Kapitel", skip: ["00-index.md"] },
  { dir: "reference", heading: "Referenz — Wie lautet die Spezifikation?" },
  { dir: "examples", heading: "Beispiele — Wie sieht es real aus?" },
];

const RESERVED = new Set(["index.md", "log.md"]);

const NUMBER_WORDS = [
  "null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht",
  "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn",
  "sechzehn", "siebzehn", "achtzehn", "neunzehn", "zwanzig",
];

const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n);

type Meta = { title: string; description: string; status: string };

/**
 * Liest die drei Skalare, die ein Indexeintrag braucht. Bewusst kein
 * YAML-Parser: gebraucht werden nur Top-Level-Skalare, und eine
 * Zusatz-Abhängigkeit für drei Felder wäre ein schlechter Tausch.
 * Eingerückte Folgezeilen eines Skalars werden gefaltet (`description:`
 * darf über mehrere Zeilen laufen), Blockstrukturen ignoriert.
 */
function readMeta(path: string, fallbackTitle: string): Meta {
  const text = Deno.readTextFileSync(path);
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  const fields = new Map<string, string>();
  if (match) {
    let current: string | null = null;
    for (const line of match[1].split("\n")) {
      const keyed = /^([A-Za-z_][\w-]*):\s?(.*)$/.exec(line);
      if (keyed) {
        current = keyed[1];
        fields.set(current, keyed[2].trim());
        continue;
      }
      const isFoldedContinuation = /^\s+\S/.test(line) && !/^\s*[-#]/.test(line);
      if (current && isFoldedContinuation && fields.get(current) !== "") {
        fields.set(current, `${fields.get(current)} ${line.trim()}`);
      } else {
        current = null;
      }
    }
  }
  // YAML-Quoting so weit auflösen, wie Frontmatter es hier benutzt:
  // einfache Anführungszeichen verdoppeln ein Apostroph, doppelte escapen mit \.
  const unquote = (raw: string | undefined) => {
    const value = (raw ?? "").trim();
    if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
      return value.slice(1, -1).replaceAll("''", "'");
    }
    if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
      return value.slice(1, -1).replaceAll('\\"', '"').replaceAll("\\\\", "\\");
    }
    return value;
  };
  return {
    title: unquote(fields.get("title")) || fallbackTitle,
    description: unquote(fields.get("description")),
    status: unquote(fields.get("status")) || "stable",
  };
}

function markdownFiles(dir: string, skip: string[] = []): string[] {
  const names: string[] = [];
  for (const entry of Deno.readDirSync(`${BUNDLE_ROOT}${dir}`)) {
    if (!entry.isFile || !entry.name.endsWith(".md")) continue;
    if (RESERVED.has(entry.name) || skip.includes(entry.name)) continue;
    names.push(entry.name);
  }
  return names.sort();
}

function row(dir: string, name: string, linkPrefix = ""): string {
  const meta = readMeta(`${BUNDLE_ROOT}${dir}/${name}`, name.slice(0, -3));
  const draft = meta.status === "draft" ? " *(Entwurf)*" : "";
  return `* [${meta.title}](${linkPrefix}${name}) - ${meta.description}${draft}`;
}

/** Wahlmodule sortieren numerisch: w2 vor w10, nicht alphabetisch. */
function moduleFiles(): string[] {
  const moduleNumber = (name: string) =>
    Number(/^w(\d+)/.exec(name)?.[1] ?? Number.MAX_SAFE_INTEGER);
  return markdownFiles("guide/module").sort(
    (a, b) => moduleNumber(a) - moduleNumber(b),
  );
}

function buildOutputs(): Map<string, string> {
  const out = new Map<string, string>();

  for (const section of SECTIONS) {
    const rows = markdownFiles(section.dir, section.skip)
      .map((name) => row(section.dir, name));
    const footer = section.footer ? `\n${section.footer}\n` : "";
    out.set(
      `${section.dir}/index.md`,
      `# ${section.heading}\n\n${rows.join("\n")}\n${footer}`,
    );
  }

  const steps = markdownFiles("guide");
  const modules = moduleFiles();
  const stepRows = steps.map((name) => row("guide", name));
  const moduleRows = modules.map((name) => row("guide/module", name, "module/"));

  out.set(
    "guide/index.md",
    `# Guide — Hauptpfad\n\n${stepRows.join("\n")}\n\n` +
      `# Guide — Wahlmodule\n\n${moduleRows.join("\n")}\n`,
  );
  out.set(
    "guide/module/index.md",
    `# Wahlmodule\n\n${moduleRows.join("\n").replaceAll("](module/", "](")}\n`,
  );

  // Die Zählungen im Root-Index werden abgeleitet, nicht gepflegt — sonst
  // altern sie beim nächsten neuen Kapitel oder Wahlmodul still.
  const chapters = markdownFiles("blueprint", ["00-index.md"]).length;
  const stepCount = steps.filter((n) => n.startsWith("schritt-")).length;

  out.set(
    "index.md",
    `---
okf_version: "0.2"
---

# LLM-System von Grund auf — Knowledge Bundle

* [README](README.md) - Einstieg, drei Lesewege, Konventionen des Bundles.
* [manifest.yaml](manifest.yaml) - Bundle-Metadaten, Wissensarten, Prädikat-Vokabular, Integritätsregeln.
* [Änderungshistorie](log.md) - chronologische Entwicklung von Bundle und Blueprint.

# Drei Lesewege

* [Ich will verstehen](concepts/) - Konzepte: Wie funktionieren die Mechanismen?
* [Ich will bauen](guide/) - Guide: ${numberWord(stepCount)} Schritte und ${numberWord(modules.length)} Wahlmodule mit Konformitätsprüfungen.
* [Ich will nachschlagen](blueprint/) - Blueprint: der normative Plan in ${chapters} Kapiteln.

# Verzeichnisse

* [glossary/](glossary/) - Begriffe: Was ist X?
* [concepts/](concepts/) - Konzepte: Wie funktioniert X?
* [decisions/](decisions/) - Entscheidungen im ADR-Stil: Warum X statt Y?
* [blueprint/](blueprint/) - Der normative Architekturplan, ein Kapitel je Datei.
* [guide/](guide/) - Die geführte Umsetzung, jeder Schritt lauffähig und prüfbar.
* [reference/](reference/) - Spezifikations-Artefakte: Datenmodell, Event-Katalog, Checklisten.
* [examples/](examples/) - Durchgespielte Szenarien und Vorlagen.
* [scripts/](scripts/) - Deterministische Integritätsprüfung des Bundles.
`,
  );

  return out;
}

function main() {
  const checkOnly = Deno.args.includes("--check");
  const outputs = buildOutputs();
  const changed: string[] = [];

  for (const [relative, content] of outputs) {
    const path = `${BUNDLE_ROOT}${relative}`;
    let previous: string | null = null;
    try {
      previous = Deno.readTextFileSync(path);
    } catch {
      previous = null;
    }
    if (previous === content) continue;
    changed.push(relative);
    if (!checkOnly) Deno.writeTextFileSync(path, content);
  }

  if (checkOnly) {
    if (changed.length === 0) {
      console.log(`PASS — ${outputs.size} Indexdateien aktuell`);
      return;
    }
    console.error(`FAIL — ${changed.length} Indexdatei(en) veraltet:`);
    for (const relative of changed) console.error(`  ${relative}`);
    console.error(
      "Erzeugen mit: deno run --allow-read --allow-write scripts/build_indexes.ts",
    );
    Deno.exit(1);
  }

  if (changed.length === 0) {
    console.log(`${outputs.size} Indexdateien geprüft, keine Änderung`);
    return;
  }
  console.log(`${outputs.size} Indexdateien erzeugt, ${changed.length} geändert:`);
  for (const relative of changed) console.log(`  ${relative}`);
}

main();
