#!/usr/bin/env python3
"""Integritaets- und Konformitaetspruefung des Knowledge Bundles.

Deterministisch, CI-tauglich. Exit-Code 0 = alles PASS, 1 = Befunde.

Teil A — OKF v0.2 Konformitaet (Spec §11):
  A1. Jede nicht reservierte .md-Datei hat parsebares YAML-Frontmatter
  A2. Jedes Frontmatter hat ein nicht-leeres `type`
  A3. Reservierte Namen: index.md ohne Frontmatter (Ausnahme: Root mit okf_version),
      log.md mit ISO-Datums-Ueberschriften
  A4. `status` nur aus {draft, stable, deprecated}
  A5. `generated` traegt `by`; Actor-Konvention <producer>/<version> | human:<id> | process:<id> | org:<id>
  A6. `sources[].resource` vorhanden; `stale_after` als YYYY-MM-DD
  A7. Root-index.md deklariert okf_version

Teil B — bundle-eigene Erweiterungen (siehe concepts/okf-conformance.md):
  B1. Jede `id` ist bundle-weit einmalig
  B2. id-Prefix passt zum Verzeichnis
  B3. Jede relation.target zeigt auf eine existierende id
  B4. Keine toten relativen Markdown-Links
  B5. `description` vorhanden (OKF-empfohlen, hier Pflicht — speist index.md)
  B6. Jeder Knoten mit `type: term` traegt ein nicht-leeres `term_de`
      (englisches Lemma fuehrt, deutsche Entsprechung steht daneben)
  B7. Nennt ein Knoten einen Glossarbegriff im Fliesstext, verlinkt er ihn auch
      (Konvention: Erstnennung pro Knoten wird verlinkt; der Check verlangt
      mindestens einen Link. Ausgenommen: Codebloecke, Inline-Code, Ueberschriften,
      vorhandener Linktext.)
"""
import glob, os, re, sys, datetime

try:
    import yaml
except ImportError:
    print("PyYAML fehlt: pip install pyyaml"); sys.exit(2)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXTERNAL_IDS = {"bundle:llm-system"}
PREFIX_DIR = {"term:": "glossary", "concept:": "concepts", "decision:": "decisions",
              "blueprint:": "blueprint", "guide:": "guide", "reference:": "reference",
              "example:": "examples", "bundle:": "."}
