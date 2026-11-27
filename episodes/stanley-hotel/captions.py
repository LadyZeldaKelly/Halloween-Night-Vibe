"""Captions in the script's exact wording, timed by aligning script words to the whisperX words (difflib)."""
import json, re, difflib
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower().replace("’", "'"))
W = json.load(open("voiceover.json"))["word_segments"]
tw = [norm(w["word"]) for w in W]
lines = [l.strip() for l in open("narration.md") if l.strip() and not l.startswith("#")]
# split into caption chunks: sentences, long ones split at commas to <= ~84 chars
chunks = []
for l in lines:
    for s in re.split(r"(?<=[.!?])\s+", l):
        while len(s) > 84:
            cut = s.rfind(", ", 0, 84)
            if cut < 25: cut = s.rfind(" ", 0, 80)
            chunks.append(s[:cut + 1].strip()); s = s[cut + 1:].strip()
        chunks.append(s)
sw, owner = [], []
for i, c in enumerate(chunks):
    for t in c.split():
        if norm(t): sw.append(norm(t)); owner.append(i)
sm = difflib.SequenceMatcher(None, sw, tw, autojunk=False)
t_of = [None] * len(sw)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): t_of[a + k] = (W[b + k].get("start"), W[b + k].get("end"))
st, en = {}, {}
for k, i in enumerate(owner):
    if t_of[k] and t_of[k][0] is not None:
        st.setdefault(i, t_of[k][0]); en[i] = t_of[k][1]
fmt = lambda t: f"{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(round(t%1*1000))%1000:03d}"
out, miss = [], [i for i in range(len(chunks)) if i not in st]
for i, c in enumerate(chunks):
    if i not in st:  # interpolate between neighbours
        p = max([j for j in st if j < i], default=None); q = min([j for j in st if j > i], default=None)
        st[i] = en[p] + 0.1 if p is not None else 0; en[i] = st[q] - 0.1 if q is not None else st[i] + 2
    a, b = st[i], max(en[i], st[i] + 1.0)
    nxt = st.get(i + 1)
    if nxt: b = min(b + 0.3, nxt - 0.05)
    out.append(f"{i+1}\n{fmt(a)} --> {fmt(b)}\n{c}\n")
open("stanley-hotel-captions.srt", "w").write("\n".join(out))
print(len(chunks), "captions; unmatched (interpolated):", miss)
