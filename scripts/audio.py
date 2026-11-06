"""Assemble narration, write build/timing.json for the renderer, synthesize music + SFX, mix to build/mix.wav."""
import json, os, re, subprocess
import numpy as np

SR = 48000
script = json.load(open("script.json", encoding="utf-8"))
LEAD, LINE_GAP, SCENE_GAP, TAIL = 0.7, 0.2, 0.32, 3.6
rng = np.random.default_rng(7)


def lines_of(scene):
    return [ln if isinstance(ln, dict) else {"chunks": ln} for ln in scene["lines"]]


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def norm(s):
    return re.sub(r"[^a-z0-9]", "", clean(s).lower())


def clean(s):
    # voice tags such as <laugh> are spoken, never shown
    return re.sub(r"\s*<[^>]*>\s*", " ", s).strip()


def chunk_times(chunks, words):
    """Map caption chunks to word boundary times by walking normalized characters."""
    ends, pos = [], 0
    for w in words:
        pos += len(norm(w["w"]))
        ends.append(pos)
    out, cum = [], 0
    for c in chunks:
        first = next(k for k, e in enumerate(ends) if e > cum)
        cum += len(norm(c["s"]))
        last = next(k for k, e in enumerate(ends) if e >= cum)
        out.append((words[first]["t"], words[last]["t"] + words[last]["d"]))
    return out


t, voice_parts, scenes = LEAD, [], []
for i, sc in enumerate(script["scenes"]):
    start = t
    caps = []
    lines = lines_of(sc)
    for j, ln in enumerate(lines):
        stem = f"build/line_{i}_{j}"
        pcm = decode(stem + ".wav" if os.path.exists(stem + ".wav") else stem + ".mp3")
        words = json.load(open(f"build/line_{i}_{j}.json", encoding="utf-8"))
        for c, (a, b) in zip(ln["chunks"], chunk_times(ln["chunks"], words)):
            caps.append({"t0": t + a, "t1": t + b, "text": clean(c.get("d", c["s"])).upper(), "h": c.get("h", []), "c": c.get("c", "cyan"), "gaya": ln.get("gaya", "cerita")})
        voice_parts.append((t, pcm))
        t += len(pcm) / SR
        if j < len(lines) - 1:
            t += ln.get("jeda", LINE_GAP)  # a longer pause before a key line does much of the acting
    t += SCENE_GAP
    scenes.append({"id": sc["id"], "t0": start - (LEAD if i == 0 else SCENE_GAP * 0.5), "t1": t - SCENE_GAP * 0.5, "caps": caps,
                   "sfx": sc.get("sfx", []), "energi": sc.get("energi", 0.5)})
scenes[-1]["t1"] = t - SCENE_GAP + TAIL
total = scenes[-1]["t1"]

N = int(total * SR) + SR
voice = np.zeros(N, dtype=np.float32)
for at, pcm in voice_parts:
    k = int(at * SR)
    voice[k:k + len(pcm)] += pcm

# mouth opening per video frame for the host, from the narration's loudness
hop = SR // 30
loud = np.array([np.sqrt(np.mean(voice[i:i + hop] ** 2)) for i in range(0, N - hop, hop)])
ref = np.percentile(loud[loud > 1e-4], 90) if np.any(loud > 1e-4) else 1
mouth = np.clip(loud / ref, 0, 1) ** 0.7
mouth[mouth < 0.14] = 0
json.dump({"total": total, "scenes": scenes, "mulut": [round(float(v), 2) for v in mouth]}, open("build/timing.json", "w", encoding="utf-8"), ensure_ascii=False)

tt = np.arange(N) / SR
# Energy per scene (0-1) shapes the music: quiet scenes breathe, tense scenes push.
energy = np.full(N, 0.5)
for s in scenes:
    energy[int(s["t0"] * SR):int(s["t1"] * SR)] = s["energi"]
energy[int(scenes[-1]["t1"] * SR):] = scenes[-1]["energi"]


def moving_avg(x, k):
    # cumulative sum: a direct np.convolve with a half-second window takes minutes at this sample rate
    c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), x, np.full(k, x[-1])]))
    return (c[k:k + len(x)] - c[:len(x)]) / k


