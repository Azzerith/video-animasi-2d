"""One entry point, run from inside a project folder. Stops with a non-zero exit on the first failing step.
  python make.py audio    narration (only changed lines), timing, music mix
  python make.py preview  one still per caption, then build/sheet.png
  python make.py final    full MP4 in output/
"""
import glob, os, subprocess, sys

PY = os.path.join(".venv", "Scripts" if os.name == "nt" else "bin", "python" + (".exe" if os.name == "nt" else ""))
if os.path.abspath(sys.executable).lower() != os.path.abspath(PY).lower():
    # all dependencies live in the project venv
    sys.exit(subprocess.run([PY, __file__, *sys.argv[1:]]).returncode)

from PIL import Image


def sheet(cols=8, rows=3, w=240):
    # several small pages: one huge sheet gets downscaled when read and small labels become unreadable
    for old in glob.glob("build/sheet*.png"):
        os.remove(old)
    files = sorted(glob.glob("build/stills/*.png"))
    h = w * 1920 // 1080
    per = cols * rows
    for page in range(-(-len(files) // per)):
        part = files[page * per:(page + 1) * per]
        out = Image.new("RGB", (cols * (w + 4), -(-len(part) // cols) * (h + 4)), "#333")
        for i, f in enumerate(part):
            out.paste(Image.open(f).convert("RGB").resize((w, h)), ((i % cols) * (w + 4), (i // cols) * (h + 4)))
        out.save(f"build/sheet-{page + 1}.png")
    print(f"build/sheet-1..{-(-len(files) // per)}.png: {len(files)} frames in time order, {per} per page")


step = sys.argv[1] if len(sys.argv) > 1 else "final"
if step == "audio":
    subprocess.run([PY, "tts.py"], check=True)
    subprocess.run([sys.executable, "audio.py"], check=True)
elif step == "preview":
    subprocess.run(["node", "scenes.mjs", "--at", sys.argv[2] if len(sys.argv) > 2 else "auto"], check=True)
    sheet()
elif step == "final":
    subprocess.run(["node", "scenes.mjs"], check=True)
else:
    sys.exit(__doc__)