RESERVED = {"index.md", "log.md"}
STATUS_OK = {"draft", "stable", "deprecated"}
ACTOR_RE = re.compile(r"^(human:|process:|org:)\S+$|^[\w.-]+/[\w.-]+$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
LINK_RE = re.compile(r"\]\((?!https?://|#|mailto:)([^)\s]+?)(#[^)\s]*)?\)")

errors, ids = [], {}
files = []
for root, dirs, names in os.walk(ROOT):
    dirs[:] = [d for d in dirs if d not in {".git", "scripts", "node_modules"}]
    files += [os.path.join(root, n) for n in names if n.endswith(".md")]

def rel(p):
    return os.path.relpath(p, ROOT).replace("\\", "/")

# ---------- Pass 1: Frontmatter, IDs, OKF-Felder ----------
for p in sorted(files):
    r, base = rel(p), os.path.basename(p)
    text = open(p, encoding="utf-8").read()
    m = re.match(r"\A---\n(.*?)\n---\n", text, re.S)

    if base in RESERVED:
        if base == "index.md":
            if r == "index.md":
                if not m:
                    errors.append(f"[A7] {r}: Root-index.md muss okf_version deklarieren")
                else:
                    fm = yaml.safe_load(m.group(1)) or {}
                    if not fm.get("okf_version"):
                        errors.append(f"[A7] {r}: okf_version fehlt")
                    if set(fm) - {"okf_version"}:
                        errors.append(f"[A3] {r}: Root-index.md darf nur okf_version tragen")
            elif m:
                errors.append(f"[A3] {r}: index.md darf kein Frontmatter tragen (Spec §8)")
        else:  # log.md
            for h in re.findall(r"^## (.+)$", text, re.M):
                if not DATE_RE.match(h.strip()):
                    errors.append(f"[A3] {r}: Log-Ueberschrift '{h}' ist kein ISO-Datum")
        continue

    if not m:
        errors.append(f"[A1] {r}: kein Frontmatter"); continue
    try:
        fm = yaml.safe_load(m.group(1)) or {}
    except yaml.YAMLError as e:
        errors.append(f"[A1] {r}: YAML-Fehler: {e}"); continue

    if not fm.get("type"):
        errors.append(f"[A2] {r}: type fehlt oder leer")
    if not fm.get("description"):
        errors.append(f"[B5] {r}: description fehlt")
    if not (fm.get("title") or fm.get("titel")):
        errors.append(f"[B5] {r}: title fehlt")

    if fm.get("type") == "term" and not str(fm.get("term_de") or "").strip():
        errors.append(f"[B6] {r}: term_de fehlt (englisches Lemma fuehrt, deutsche Entsprechung ist Pflicht)")

    st = fm.get("status")
    if st is not None and st not in STATUS_OK:
        errors.append(f"[A4] {r}: status '{st}' nicht in {sorted(STATUS_OK)}")

    gen = fm.get("generated")
    if gen is not None:
        if not isinstance(gen, dict) or not gen.get("by"):
            errors.append(f"[A5] {r}: generated.by fehlt")
        elif not ACTOR_RE.match(str(gen["by"])):
            errors.append(f"[A5] {r}: generated.by '{gen['by']}' verletzt die Actor-Konvention")

    ver = fm.get("verified")
    if ver is not None:
        entries = ver if isinstance(ver, list) else [ver]
        for e in entries:
            if not isinstance(e, dict) or not e.get("by") or not e.get("at"):
                errors.append(f"[A5] {r}: verified-Eintrag braucht by und at")
            elif not ACTOR_RE.match(str(e["by"])):
                errors.append(f"[A5] {r}: verified.by '{e['by']}' verletzt die Actor-Konvention")

    for s in (fm.get("sources") or []):
        if not isinstance(s, dict) or not s.get("resource"):
            errors.append(f"[A6] {r}: sources-Eintrag ohne resource")
        if s.get("last_modified") and not DATE_RE.match(str(s["last_modified"])):
            errors.append(f"[A6] {r}: sources.last_modified '{s['last_modified']}' ist kein YYYY-MM-DD")

    if fm.get("stale_after") and not DATE_RE.match(str(fm["stale_after"])):
        errors.append(f"[A6] {r}: stale_after '{fm['stale_after']}' ist kein YYYY-MM-DD")

    fid = fm.get("id")
    if not fid:
        errors.append(f"[B1] {r}: id fehlt"); continue
    if fid in ids:
        errors.append(f"[B1] DUPLIKAT {fid}: {r} und {rel(ids[fid])}")
    ids[fid] = p
    want = PREFIX_DIR.get(fid.split(":")[0] + ":")
    if want and want != "." and not r.startswith(want + "/"):
        errors.append(f"[B2] {r}: id-Prefix erwartet Verzeichnis '{want}/'")

# ---------- Pass 2: Relationen und Links ----------
for p in sorted(files):
    r = rel(p)
    text = open(p, encoding="utf-8").read()
    m = re.match(r"\A---\n(.*?)\n---\n", text, re.S)
    body = text[m.end():] if m else text
    if m and os.path.basename(p) not in RESERVED:
        try:
            fm = yaml.safe_load(m.group(1)) or {}
            for rl in (fm.get("relations") or []):
                t = rl.get("target")
                if t not in ids and t not in EXTERNAL_IDS:
                    errors.append(f"[B3] {r}: relation.target '{t}' existiert nicht")
        except yaml.YAMLError:
            pass
    for link, _ in LINK_RE.findall(body):
        target = os.path.normpath(os.path.join(os.path.dirname(p), link))
        if not os.path.exists(target):
            errors.append(f"[B4] {r}: toter Link '{link}'")

# ---------- B7: Glossarbegriffe im Fliesstext sind verlinkt ----------
def _protected(body):
    spans = []
    for m in re.finditer(r"```.*?```", body, re.S):
        spans.append((m.start(), m.end()))
    for rx in (r"`[^`\n]*`", r"\[[^\]]*\]\([^)]*\)", r"^#{1,6} .*$"):
        for m in re.finditer(rx, body, re.M):
            spans.append((m.start(), m.end()))
    return spans

_term_forms = {}
for _p in glob.glob(os.path.join(ROOT, "glossary", "*.md")):
    if os.path.basename(_p) == "index.md":
        continue
    _m = re.match(r"\A---\n(.*?)\n---\n", open(_p, encoding="utf-8").read(), re.S)
    if not _m:
        continue
    try:
        _fm = yaml.safe_load(_m.group(1)) or {}
    except yaml.YAMLError:
        continue
    _title = _fm.get("title", "")
    _forms = {_title}
    if _title and not _title.endswith("s"):
        _forms.add(_title + "s")             # englischer Plural
    if _title == "Mode":
        _forms |= {"Modus", "Modi"}          # falscher Freund: DE-Prosa, EN-Lemma im Linkziel
    _term_forms[_p] = {f for f in _forms if f}

for p in files:
    if os.path.basename(p) in RESERVED or os.path.basename(p) == "README.md":
        continue
    txt = open(p, encoding="utf-8").read()
    m = re.match(r"\A---\n(.*?)\n---\n", txt, re.S)
    if not m:
        continue
    body = txt[m.end():]
    spans = _protected(body)
    linked = {os.path.normpath(os.path.join(os.path.dirname(p) or ".", l))
              for l in re.findall(r"\]\(([^)#\s]+)\)", body)
              if not l.startswith(("http", "mailto"))}
    for tpath, forms in _term_forms.items():
        if os.path.normpath(tpath) == os.path.normpath(p):
            continue
        if os.path.normpath(tpath) in linked:
            continue
        for form in forms:
            rx = re.compile(r"(?<![\w-])" + re.escape(form) + r"(?![\w-])")
            if any(not any(a <= mm.start() < b for a, b in spans) for mm in rx.finditer(body)):
                errors.append(f"[B7] {rel(p)}: Glossarbegriff '{form}' genannt, aber nicht verlinkt "
                              f"({os.path.basename(tpath)})")
                break

# ---------- B8: keine Versions-Akkretion im normativen Text ----------
# Blueprint-Kapitel beschreiben den GUELTIGEN Stand, nicht ihre Entstehung.
# Angehaengte "Ergaenzung vX"-Bloecke und Inline-Versionsmarker zwingen jeden Leser
# - Mensch wie Agent - erst den ueberholten und dann den gueltigen Text zu lesen.
# Chronologie gehoert in log.md, Begruendungen in decisions/.
ACCRETION = [
    (re.compile(r"^#{2,6}\s*Erg(ä|ae)nzung\s+v[0-9]", re.M | re.I),
     "angehaengter 'Ergaenzung vX'-Block - in den Abschnitt 'Festgelegt' einarbeiten"),
    (re.compile(r"\(v[0-9]+\.[0-9]+\)(?!\s*$)"),
     "Inline-Versionsmarker '(vX.Y)' im Fliesstext"),
    (re.compile(r"(ü|ue)berholt durch v[0-9]", re.I),
     "als ueberholt markierter Text steht noch im Kapitel"),
]
for p_ in files:
    r_ = rel(p_)
    if not r_.startswith("blueprint/"):
        continue
    raw = open(p_, encoding="utf-8").read()
    body = raw.split("\n---\n", 2)[-1]      # Frontmatter ausklammern (source/provenance)
    body = re.sub(r"^# .*$", "", body, flags=re.M)  # H1 = Dokumenttitel, darf die Planversion nennen
    for rx, msg in ACCRETION:
        if rx.search(body):
            errors.append(f"[B8] {r_}: {msg}")


# ---------- Report ----------
stale = []
today = datetime.date.today()
for p in files:
    if os.path.basename(p) in RESERVED: continue
    m = re.match(r"\A---\n(.*?)\n---\n", open(p, encoding="utf-8").read(), re.S)
    if not m: continue
    try:
        sa = (yaml.safe_load(m.group(1)) or {}).get("stale_after")
    except yaml.YAMLError:
        continue
    if sa and DATE_RE.match(str(sa)) and datetime.date.fromisoformat(str(sa)) <= today:
        stale.append(rel(p))

print(f"{len(files)} Dateien, {len(ids)} IDs")
if stale:
    print(f"HINWEIS — {len(stale)} Knoten sind ueberfaellig (stale_after erreicht):")
    for s in stale: print("  -", s)
if errors:
    print(f"FAIL — {len(errors)} Befund(e):")
    for e in errors: print("  -", e)
    sys.exit(1)
print("PASS — OKF v0.2 konform, Bundle konsistent")
