"""Create a video project: python new_project.py <folder>. Safe to re-run: refreshes the engine, keeps script.json and scenes.mjs."""
import os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(HERE, "..", "assets", "template")
dest = os.path.abspath(sys.argv[1])
os.makedirs(dest, exist_ok=True)

for name in ["engine.mjs", "tts.py", "audio.py", "make.py"]:
    shutil.copy(os.path.join(HERE, name), dest)
for name in ["script.json", "scenes.mjs"]:
    if not os.path.exists(os.path.join(dest, name)):
        shutil.copy(os.path.join(TEMPLATE, name), dest)

for tool in ["ffmpeg", "node", "npm"]:
    if not shutil.which(tool):
        sys.exit(f"Missing required tool: {tool}")
if not os.path.exists(os.path.join(dest, "package.json")):
    subprocess.run([shutil.which("npm"), "init", "-y"], cwd=dest, check=True, stdout=subprocess.DEVNULL)
if not os.path.isdir(os.path.join(dest, "node_modules", "@napi-rs")):
    subprocess.run([shutil.which("npm"), "i", "@napi-rs/canvas"], cwd=dest, check=True, stdout=subprocess.DEVNULL)
venv = os.path.join(dest, ".venv")
if not os.path.isdir(venv):
    subprocess.run([sys.executable, "-m", "venv", venv], check=True)
py = os.path.join(venv, "Scripts" if os.name == "nt" else "bin", "python")
subprocess.run([py, "-m", "pip", "install", "-q", "--disable-pip-version-check", "edge-tts", "numpy", "pillow", "faster-whisper"], check=True)
print("Project ready:", dest)
