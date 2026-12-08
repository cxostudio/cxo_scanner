#!/usr/bin/env python3
"""
Split the lab's knowledge snapshot (/scan/api/lab/export) into files under knowledge/:

  knowledge/checkpoints/<status>/<slug>.md   one readable page per checkpoint: rule, accuracy, lessons
  knowledge/data/checkpoints.json            every Airtable field, as is
  knowledge/data/scoreboard.json             accuracy per checkpoint
  knowledge/data/lessons.json                dispute decisions and notes per checkpoint
  knowledge/data/labels.json                 every labelled scan (training data)

  python3 scripts/knowledge/split.py snapshot.json knowledge
"""
import json, os, re, shutil, sys

snap = json.load(open(sys.argv[1]))
root = sys.argv[2]
if "checkpoints" not in snap:
    sys.exit(f"bad snapshot: {str(snap)[:300]}")
data = os.path.join(root, "data")
os.makedirs(data, exist_ok=True)
for k in ("checkpoints", "scoreboard", "lessons", "labels"):
    json.dump(snap[k], open(os.path.join(data, f"{k}.json"), "w"), indent=1, ensure_ascii=False, sort_keys=True)

pages = os.path.join(root, "checkpoints")
shutil.rmtree(pages, ignore_errors=True)
score = {r["id"]: r for r in snap["scoreboard"]}
lessons = snap["lessons"]
RULES = ["Scanner question", "Pass when", "Fail when", "Not relevant when", "Seen in", "Device", "Page area", "Check method",
         "Niches", "Not relevant for niches", "Niche notes", "Code check", "Short fix", "Impact weight", "Sources", "CXO evidence"]

def slug(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:70] or "untitled"

def val(v):
    if isinstance(v, list): return ", ".join(str(x) for x in v)
    if isinstance(v, dict): return v.get("name") or json.dumps(v, ensure_ascii=False)
    return str(v)

for c in snap["checkpoints"]:
    f = c["fields"]
    if f.get("Archived"): status = "archived"
    else: status = slug(val(f.get("Scanner status") or "no-status"))
    title = f.get("Conversion Checkpoint") or c["id"]
    out = [f"# {title}", "", f"Airtable id: `{c['id']}`  ", f"Scanner status: {val(f.get('Scanner status', ''))}  ", f"Free scan: {'yes' if f.get('Free scan') else 'no'}", ""]
    s = score.get(c["id"])
    if s:
        out += ["## Accuracy (lab)", "", f"- {s['agree']}/{s['labelled']} right ({round(100 * s['agree'] / s['labelled'])}%), {s['falseFails']} false fails, {s['flips']} unstable, {s['unknown']} couldn't check",
                f"- Second judge: {s['secondAgree']}/{s['secondLabelled']}" if s["secondLabelled"] else "- Second judge: not run", f"- Lab verdict: {s['verdict']}", ""]
    out += ["## Rule", ""]
    for k in RULES:
        if f.get(k) not in (None, "", []): out += [f"**{k}**", "", val(f[k]).strip(), ""]
    l = lessons.get(c["id"])
    if l:
        out += ["## Lessons", ""]
        rows = [(d["at"], f"{d['at'][:10]} · {d['url']} · {d['winner']} right, answer {d['answer']}: {d.get('why', '')}") for d in l["decisions"]]
        rows += [(n["at"], f"{n['at'][:10]} · {n['url']} · note: {n['note']}") for n in l["notes"]]
        out += [f"- {r}" for _, r in sorted(rows, reverse=True)] + [""]
    d = os.path.join(pages, status)
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, f"{slug(title)}-{c['id'][-5:]}.md"), "w").write("\n".join(out))
print(json.dumps(snap["counts"]))
