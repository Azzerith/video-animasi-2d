# video-animasi-2d

Skill Claude Code untuk membuat video animasi penjelasan 2D berbahasa Indonesia (Shorts/TikTok/Reels, 1080×1920), dengan Bang Mizar sebagai pemeran utama, narasi Gemini TTS, backsound, teks yang mengikuti suara, dan latar 2D semi-3D.

- `SKILL.md`: alur kerja lengkap
- `references/panduan-gaya.md`: aturan naskah, suara, tampilan, gerak dan kedalaman
- `scripts/`: mesin render (`engine.mjs`), narasi (`tts.py`), musik (`audio.py`), dan `make.py`
- `references/contoh-*.mjs`: contoh adegan

Kunci Gemini dibaca dari variabel lingkungan `GEMINI_API_KEY` dan tidak disimpan di repo ini.
