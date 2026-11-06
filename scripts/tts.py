"""Generate narration per line with word timings: build/line_<scene>_<line>.<wav|mp3> + .json. Unchanged lines are reused.
"mesin_suara" in script.json picks the service: "gemini" (default: expressive, needs GEMINI_API_KEY) or "edge" (free, flatter)."""
import asyncio, base64, glob, hashlib, json, os, re, subprocess, sys, time, urllib.error, urllib.request

os.makedirs("build", exist_ok=True)
script = json.load(open("script.json", encoding="utf-8"))
ENGINE = script.get("mesin_suara", "gemini")
VOICE = script.get("voice", "Schedar" if ENGINE == "gemini" else "id-ID-ArdiNeural")
GEMINI_MODEL = script.get("model_suara", "gemini-3.8-flash-tts")
TAG = re.compile(r"<[^>]*>")
# Delivery per line, for the edge voice. It has no emotion setting, so feeling comes from small changes in speed, pitch and
# loudness. Keep these gentle: big jumps between lines are what makes it sound like separate recordings glued together.
GAYA = {
    "cerita": (4, 0, 0),      # plain storytelling, the default; a natural talking pace
    "tegang": (-6, -3, -2),   # slower and lower, suspense
    "berat": (-10, -5, 0),    # a fact that lands
    "antusias": (11, 5, 4),   # energy, surprise, big numbers
    "cepat": (15, 2, 2),      # things piling up quickly
    "tanya": (1, 6, 1),       # question, curiosity
    "hangat": (-1, 2, -1),    # close, talking to one person
}
# The same delivery as direction for an actor, for Gemini.
ARAHAN = {
    "cerita": "bercerita santai ke teman, mengalir", "tegang": "pelan dan sedikit menahan napas, membangun rasa penasaran",
    "berat": "lebih pelan dan serius, tapi tetap seperti orang mengobrol", "antusias": "antusias dan kaget sungguhan",
    "cepat": "agak cepat, seperti buru-buru cerita hal seru", "tanya": "bertanya penasaran, nada naik",
    "hangat": "hangat dan dekat",
}
GAYA_DASAR = script.get("gaya_suara", "Orang Indonesia asli logat Jakarta, mengobrol santai dengan teman dekat. Spontan dan manusiawi, bukan penyiar dan bukan membaca naskah. Jangan tertawa atau terkekeh kecuali ada tag tawa di naskah.")


def lines_of(scene):
    return [ln if isinstance(ln, dict) else {"chunks": ln} for ln in scene["lines"]]


def delivery(gaya, text):
    # a small, repeatable variation per sentence so that no two sentences have exactly the same pace
    h = hashlib.md5(text.encode()).digest()
    rate, pitch, volume = GAYA[gaya]
    return f"{rate + h[0] % 5 - 2:+d}%", f"{pitch + h[1] % 3 - 1:+d}Hz", f"{volume:+d}%"


async def edge_line(text, stem, gaya):
    import edge_tts
    rate, pitch, volume = delivery(gaya, text)
    words = []
    com = edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch, volume=volume, boundary="WordBoundary")
    with open(stem + ".mp3", "wb") as f:
        async for ev in com.stream():
            if ev["type"] == "audio":
                f.write(ev["data"])
            elif ev["type"] == "WordBoundary":
                words.append({"t": ev["offset"] / 1e7, "d": ev["duration"] / 1e7, "w": ev["text"]})
    json.dump(words, open(stem + ".json", "w", encoding="utf-8"), ensure_ascii=False)


def gemini_key():
    key = os.environ.get("GEMINI_API_KEY")
    if not key and os.name == "nt":
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
            key = winreg.QueryValueEx(k, "GEMINI_API_KEY")[0]
    return key


def find_audio(node):
    if isinstance(node, dict):
        if isinstance(node.get("data"), str) and len(node["data"]) > 1000:
            return node["data"]
        node = list(node.values())
    if isinstance(node, list):
        for item in node:
            found = find_audio(item)
            if found:
                return found
    return None


