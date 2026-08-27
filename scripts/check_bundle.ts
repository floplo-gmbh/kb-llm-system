#!/usr/bin/env -S deno run --allow-read --allow-run=git
/**
 * Integritäts- und Konformitätsprüfung des Knowledge Bundles.
 *
 * Deterministisch, CI-tauglich. Exit-Code 0 = alles PASS, 1 = Befunde.
 *
 * Teil A — OKF v0.2 Konformität (Spec §11):
 *   A1. Jede nicht reservierte .md-Datei hat parsebares YAML-Frontmatter
 *   A2. Jedes Frontmatter hat ein nicht-leeres `type`
 *   A3. Reservierte Namen: index.md ohne Frontmatter (Ausnahme: Root mit okf_version),
 *       log.md mit ISO-Datums-Überschriften
 *   A4. `status` nur aus {draft, stable, deprecated}
 *   A5. `generated` trägt `by`; Actor-Konvention <producer>/<version> | human:<id> | process:<id> | org:<id>
 *   A6. `sources[].resource` vorhanden; `stale_after` als YYYY-MM-DD
 *   A7. Root-index.md deklariert okf_version
 *
 * Teil B — bundle-eigene Erweiterungen (siehe concepts/okf-conformance.md):
 *   B1. Jede `id` ist bundle-weit einmalig
 *   B2. id-Prefix passt zum Verzeichnis
 *   B3. Jede relation.target zeigt auf eine existierende id
 *   B4. Keine toten relativen Markdown-Links
 *   B5. `description` vorhanden (OKF-empfohlen, hier Pflicht — speist index.md)
 *   B6. Jeder Knoten mit `type: term` trägt ein nicht-leeres `term_de`
 *   B7. Nennt ein Knoten einen Glossarbegriff im Fließtext, verlinkt er ihn auch
 *   B8. Keine Versions-Akkretion im normativen Blueprint-Text
 *   B9. `generated.at` deckt sich mit dem letzten Nicht-Bulk-Commit (braucht git)
 *   B10. Jedes Frontmatter-Feld ist in concepts/okf-conformance.md dokumentiert
 */

import { parse as parseYaml } from "jsr:@std/yaml@1";

