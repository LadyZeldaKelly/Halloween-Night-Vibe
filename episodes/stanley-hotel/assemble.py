"""Assemble the Stanley Hotel voiceover: 9 chapter takes (account 2 voice), loudness-normalised, short gaps (fast pacing).
Writes voiceover.wav (work), ../../public/stanley-hotel/voiceover.mp3, clip-offsets.json, work/total.txt."""
import json, os, subprocess
os.makedirs("work", exist_ok=True)
SR = 44100
ORDER = [("00-opening", 0.6), ("01-beginning", 1.6), ("02-explosion", 1.6), ("03-room217", 1.6), ("04-king", 1.6),
         ("05-film", 1.6), ("06-piano", 1.6), ("07-before", 1.6), ("08-stay", 1.6)]
TAIL = 5.0  # end card
def run(a): subprocess.run(["ffmpeg", "-loglevel", "error", "-y"] + a, check=True, stdin=subprocess.DEVNULL)
parts, offs, t = [], [], 0.0
for i, (n, gap) in enumerate(ORDER):
    g = f"work/gap{i:02d}.wav"; run(["-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{gap}", g]); parts.append(g); t += gap
    o = f"work/{n}.wav"; run(["-i", f"audio/{n}.mp3", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "1", o])
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", o], stdin=subprocess.DEVNULL))
    offs.append({"clip": n, "start": round(t, 3), "dur": round(d, 3)}); parts.append(o); t += d
g = "work/tail.wav"; run(["-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", f"{TAIL}", g]); parts.append(g); t += TAIL
open("work/list.txt", "w").write("".join(f"file '{os.path.basename(p)}'\n" for p in parts))
run(["-f", "concat", "-safe", "0", "-i", "work/list.txt", "-c", "pcm_s16le", "voiceover.wav"])
os.makedirs("../../public/stanley-hotel", exist_ok=True)
run(["-i", "voiceover.wav", "-c:a", "libmp3lame", "-b:a", "192k", "../../public/stanley-hotel/voiceover.mp3"])
json.dump(offs, open("clip-offsets.json", "w"), indent=1); open("work/total.txt", "w").write(str(t))
print(f"total {t:.1f}s = {int(t // 60)}:{t % 60:04.1f}")