energy = moving_avg(energy, SR // 2)

# --- music: pad + bass pulse + arpeggio + soft drums, so the video never feels empty ---
A = {"A2": 110.0, "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0, "B3": 246.94, "C4": 261.63, "D4": 293.66, "E4": 329.63}
MOODS = {
    "misteri": ([["A2", "E3", "A3", "C4"], ["F3", "A3", "C4", "E4"], ["C3", "G3", "C4", "E4"], ["G3", "D3", "A3", "E4"]]),
    "hangat": ([["C3", "G3", "C4", "E4"], ["G3", "D3", "B3", "D4"], ["A2", "E3", "A3", "C4"], ["F3", "A3", "C4", "E4"]]),
}
chords = MOODS[script.get("mood", "misteri")]
BPM = script.get("bpm", 84)
BEAT = 60 / BPM
BAR = BEAT * 8  # one chord every two 4/4 bars


def add(buf, at, sig, gain=1.0):
    k = int(at * SR)
    if k >= len(buf) or k < 0:
        return
    n = min(len(sig), len(buf) - k)
    buf[k:k + n] += sig[:n] * gain


def pluck(f, dur=1.4, decay=4.0):
    x = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)) * np.exp(-x * decay)


def smooth_noise(n, width):
    k = np.ones(width) / width
    return np.convolve(rng.standard_normal(n), k, mode="same") * np.sqrt(width)


pad = np.zeros(N)
for b in range(int(total / BAR) + 2):
    a, e = int((b * BAR - 1.2) * SR), int((b * BAR + BAR + 1.2) * SR)
    a = max(a, 0); e = min(e, N)
    if a >= e:
        continue
    seg_t = tt[a:e]
    env = np.sin(np.linspace(0, np.pi, e - a)) ** 1.2
    for name in chords[b % 4]:
        f = A[name]
        s = np.sin(2 * np.pi * f * seg_t) + 0.45 * np.sin(2 * np.pi * f * 1.003 * seg_t + 1) + 0.2 * np.sin(2 * np.pi * f * 2.002 * seg_t)
        pad[a:e] += s * env
pad /= np.max(np.abs(pad)) + 1e-9

pulse, arp, drums = np.zeros(N), np.zeros(N), np.zeros(N)
kick = (lambda x: np.sin(2 * np.pi * (48 * x + 30 * (1 - np.exp(-x * 22)) / 22)) * np.exp(-x * 9))(np.arange(int(0.5 * SR)) / SR)
for n_beat in range(int(total / BEAT)):
    at = n_beat * BEAT
    chord = chords[int(at // BAR) % 4]
    e = energy[min(int(at * SR), N - 1)]
    if n_beat % 2 == 0:
        add(pulse, at, pluck(A[chord[0]] / 2, 1.0, 3.5), 0.55 + 0.45 * e)
    add(arp, at, pluck(A[chord[n_beat % 4]] * 2, 0.9, 5.0), 0.3 + 0.7 * e)
    add(arp, at + BEAT / 2, pluck(A[chord[(n_beat + 2) % 4]] * 2, 0.7, 6.0), 0.5 * e)
    if e > 0.45 and n_beat % 2 == 0:
        add(drums, at, kick, (e - 0.3) * 1.3)
    if e > 0.6:
        n = int(0.05 * SR)
        add(drums, at + BEAT / 2, np.diff(rng.standard_normal(n + 1)) * np.hanning(n), 0.05 * e)
music = (pad * (0.15 + 0.13 * energy) + pulse * 0.17 + arp * 0.042 + drums * 0.16) * script.get("musik", 0.85)

# A soft whoosh into every scene marks the cut and fills the gap between sentences.
n = int(0.7 * SR)
for s in scenes[1:]:
    add(music, s["t0"] - 0.45, smooth_noise(n, 14) * np.hanning(n) ** 2, 0.05 + 0.05 * s["energi"])


# --- SFX, requested per scene through "sfx" in script.json ---
def sfx_flutter(buf, a, b):
    for at in np.arange(a + 0.6, b - 0.2, 0.42):
        n = int(0.09 * SR)
        add(buf, at, smooth_noise(n, 12) * np.hanning(n), 0.07)


def sfx_storm(buf, a, b):
    n = int((b - a) * SR)
    add(buf, a, smooth_noise(n, 40) * np.hanning(n), 0.16)
    add(buf, a, smooth_noise(n, 900) * np.hanning(n), 0.45)


def sfx_wind(buf, a, b):
    n = int((b - a) * SR)
    add(buf, a, smooth_noise(n, 60) * np.hanning(n), 0.12)


def sfx_rain(buf, a, b):
    n = int((b - a) * SR)
    add(buf, a, smooth_noise(n, 3) * np.hanning(n), 0.04)


def sfx_typing(buf, a, b):
    for at in a + 0.3 + np.cumsum(rng.uniform(0.09, 0.2, 18)):
        n = int(0.012 * SR)
        add(buf, at, rng.standard_normal(n) * np.hanning(n), 0.09)


def sfx_beeps(buf, a, b):
    n = int(0.07 * SR)
    for k in range(4):
        add(buf, a + 0.5 + k * 1.1, np.sin(2 * np.pi * (880 + 220 * (k % 2)) * np.arange(n) / SR) * np.hanning(n), 0.05)


def sfx_hantam(buf, a, b):
    # low boom for a fact that lands
    x = np.arange(int(1.6 * SR)) / SR
    add(buf, a + 0.2, np.sin(2 * np.pi * (38 * x + 40 * (1 - np.exp(-x * 9)) / 9)) * np.exp(-x * 2.6), 0.5)


def sfx_mesin(buf, a, b):
    # engine rumble
    n = int((b - a) * SR)
    x = np.arange(n) / SR
    add(buf, a, (np.sin(2 * np.pi * 62 * x) + 0.5 * np.sin(2 * np.pi * 124 * x)) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * x)) * np.hanning(n), 0.09)