const BUNDLE_ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const EXTERNAL_IDS = new Set(["bundle:llm-system"]);
const PREFIX_DIR: Record<string, string> = {
  "term:": "glossary",
  "concept:": "concepts",
  "decision:": "decisions",
  "blueprint:": "blueprint",
  "guide:": "guide",
  "reference:": "reference",
  "example:": "examples",
  "bundle:": ".",
};
const RESERVED = new Set(["index.md", "log.md"]);
const STATUS_OK = new Set(["draft", "stable", "deprecated"]);
const ACTOR_RE = /^(human:|process:|org:)\S+$|^[\w.-]+\/[\w.-]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const LINK_RE = /\]\((?!https?:\/\/|#|mailto:)([^)\s]+?)(#[^)\s]*)?\)/g;
const FM_RE = /^---\n([\s\S]*?)\n---\n/;
const SKIP_DIRS = new Set([".git", "scripts", "node_modules"]);

const errors: string[] = [];
const ids = new Map<string, string>();

function basename(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

function dirname(path: string): string {
  const i = path.lastIndexOf("/");
  return i <= 0 ? "." : path.slice(0, i);
}

function normalize(path: string): string {
  const parts: string[] = [];
  const abs = path.startsWith("/");
  for (const seg of path.split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      parts.pop();
      continue;
    }
    parts.push(seg);
  }
  const joined = parts.join("/");
  if (abs) return `/${joined}`;
  return joined || ".";
}

function join(a: string, b: string): string {
  if (b.startsWith("/")) return normalize(b);
  return normalize(`${a.replace(/\/$/, "")}/${b}`);
}

function rel(path: string): string {
  return path.slice(BUNDLE_ROOT.length + 1);
}

function exists(path: string): boolean {
  try {
    Deno.statSync(path);
    return true;
  } catch {
    return false;
  }
}

function collectMarkdown(dir: string): string[] {
  const out: string[] = [];
  const walk = (current: string) => {
    for (const entry of Deno.readDirSync(current)) {
      if (entry.isDirectory) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walk(join(current, entry.name));
      } else if (entry.isFile && entry.name.endsWith(".md")) {
        out.push(join(current, entry.name));
      }
    }
  };
  walk(dir);
  return out.sort();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    // YAML-Timestamps nicht über toISOString (Zeitzone verschiebt das Datum).
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return value == null ? "" : String(value);
}

function truthy(value: unknown): boolean {
  if (value == null || value === false || value === 0) return false;
  if (typeof value === "string") return value.trim() !== "";
  return true;
}

type FmResult =
  | { ok: true; fm: Record<string, unknown>; match: RegExpExecArray }
  | { ok: false; error: string; match: RegExpExecArray }
  | { ok: false; error: null; match: null };

function loadFrontmatter(text: string): FmResult {
  const match = FM_RE.exec(text);
  if (!match) return { ok: false, error: null, match: null };
  try {
    // failsafe: Datumsfelder bleiben Strings — sonst würde ein Timestamp
    // in JS zur Date und die YYYY-MM-DD-Prüfung zerlegen.
    const parsed = parseYaml(match[1], { schema: "failsafe" });
    const fm = isRecord(parsed) ? parsed : {};
    return { ok: true, fm, match };
  } catch (err) {
    return { ok: false, error: String(err), match };
  }
}

function splitMax(text: string, sep: string, maxsplit: number): string[] {
  const parts: string[] = [];
  let rest = text;
  for (let i = 0; i < maxsplit; i++) {
    const idx = rest.indexOf(sep);
    if (idx < 0) break;
    parts.push(rest.slice(0, idx));
    rest = rest.slice(idx + sep.length);
  }
  parts.push(rest);
  return parts;
}

const files = collectMarkdown(BUNDLE_ROOT);

// ---------- Pass 1: Frontmatter, IDs, OKF-Felder ----------
for (const path of files) {
  const r = rel(path);
  const base = basename(path);
  const text = Deno.readTextFileSync(path);
  const loaded = loadFrontmatter(text);

  if (RESERVED.has(base)) {
    if (base === "index.md") {
      if (r === "index.md") {
        if (!loaded.match) {
          errors.push(`[A7] ${r}: Root-index.md muss okf_version deklarieren`);
        } else if (loaded.ok) {
          if (!truthy(loaded.fm.okf_version)) {
            errors.push(`[A7] ${r}: okf_version fehlt`);
          }
          const extra = Object.keys(loaded.fm).filter((k) => k !== "okf_version");
          if (extra.length > 0) {
            errors.push(`[A3] ${r}: Root-index.md darf nur okf_version tragen`);
          }
        } else {
          errors.push(`[A1] ${r}: YAML-Fehler: ${loaded.error}`);
        }
      } else if (loaded.match) {
        errors.push(`[A3] ${r}: index.md darf kein Frontmatter tragen (Spec §8)`);
      }
    } else {
      for (const heading of text.matchAll(/^## (.+)$/gm)) {
        if (!DATE_RE.test(heading[1].trim())) {
          errors.push(`[A3] ${r}: Log-Ueberschrift '${heading[1]}' ist kein ISO-Datum`);
        }
      }
    }
    continue;
  }

  if (!loaded.match) {
    errors.push(`[A1] ${r}: kein Frontmatter`);
    continue;
  }
  if (!loaded.ok) {
    errors.push(`[A1] ${r}: YAML-Fehler: ${loaded.error}`);
    continue;
  }
  const fm = loaded.fm;

  if (!truthy(fm.type)) errors.push(`[A2] ${r}: type fehlt oder leer`);
  if (!truthy(fm.description)) errors.push(`[B5] ${r}: description fehlt`);
  if (!truthy(fm.title) && !truthy(fm.titel)) errors.push(`[B5] ${r}: title fehlt`);

  if (fm.type === "term" && asString(fm.term_de).trim() === "") {
    errors.push(
      `[B6] ${r}: term_de fehlt (englisches Lemma fuehrt, deutsche Entsprechung ist Pflicht)`,
    );
  }

  if (fm.status != null && !STATUS_OK.has(asString(fm.status))) {
    errors.push(`[A4] ${r}: status '${fm.status}' nicht in ${[...STATUS_OK].sort().join(",")}`);
  }

  if (fm.generated != null) {
    if (!isRecord(fm.generated) || !truthy(fm.generated.by)) {
      errors.push(`[A5] ${r}: generated.by fehlt`);
    } else if (!ACTOR_RE.test(asString(fm.generated.by))) {
      errors.push(`[A5] ${r}: generated.by '${fm.generated.by}' verletzt die Actor-Konvention`);
    }
  }

  if (fm.verified != null) {
    const entries = Array.isArray(fm.verified) ? fm.verified : [fm.verified];
    for (const entry of entries) {
      if (!isRecord(entry) || !truthy(entry.by) || !truthy(entry.at)) {
        errors.push(`[A5] ${r}: verified-Eintrag braucht by und at`);
      } else if (!ACTOR_RE.test(asString(entry.by))) {
        errors.push(`[A5] ${r}: verified.by '${entry.by}' verletzt die Actor-Konvention`);
      }
    }
  }

  const sources = Array.isArray(fm.sources) ? fm.sources : [];
  for (const source of sources) {
    if (!isRecord(source) || !truthy(source.resource)) {
      errors.push(`[A6] ${r}: sources-Eintrag ohne resource`);
    }
    if (isRecord(source) && source.last_modified && !DATE_RE.test(asString(source.last_modified))) {
      errors.push(
        `[A6] ${r}: sources.last_modified '${source.last_modified}' ist kein YYYY-MM-DD`,
      );
    }
  }

  if (fm.stale_after && !DATE_RE.test(asString(fm.stale_after))) {
    errors.push(`[A6] ${r}: stale_after '${fm.stale_after}' ist kein YYYY-MM-DD`);
  }

  const fid = asString(fm.id);
  if (!fid) {
    errors.push(`[B1] ${r}: id fehlt`);
    continue;
  }
  if (ids.has(fid)) {
    errors.push(`[B1] DUPLIKAT ${fid}: ${r} und ${rel(ids.get(fid)!)}`);
  }
  ids.set(fid, path);
  const want = PREFIX_DIR[`${fid.split(":")[0]}:`];
  if (want && want !== "." && !r.startsWith(`${want}/`)) {
    errors.push(`[B2] ${r}: id-Prefix erwartet Verzeichnis '${want}/'`);
  }
}

// ---------- Pass 2: Relationen und Links ----------
for (const path of files) {
  const r = rel(path);
  const text = Deno.readTextFileSync(path);
  const loaded = loadFrontmatter(text);
  const body = loaded.match ? text.slice(loaded.match[0].length) : text;
  if (loaded.ok && !RESERVED.has(basename(path))) {
    const relations = Array.isArray(loaded.fm.relations) ? loaded.fm.relations : [];
    for (const relation of relations) {
      if (!isRecord(relation)) continue;
      const target = asString(relation.target);
      if (target && !ids.has(target) && !EXTERNAL_IDS.has(target)) {
        errors.push(`[B3] ${r}: relation.target '${target}' existiert nicht`);
      }
    }
  }
  for (const match of body.matchAll(LINK_RE)) {
    const target = normalize(join(dirname(path), match[1]));
    if (!exists(target)) {
      errors.push(`[B4] ${r}: toter Link '${match[1]}'`);
    }
  }
}

// ---------- B7: Glossarbegriffe im Fließtext sind verlinkt ----------
function protectedSpans(body: string): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  for (const m of body.matchAll(/```[\s\S]*?```/g)) {
    if (m.index != null) spans.push([m.index, m.index + m[0].length]);
  }
  for (const rx of [/`[^`\n]*`/g, /\[[^\]]*\]\([^)]*\)/g, /^#{1,6} .*$/gm]) {
    rx.lastIndex = 0;
    for (const m of body.matchAll(rx)) {
      if (m.index != null) spans.push([m.index, m.index + m[0].length]);
    }
  }
  return spans;
}

function uncovered(index: number, spans: Array<[number, number]>): boolean {
  return !spans.some(([a, b]) => a <= index && index < b);
}

const termForms = new Map<string, Set<string>>();
for (const entry of Deno.readDirSync(join(BUNDLE_ROOT, "glossary"))) {
  if (!entry.isFile || !entry.name.endsWith(".md") || entry.name === "index.md") continue;
  const tpath = join(join(BUNDLE_ROOT, "glossary"), entry.name);
  const loaded = loadFrontmatter(Deno.readTextFileSync(tpath));
  if (!loaded.ok) continue;
  const title = asString(loaded.fm.title);
  const forms = new Set<string>();
  if (title) forms.add(title);
  if (title && !title.endsWith("s")) forms.add(`${title}s`);
  if (title === "Mode") {
    forms.add("Modus");
    forms.add("Modi");
  }
  termForms.set(tpath, forms);
}

for (const path of files) {
  if (RESERVED.has(basename(path)) || basename(path) === "README.md") continue;
  const text = Deno.readTextFileSync(path);
  const loaded = loadFrontmatter(text);
  if (!loaded.match) continue;
  const body = text.slice(loaded.match[0].length);
  const spans = protectedSpans(body);
  const linked = new Set<string>();
  for (const m of body.matchAll(/\]\(([^)#\s]+)\)/g)) {
    const href = m[1];
    if (href.startsWith("http") || href.startsWith("mailto")) continue;
    linked.add(normalize(join(dirname(path) || ".", href)));
  }
  for (const [tpath, forms] of termForms) {
    if (normalize(tpath) === normalize(path)) continue;
    if (linked.has(normalize(tpath))) continue;
    for (const form of forms) {
      const rx = new RegExp(`(?<![\\w-])${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, "g");
      let hit = false;
      for (const m of body.matchAll(rx)) {
        if (m.index != null && uncovered(m.index, spans)) {
          hit = true;
          break;
        }
      }
      if (hit) {
        errors.push(
          `[B7] ${rel(path)}: Glossarbegriff '${form}' genannt, aber nicht verlinkt (${basename(tpath)})`,
        );
        break;
      }
    }
  }
}