def gemini_all(lines):
    """One request for the whole narration: it keeps one continuous performance and costs a single request per video.
    Every sentence keeps its own direction; a long pause between sentences lets the audio be cut back into lines."""
    import numpy as np
    items = [{"type": "text", "text": text + (" <long pause>" if n < len(lines) - 1 else ""),
              "annotations": [{"type": "speech_metadata", "style": f"{GAYA_DASAR} Kalimat ini: {ARAHAN[gaya]}."}]}
             for n, (stem, text, gaya) in enumerate(lines)]
    body = {"model": GEMINI_MODEL, "input": [{"type": "user_input", "content": items}], "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": VOICE}]}}
    req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", json.dumps(body).encode(),
                                 {"x-goog-api-key": gemini_key(), "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=500) as r:
        audio = find_audio(json.load(r))
    if not audio:
        raise RuntimeError("no audio in Gemini response")
    open("build/narasi.wav", "wb").write(base64.b64decode(audio))
    split_narration(lines)


def split_narration(lines):
    """Cut build/narasi.wav into lines with word timing, by transcribing it and lining the transcript up with the script."""
    import difflib, wave
    import numpy as np
    from faster_whisper import WhisperModel
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "build/narasi.wav", "-f", "f32le", "-ac", "1", "-ar", "24000", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    x16 = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", "build/narasi.wav", "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout, dtype=np.float32)
    segs, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(x16, language="id", word_timestamps=True, vad_filter=False)
    heard = [w for sg in segs for w in sg.words]
    norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
    ours, owner = [], []
    for n, (_, text, _) in enumerate(lines):
        for w in TAG.sub(" ", text).split():
            ours.append(w)
            owner.append(n)
    times = [None] * len(ours)
    match = difflib.SequenceMatcher(None, [norm(w) for w in ours], [norm(w.word) for w in heard], autojunk=False)
    for block in match.get_matching_blocks():
        for k in range(block.size):
            times[block.a + k] = (heard[block.b + k].start, heard[block.b + k].end)
    print(f"selaras: {sum(t is not None for t in times)} dari {len(ours)} kata cocok dengan transkrip")
    # words the transcript spelled differently (numbers, names) are placed between their neighbours, by length
    known = [k for k, t in enumerate(times) if t]
    if not known:
        raise SystemExit("Transkrip tidak cocok dengan naskah sama sekali.")
    lens = np.cumsum([len(norm(w)) + 1 for w in ours], dtype=float)
    begin = np.concatenate([[0], lens[:-1]])
    t_start = np.interp(begin, [begin[k] for k in known], [times[k][0] for k in known])
    t_end = np.interp(lens, [lens[k] for k in known], [times[k][1] for k in known])
    for k in range(len(ours)):
        if times[k]:
            t_start[k], t_end[k] = times[k]
    first = [owner.index(n) for n in range(len(lines))]
    last = [len(owner) - 1 - owner[::-1].index(n) for n in range(len(lines))]
    # cut in the quietest spot between sentences, so a laugh before a sentence stays with it
    win = 240
    level = np.array([np.sqrt(np.mean(x[i:i + win] ** 2)) for i in range(0, len(x) - win, win)])
    cuts = [0.0]
    for n in range(1, len(lines)):
        a_, b_ = t_end[last[n - 1]], t_start[first[n]]
        i0, i1 = int(a_ * 100), max(int(b_ * 100), int(a_ * 100) + 1)
        quiet = np.where(level[i0:i1] <= np.min(level[i0:i1]) + 0.002)[0]
        cuts.append((i0 + quiet[len(quiet) // 2]) / 100)
    cuts.append(len(x) / 24000)
    thresh = max(0.006, np.percentile(level, 95) * 0.04)
    for n, (stem, text, _) in enumerate(lines):
        lo, hi = int(cuts[n] * 100), int(cuts[n + 1] * 100)
        voiced = np.where(level[lo:hi] > thresh)[0]
        # the model sometimes utters a stray sound in a long pause: drop anything that ends well before this line's first
        # word the transcript could confirm, while a laugh right before the sentence stays
        known_here = [k for k in range(first[n], last[n] + 1) if times[k]]
        if known_here and len(voiced):
            anchor = (t_start[known_here[0]] - lo / 100) * 100
            lead = sum(len(norm(ours[k])) + 1 for k in range(first[n], known_here[0])) * 9  # about 0.09 s per letter before it
            gaps = np.where(np.diff(voiced) > 70)[0]
            for g in gaps[::-1]:
                if voiced[g + 1] <= anchor and voiced[g] < anchor - lead - 70:
                    print(f"bunyi lepas dibuang sebelum: {' '.join(ours[first[n]:first[n] + 3])}")
                    voiced = voiced[g + 1:]
                    break
        a_ = max(lo + (voiced[0] if len(voiced) else 0) - 6, lo) / 100
        b_ = min(lo + (voiced[-1] if len(voiced) else hi - lo) + 10, hi) / 100
        with wave.open(stem + ".wav", "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000)
            w.writeframes((np.clip(x[int(a_ * 24000):int(b_ * 24000)], -1, 1) * 32767).astype(np.int16).tobytes())
        words = [{"t": float(max(t_start[k] - a_, 0)), "d": float(max(t_end[k] - t_start[k], 0.05)), "w": ours[k]} for k in range(first[n], last[n] + 1)]
        json.dump(words, open(stem + ".json", "w", encoding="utf-8"), ensure_ascii=False)


def opening_words(path, n=2):
    sc = json.load(open(path, encoding="utf-8"))["scenes"][0]
    first = lines_of(sc)[0]["chunks"][0]["s"]
    return " ".join(re.sub(r"[^\w-]", "", w.lower()) for w in TAG.sub(" ", first).split()[:n])


def recent_openings(k=3):
    """Openings of the most recent other video projects next to this one, newest first."""
    here = os.path.abspath(".")
    others = [os.path.join(d, "script.json") for d in glob.glob(os.path.join(os.path.dirname(here), "*")) if os.path.abspath(d) != here]
    others = sorted((p for p in others if os.path.exists(p)), key=os.path.getmtime, reverse=True)[:k]
    out = []
    for p in others:
        try:
            out.append((os.path.basename(os.path.dirname(p)), opening_words(p)))
        except Exception:
            pass
    return out


def check_opening():
    mine = opening_words("script.json")
    recent = recent_openings()
    clash = [name for name, words in recent if words == mine]
    if clash:
        raise SystemExit(f'Pembuka "{mine} ..." sama dengan video terakhir ({", ".join(clash)}). Pakai pola pembuka lain dari panduan gaya; belum ada kuota yang terpakai.')
    return mine, recent


def run_gemini():
    lines = []
    for i, sc in enumerate(script["scenes"]):
        for j, ln in enumerate(lines_of(sc)):
            lines.append((f"build/line_{i}_{j}", " ".join(c["s"] for c in ln["chunks"]), ln.get("gaya", "cerita")))
    key = json.dumps([GEMINI_MODEL, VOICE, GAYA_DASAR, ARAHAN, [(t, g) for _, t, g in lines]], ensure_ascii=False)
    if os.path.exists("build/narasi.key") and open("build/narasi.key", encoding="utf-8").read() == key:
        if "potong" in sys.argv:
            split_narration(lines)  # redo the cutting without another request
        return
    check_opening()  # only when a request is about to be spent
    # a failed request (e.g. 503 "high demand") still costs quota on the free tier, so try twice at most and then stop
    for attempt in range(2):
        try:
            gemini_all(lines)
            open("build/narasi.key", "w", encoding="utf-8").write(key)
            return
        except urllib.error.HTTPError as e:
            detail = e.read().decode(errors="replace")[:400]
            if e.code in (400, 401, 403) or "per day" in detail:
                raise SystemExit(f"Gemini menolak permintaan ({e.code}): {detail}")
            print(f"Gemini {e.code}, mencoba lagi: {detail[:150]}")
            time.sleep(180)
    raise SystemExit("Gemini gagal 2 kali (server sibuk). Berhenti agar kuota tidak terbuang; coba lagi nanti, dan jangan pakai loop percobaan ulang.")


def main():
    if "cek-pembuka" in sys.argv:
        mine, recent = opening_words("script.json"), recent_openings()
        print(f'pembuka naskah ini: "{mine} ..."')
        for name, words in recent:
            print(f'  {name}: "{words} ..."' + ("  <- SAMA" if words == mine else ""))
        return
    for i, sc in enumerate(script["scenes"]):
        for j, ln in enumerate(lines_of(sc)):
            text = " ".join(c["s"] for c in ln["chunks"])
            if TAG.sub("", text).rstrip()[-1] not in ".?!":
                print(f'PERINGATAN: kalimat terpotong di adegan "{sc["id"]}": "{text}". Satu baris harus satu kalimat utuh, atau nadanya turun di tengah kalimat.')
    if ENGINE == "gemini":
        # checked before the request, so a script with too much laughter does not cost any quota
        laughs = sum(len(re.findall(r"<(laugh|chuckle)[^>]*>", c["s"])) for sc in script["scenes"] for ln in lines_of(sc) for c in ln["chunks"])
        if laughs > 2:
            raise SystemExit(f"Terlalu banyak tawa: {laughs} tag. Sisakan paling banyak 1, atau 2 kalau keduanya memang lucu.")
        run_gemini()
        return
    for i, sc in enumerate(script["scenes"]):
        for j, ln in enumerate(lines_of(sc)):
            text = " ".join(c["s"] for c in ln["chunks"])
            gaya = ln.get("gaya", "cerita")
            stem = f"build/line_{i}_{j}"
            key = f"{ENGINE}|{VOICE}|{gaya}|{delivery(gaya, text)}|{text}"
            if os.path.exists(stem + ".key") and open(stem + ".key", encoding="utf-8").read() == key:
                continue
            for attempt in range(8):
                try:
                    if os.path.exists(stem + ".wav"):
                        os.remove(stem + ".wav")
                    asyncio.run(edge_line(text, stem, gaya))
                    open(stem + ".key", "w", encoding="utf-8").write(key)
                    break
                except Exception as e:
                    # the service drops requests intermittently; give up only after every attempt failed
                    print(f"mencoba lagi ({type(e).__name__})")
                    time.sleep(2 + attempt * 2)
            else:
                raise RuntimeError(f"TTS failed: {text}")


main()