def sfx_alarm(buf, a, b):
    n = int(0.16 * SR)
    for k in range(int((b - a) / 0.5)):
        add(buf, a + k * 0.5, np.sign(np.sin(2 * np.pi * 740 * np.arange(n) / SR)) * np.hanning(n), 0.022)


SFX = {"flutter": sfx_flutter, "storm": sfx_storm, "wind": sfx_wind, "rain": sfx_rain, "typing": sfx_typing, "beeps": sfx_beeps,
       "hantam": sfx_hantam, "mesin": sfx_mesin, "alarm": sfx_alarm}
sfx = np.zeros(N)
for s in scenes:
    for name in s["sfx"]:
        SFX[name](sfx, s["t0"], s["t1"])

# fade in / out
env = np.ones(N)
env[:SR // 2] = np.linspace(0, 1, SR // 2)
fade_at = int((total - 2.0) * SR)
env[fade_at:] = np.maximum(0, 1 - (np.arange(N - fade_at)) / (1.8 * SR))
bed = (music + sfx) * env

# duck the bed gently under the voice; it stays clearly audible and swells back in the pauses
talk = moving_avg(np.abs(voice), SR // 5)
duck = 1 - 0.3 * np.clip(talk / (np.max(talk) * 0.25), 0, 1)
ducked = bed * duck
mix = voice * 0.95 + ducked
mix = mix[:int(total * SR)]
mix = mix / max(1.0, np.max(np.abs(mix)) / 0.97)
stereo = np.stack([mix, mix], axis=1).astype(np.float32)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "build/mix.wav"],
               input=stereo.tobytes(), check=True)
print(f"total {total:.2f}s")
for s in scenes:
    print(f'{s["id"]:<14} {s["t0"]:6.2f} -> {s["t1"]:6.2f}  ({s["t1"] - s["t0"]:.1f}s, {len(s["caps"])} captions)')



def heard_level(x):
    """Median level of 0.4 s windows above 200 Hz: sub-bass rumble and one loud effect must not hide a quiet bed."""
    spec = np.fft.rfft(x)
    spec[np.fft.rfftfreq(len(x), 1 / SR) < 200] = 0
    y = np.fft.irfft(spec, len(x))
    w = int(0.4 * SR)
    levels = [np.sqrt(np.mean(y[i:i + w] ** 2)) for i in range(0, len(y) - w, w)]
    return 20 * np.log10(np.median(levels) + 1e-9)


speaking = talk > np.max(talk) * 0.1
print(f"backsound vs voice, as heard: {heard_level(ducked[speaking]) - heard_level(voice[speaking] * 0.95):.1f} dB (target -15 to -11)")