// ---------- B8: keine Versions-Akkretion im normativen Text ----------
const ACCRETION: Array<[RegExp, string]> = [
  [
    /^#{2,6}\s*Erg(ä|ae)nzung\s+v[0-9]/gim,
    "angehaengter 'Ergaenzung vX'-Block - in den Abschnitt 'Festgelegt' einarbeiten",
  ],
  [/\(v[0-9]+\.[0-9]+\)(?!\s*$)/, "Inline-Versionsmarker '(vX.Y)' im Fliesstext"],
  [/(ü|ue)berholt durch v[0-9]/i, "als ueberholt markierter Text steht noch im Kapitel"],
];

for (const path of files) {
  const r = rel(path);
  if (!r.startsWith("blueprint/")) continue;
  const raw = Deno.readTextFileSync(path);
  let body = splitMax(raw, "\n---\n", 2).at(-1) ?? raw;
  body = body.replace(/^# .*$/gm, "");
  for (const [rx, msg] of ACCRETION) {
    rx.lastIndex = 0;
    if (rx.test(body)) errors.push(`[B8] ${r}: ${msg}`);
  }
}

// ---------- B9: generated.at deckt sich mit der Versionsverwaltung ----------
// Läuft gegen das Git-Repository, nicht gegen den Sammel-Export: Weicht der
// letzte Nicht-Bulk-Commit einer Datei um mehr als B9_TOLERANCE_DAYS von
// generated.at ab, wurde vermutlich vergessen, das Datum nachzuziehen (D-073).
// - Die Toleranz liegt bei einer Woche, nicht bei einem Tag: Patch-Arbeit
//   läuft regelmäßig über mehrere Tage, bevor sie committed wird, und
//   generated.at trägt den Tag der inhaltlichen Änderung, nicht den des
//   Commits. Eine Tagestoleranz würde genau diese korrekten Daten ahnden —
//   ein Check mit Dauer-Fehlalarmen wird abgeschaltet. Die Zielklasse sind
//   vergessene Nachzieher über Wochen.
// - Bulk-Commits (Subject beginnt mit "[bulk]") sind Massen-Metadatenänderungen
//   ohne inhaltliche Aussage und werden übersprungen — sonst meldet der Check
//   nach jeder Feldentfernung hunderte Befunde und wird abgeschaltet.
// - Bestandsschutz: Dateien, deren letzter Nicht-Bulk-Commit vor B9_SINCE
//   liegt, werden nicht geprüft. Der Check fängt neue Versäumnisse ab seiner
//   Einführung, statt historische Drift rückwirkend zu ahnden.
// - Dateien mit uncommitteten Änderungen oder ohne Commit-Historie werden
//   übersprungen: bewertet wird nur der committete Zustand (CI). Ohne
//   git-Repository entfällt der Check geräuschlos (Portabilität).
const B9_SINCE_DAY = Math.floor(Date.parse("2026-08-27T00:00:00Z") / 86400000);
const B9_TOLERANCE_DAYS = 7;

function git(args: string[]): string | null {
  try {
    const out = new Deno.Command("git", {
      args,
      cwd: BUNDLE_ROOT,
      stdout: "piped",
      stderr: "null",
    }).outputSync();
    if (!out.success) return null;
    return new TextDecoder().decode(out.stdout).trim();
  } catch {
    return null;
  }
}

function generatedDay(value: unknown): number | null {
  const raw = asString(value).trim().replace(" ", "T");
  const time = Date.parse(raw);
  return Number.isNaN(time) ? null : Math.floor(time / 86400000);
}

const dirtyRaw = git(["status", "--porcelain", "--", "."]);
if (dirtyRaw !== null) {
  const dirty = new Set(
    dirtyRaw.split("\n").filter((l) => l.trim() !== "").map((l) => l.slice(3).trim()),
  );
  for (const path of files) {
    const r = rel(path);
    if (RESERVED.has(basename(path)) || dirty.has(r)) continue;
    const loaded = loadFrontmatter(Deno.readTextFileSync(path));
    if (!loaded.ok) continue;
    const gen = isRecord(loaded.fm.generated) ? loaded.fm.generated.at : null;
    const genDay = generatedDay(gen);
    if (genDay === null) continue;
    const when = git([
      "log", "-1", "--format=%cI", "--invert-grep", "--grep=^\\[bulk\\]", "--", r,
    ]);
    if (!when) continue;
    const commitDay = Math.floor(Date.parse(when) / 86400000);
    if (commitDay < B9_SINCE_DAY) continue;
    if (Math.abs(commitDay - genDay) > B9_TOLERANCE_DAYS) {
      errors.push(
        `[B9] ${r}: generated.at '${asString(gen)}' weicht vom letzten inhaltlichen Commit (${new Date(when).toISOString().slice(0, 10)}) ab`,
      );
    }
  }
}

// ---------- B10: jedes Frontmatter-Feld ist dokumentiert ----------
// Das Vokabular ist seit D-073 abgeschlossen: jedes Top-Level-Feld, das im
// Bundle vorkommt, muss in concepts/okf-conformance.md (backtick-quotiert)
// erwähnt sein — ein neu erfundenes Feld fällt beim nächsten Lauf auf, statt
// unbemerkt mitzulaufen.
const conformancePath = join(BUNDLE_ROOT, "concepts/okf-conformance.md");
const conformanceText = exists(conformancePath)
  ? Deno.readTextFileSync(conformancePath)
  : "";
const knownFields = new Set<string>();
for (const path of files) {
  if (RESERVED.has(basename(path))) continue;
  const loaded = loadFrontmatter(Deno.readTextFileSync(path));
  if (!loaded.ok) continue;
  for (const key of Object.keys(loaded.fm)) knownFields.add(key);
}
for (const field of [...knownFields].sort()) {
  if (!conformanceText.includes(`\`${field}\``)) {
    errors.push(
      `[B10] Frontmatter-Feld '${field}' ist in concepts/okf-conformance.md nicht dokumentiert`,
    );
  }
}

// ---------- Report ----------
const stale: string[] = [];
const today = new Date();
today.setHours(0, 0, 0, 0);
for (const path of files) {
  if (RESERVED.has(basename(path))) continue;
  const loaded = loadFrontmatter(Deno.readTextFileSync(path));
  if (!loaded.ok) continue;
  const sa = asString(loaded.fm.stale_after);
  if (sa && DATE_RE.test(sa) && new Date(`${sa}T00:00:00`) <= today) {
    stale.push(rel(path));
  }
}

console.log(`${files.length} Dateien, ${ids.size} IDs`);
if (stale.length > 0) {
  console.log(`HINWEIS — ${stale.length} Knoten sind ueberfaellig (stale_after erreicht):`);
  for (const s of stale) console.log("  -", s);
}
if (errors.length > 0) {
  console.log(`FAIL — ${errors.length} Befund(e):`);
  for (const e of errors) console.log("  -", e);
  Deno.exit(1);
}
console.log("PASS — OKF v0.2 konform, Bundle konsistent");
