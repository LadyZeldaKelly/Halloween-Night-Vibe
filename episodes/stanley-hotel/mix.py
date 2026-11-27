"""Stanley Hotel soundtrack: voice + looped dark music bed (ducked under the voice) + low room tone + SFX cued on the cuts.
Cues come from src/episodes/stanley-shots.json ("sfx" on each shot). Writes public/stanley-hotel/soundtrack.mp3 (-16 LUFS).
Run from the repo root: python3 episodes/stanley-hotel/mix.py"""
import json, subprocess
import numpy as np

SR = 48000
P = "public/stanley-hotel/"
db = lambda x: 10 ** (x / 20)

def load(path, lufs=None):
    af = ["-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11"] if lufs else []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, *af, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

data = json.load(open("src/episodes/stanley-shots.json"))
voice = load(P + "voiceover.mp3")
N = len(voice); T = N / SR
voice_end = data["voiceEnd"] / data["fps"]

def loop_to(x, n, xf=2.0):
    k = int(xf * SR); out = np.zeros((n + len(x), 2), np.float32)
    t = np.linspace(0, np.pi / 2, k, dtype=np.float32)[:, None]
    seg = x.copy(); seg[:k] *= np.sin(t); seg[-k:] *= np.cos(t)
    pos = 0
    while pos < n:
        out[pos:pos + len(seg)] += seg; pos += len(seg) - k
    return out[:n]

def env(points):
    t = np.arange(N, dtype=np.float32) / SR
    ts, vs = zip(*points)
    return db(np.interp(t, ts, vs)).astype(np.float32)[:, None]

# voice activity for ducking (50 ms RMS, attack 0.1 s, release 0.6 s)
hop = SR // 20
rms = np.sqrt(np.mean(voice[: N // hop * hop].reshape(-1, hop, 2) ** 2, axis=(1, 2)))
act = (rms > db(-45)).astype(float); sm = np.zeros_like(act)
for i in range(1, len(act)):
    a = 1 - np.exp(-1 / (20 * (0.1 if act[i] > sm[i - 1] else 0.6))); sm[i] = sm[i - 1] + a * (act[i] - sm[i - 1])
duck = np.interp(np.arange(N), np.arange(len(sm)) * hop, sm).astype(np.float32)[:, None]

# music: loudness-normalised to -14 LUFS, -10 dB in pauses, -7 dB more under the voice; swell at the end, fade out
music = loop_to(load(P + "sfx/music-bed-120s.mp3", lufs=-14), N)
music *= env([(0, -30), (1.0, -10), (voice_end, -10), (voice_end + 1, -6), (T - 2.5, -6), (T, -60)]) * (1 - duck * (1 - db(-7)))

# low room tone bed under everything
room = loop_to(load(P + "sfx/amb-roomtone.mp3", lufs=-30), N) * db(-6)

# SFX on cues (peak-normalised, then per-type gain; slightly ducked under the voice)
GAIN = {"explosion": -7, "boom": -9, "whoosh": -13, "flash": -15, "riser": -13, "footsteps": -11, "typewriter": -15,
        "piano": -13, "gas": -15, "pipes": -15, "heartbeat": -11, "creak": -13, "slam": -9, "floor": -13, "key": -13,
        "projector": -15, "wind": -15}
FILE = {"wind": "amb-wind"}
cache, sfx = {}, np.zeros((N, 2), np.float32)
for s in data["shots"]:
    for name in s.get("sfx", []):
        if name not in cache:
            x = load(P + f"sfx/{FILE.get(name, name)}.mp3"); cache[name] = x / max(1e-6, np.abs(x).max())
        x = cache[name] * db(GAIN[name]); a = int(s["from"] / data["fps"] * SR)
        n = min(len(x), N - a)
        fade = np.ones((n, 1), np.float32); f = min(n, int(0.3 * SR)); fade[-f:, 0] = np.linspace(1, 0, f)
        sfx[a:a + n] += x[:n] * fade
sfx *= (1 - duck * (1 - db(-4)))

mix = voice + music + room + sfx
mix /= max(1.0, np.abs(mix).max() / 0.95)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-",
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-b:a", "192k", P + "soundtrack.mp3"],
               input=mix.astype(np.float32).tobytes(), check=True)
print(f"wrote {P}soundtrack.mp3 {T:.1f}s, {sum(len(s.get('sfx', [])) for s in data['shots'])} sfx cues")
