"""shotplan.py + whisperX word times -> ../../src/episodes/stanley-shots.json (frames) + shot-list.md.
Beats longer than MAXLEN are split into 3-5 s reframes of the same visual (variant index changes the move)."""
import json, math, re, sys
sys.path.insert(0, ".")
from shotplan import BEATS
FPS, MAXLEN = 30, 6.0
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower().replace("’", "'"))
W = [(norm(w["word"]), w.get("start"), w.get("end")) for w in json.load(open("voiceover.json"))["word_segments"]]
total = float(open("work/total.txt").read())

def find(anchor, pos):
    toks = [t for t in (norm(x) for x in anchor.split()) if t]
    for i in range(pos, len(W) - len(toks) + 1):
        if all(W[i + k][0] == toks[k] for k in range(len(toks))):
            j = i
            while W[j][1] is None: j += 1
            return i, W[j][1]
    return None, None

times, pos, miss = [], 0, []
for a, v, o in BEATS:
    i, t = find(a, pos)
    if i is None: miss.append(a); times.append(None); continue
    times.append(max(0.0, t - 0.12)); pos = i + 1
if miss: print("UNMATCHED:", miss); sys.exit(1)
times[0] = 0.0
def at(anchor, after):  # absolute time of an anchor after time `after`
    p = next(k for k, w in enumerate(W) if (w[1] or 0) >= after)
    i, t = find(anchor, p); return t

shots, md = [], []
for k, (a, v, o) in enumerate(BEATS):
    t0, t1 = times[k], (times[k + 1] if k + 1 < len(BEATS) else total)
    extra = {}
    if v == "G:flip": extra["flipAt"] = round((at("237", t0) - t0) * FPS)
    if v == "G:versus":
        extra["reveal"] = [round((at("The famous 1980", t0) - t0) * FPS), round((at("Not at the Stanley", t0) - t0) * FPS),
                           round((at("The 1997 television", t0) - t0) * FPS), round((at("Yes", t0) - t0) * FPS)]
    n = 1 if v.startswith("G:") or o.get("end") else max(1, math.ceil((t1 - t0) / MAXLEN))
    seg = (t1 - t0) / n
    for s in range(n):
        a0, a1 = t0 + s * seg, t0 + (s + 1) * seg
        first = s == 0
        shots.append({"id": f"b{k:03d}{'abcdefgh'[s]}", "v": v, "var": (k * 3 + s) % 6, "from": round(a0 * FPS),
                      "dur": round(a1 * FPS) - round(a0 * FPS),
                      **({kk: vv for kk, vv in o.items() if kk not in ("sfx", "fx")} if first else
                         {kk: vv for kk, vv in o.items() if kk in ("label", "stamp", "end")}),
                      "fx": [f for f in o.get("fx", []) if first or f in ("fog", "flicker")],
                      "sfx": o.get("sfx", []) if first else [], **(extra if first else {})})
    md.append(f"| {k+1} | {int(t0//60)}:{t0%60:04.1f} | {t1-t0:4.1f}s | {n} | {v} | {a} | {o.get('label') or o.get('stamp') or o.get('date') or o.get('text') or ''} |")
json.dump({"fps": FPS, "totalFrames": round(total * FPS), "voiceEnd": round(max(w[2] or 0 for w in W) * FPS), "shots": shots},
          open("../../src/episodes/stanley-shots.json", "w"), indent=1, ensure_ascii=False)
open("shot-list.md", "w").write("# Stanley Hotel — shot list (timed to the 13:08 voiceover)\n\n| # | Start | Length | Cuts | Visual | First words | On-screen text |\n|---|---|---|---|---|---|---|\n" + "\n".join(md) + "\n")
L = [s["dur"] / FPS for s in shots]
print(f"{len(BEATS)} beats -> {len(shots)} cuts, avg {sum(L)/len(L):.1f}s, min {min(L):.1f}, max {max(L):.1f}")
for s in shots:
    if s["dur"] / FPS > 7 or s["dur"] / FPS < 1.2: print("  ", s["id"], s["v"], round(s["dur"] / FPS, 1))
