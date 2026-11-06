---
name: video-animasi-2d
description: Membuat video animasi penjelasan 2D vertikal (9:16, gaya Shorts/TikTok/Reels) berbahasa Indonesia dengan pertanyaan pembuka, contoh "bayangkan kamu", studi kasus nyata, narasi bernada hidup, backsound, dan teks besar yang mengikuti suara, dalam gaya seri yang konsisten. Gunakan skill ini setiap kali pengguna minta dibuatkan video animasi, video pendek, video edukasi, explainer, atau konten Shorts/TikTok/Reels tentang suatu topik atau istilah ("buat video tentang ...", "animasi penjelasan ...", "video seperti efek kupu-kupu tadi", "lanjut video berikutnya"), meskipun tidak menyebut kata "skill" atau gaya tertentu. Tidak untuk mengedit video yang sudah ada atau untuk animasi 3D.
---

# Video Animasi 2D

Menghasilkan MP4 1080×1920, 30 fps, sekitar 80–95 detik. Semua gambar digambar dengan kode (Canvas), jadi tiap video bisa diatur per frame dan dirender ulang dalam beberapa menit.

Penonton lebih paham lewat contoh daripada teori, jadi tiap video berjalan seperti ini: **pertanyaan pembuka → "bayangkan kamu..." → nama istilah → studi kasus nyata → pelurusan → penutup**. Aturan lengkapnya ada di `references/panduan-gaya.md`.

**Nama istilah tidak pernah diterjemahkan**: tetap "Spotlight Effect" di suara, teks, dan judul.

**Kalimat terakhir setiap video selalu "Next, kita bahas apa lagi?"**, diucapkan dan tampil sebagai teks, sebelum judul penutup. Mesin menolak merender kalau kalimat ini tidak ada.

**Bang Mizar adalah pemeran utama di setiap video.** Dia karakter milik pengguna sendiri: pakai `mizar(...)` untuk "kamu" dan semua peran utama, dalam gaya datar yang sama dengan adegan lain, bukan sebagai watermark dan bukan tempelan gambar. Tokoh sejarah atau orang sungguhan tetap memakai `person(...)` dengan label nama. **Bang Mizar selalu berpakaian biasa** (kaos putih). Kalau topiknya butuh tokoh pemimpin, buat aktor terpisah dengan `person(..., { jas: '#1d2431', tie: '#d93a3a', peci: true, shirt: '#f1f3f4', hair: '#16181d' })`, yaitu jas, dasi merah, dan peci hitam, lalu taruh Bang Mizar di sebelahnya sebagai bawahan, penasihat, atau pengamat. Contohnya ada di proyek `mum-effect` dan `normalcy-bias`.

Yang membuat video terasa satu seri adalah mesin di `scripts/engine.mjs` (teks, label pojok, transisi, vignette) dan panduan gaya itu. Variasi datang dari adegannya, bukan dari mengubah mesin.

## Alur kerja

### 1. Tulis naskah

Baca `references/panduan-gaya.md` dan `references/contoh-naskah-kasus-nyata.json`, lalu susun naskah. Hitung kata sebelum membuat suara. Cek pembuka video-video sebelumnya dengan `.venv/Scripts/python tts.py cek-pembuka` (setelah langkah 2), lalu pilih pola pembuka yang berbeda; panduan gaya punya daftarnya. Kalau pengguna hanya memberi topik, langsung tulis tanpa bertanya dulu; pengguna bisa merevisi setelah melihat hasil.

Studi kasus harus sungguhan: cari dengan WebSearch, lalu cek nama, tanggal, angka, dan sebab-akibatnya. Kalau sumber berbeda pendapat, pilih rumusan yang aman untuk semua sumber. Sebutkan saat serah terima mana yang sudah dicek dan mana yang belum.

### 2. Siapkan proyek

```bash
python <skill>/scripts/new_project.py "<folder-kerja>/<nama-topik>"
```

Perintah ini menyalin mesin dan memasang semua kebutuhannya. Jalankan perintah berikutnya dari dalam folder itu.

### 3. Isi `script.json`, lalu buat audio

```json
{ "mesin_suara": "gemini", "voice": "Schedar", "mood": "misteri", "bpm": 84, "scenes": [
  { "id": "perang", "energi": 0.9, "sfx": ["hantam"], "lines": [
    { "gaya": "berat", "jeda": 0.4, "chunks": [
      { "s": "Sebulan kemudian,", "h": ["SEBULAN"], "c": "yellow" },
      { "s": "Perang Dunia Pertama pecah.", "h": ["PERANG", "DUNIA", "PECAH."], "c": "red" }
    ]},
    { "gaya": "cerita", "chunks": [
      { "s": "Tahun seribu sembilan ratus empat belas.", "d": "TAHUN 1914.", "h": ["1914."], "c": "yellow" }
    ]}
  ]}
]}
```

- Di tingkat atas: `mesin_suara` dan `voice` (lihat bagian Mesin suara), `mood` (`misteri` atau `hangat`), `bpm`, dan `musik` (kekerasan backsound, bawaan 0,85).
- Tiap adegan: `id` yang cocok dengan `S.<id>` di `scenes.mjs`, `energi` 0–1 untuk musik, dan `sfx` opsional.
- Tiap baris dalam `lines` adalah **satu kalimat utuh**, berisi `gaya` (cara bicara), `jeda` opsional (hening sesudah baris, dalam detik), dan `chunks` (potongan teks 1–3 kata di layar). Potongan teks boleh banyak, tetapi jangan memecah satu kalimat menjadi beberapa baris: tiap baris dibacakan terpisah dan nadanya turun di ujung, sehingga terdengar kaku. `make.py audio` memberi peringatan kalau ada kalimat terpotong.
- Tiap potongan: `s` yang diucapkan, dengan angka ditulis sebagai kata karena narator bisa salah membacanya. `d` yang ditampilkan kalau beda dari `s`. `h` kata yang diwarnai, harus sama persis dengan kata tampilan termasuk tanda bacanya (`"1914."`). `c` warnanya: `cyan`, `yellow`, `orange`, `red`, `lime`.

```bash
python make.py audio
```

Perintah ini mencetak durasi tiap adegan dan perbandingan level musik. Kalau total lebih dari sekitar 95 detik, pangkas naskah, dengan sadar bahwa itu memakai satu permintaan Gemini lagi. Target musik −15 sampai −11 dB; kalau di luar rentang, ubah `musik`. Audio dibuat sebelum adegan karena waktu tiap kata menentukan kapan gambar bergerak.

### 4. Tulis adegan di `scenes.mjs`

Satu fungsi `S.<id> = (c, t, s) => {...}` per adegan. Fungsi menggambar seluruh frame dari nol pada waktu `t`. Sinkronkan gerakan dengan ucapan memakai `s.caps[i].t0`, jangan dengan detik yang ditulis tangan, supaya tetap pas kalau naskah berubah. Kalau naskah dipangkas, periksa ulang indeks `s.caps[i]`.

Tiga aturan gerak berlaku untuk setiap video (detailnya di bagian "Gerak dan kedalaman" panduan gaya):

- **Latar 2D semi-3D.** Bangun tiap latar sekali sebagai beberapa `layer()` dengan kedalaman berbeda (langit, jauh, tengah, lantai berperspektif, depan yang diburamkan), lalu gambar adegan dengan `stage()`. Kamera bergeser dan mendorong pelan sehingga lapisan bergerak dengan kecepatan berbeda (parallax). Beri tokoh `shadow()` di kakinya.
- **Zoom.** Tiap adegan yang lebih dari sekitar 5 detik punya setidaknya satu zoom ke benda yang sedang diucapkan, lewat `zoom: [{ t: s.caps[i].t0, x, y, z: 1.3 }, { t: s.caps[j].t0, z: 1 }]` di `stage()`. Waktunya selalu dari `s.caps`.
- **Tidak ada layar kosong.** Sejak frame pertama adegan sudah ada isi utama (tokoh, benda, atau diagram), bukan cuma latar. Tiap potongan teks memunculkan atau mengubah sesuatu, dan tidak ada jeda lebih dari sekitar 1,5 detik tanpa perubahan di layar.

Bang Mizar muncul di adegan pembuka, semua adegan "bayangkan kamu", dan penutup. Mulutnya otomatis bergerak mengikuti narasi; beri `serious: true` saat tegang. Daftar alat ada di komentar paling atas `engine.mjs`. Contoh lengkap:
- `references/contoh-semi3d.mjs`: pola latar semi-3D, `stage()`, bayangan, dan zoom. Mulai dari sini untuk setiap video baru.
- `references/contoh-kasus-nyata.mjs`: contoh utama dari video Dunning-Kruger Effect, dengan naskahnya di `contoh-naskah-kasus-nyata.json`.
- `references/contoh-butterfly-revisi.mjs`: halte, bus, percabangan, peta, domino, penghitung, papan daftar. Gambar kupu-kupunya ada di `references/contoh-art.mjs`.
- `references/contoh-efek-kupu-kupu.mjs`: pola tambahan seperti grafik, kartu angka, dan kisi kartu.

Buat ilustrasi baru yang sesuai topik. Isi juga `LABEL`, `brand`, `output`, dan ikon kecil topik pada `run({...})`.

### 5. Periksa, baru render penuh

```bash
python make.py preview
```

Buka `build/sheet-1.png`, `build/sheet-2.png`, dan seterusnya dengan Read. Tahap ini cepat, jadi perbaiki di sini, bukan setelah render penuh. Periksa:

- Elemen tidak saling menimpa, termasuk label di atas tokoh dan garis. Ini masalah paling sering.
- Tidak ada teks atau benda yang terpotong di tepi. Periksa frame besar di `build/stills` untuk teks kecil.
- Objek utama berada di atas y≈1250; tiap adegan jelas maksudnya tanpa suara.
- Tidak ada frame yang hanya berisi latar, terutama di awal adegan dan di jeda antarkalimat. Kalau ada, munculkan isi lebih awal atau tambahkan gerak.
- Zoom tidak memotong tokoh atau label penting.
- Elemen yang seharusnya muncul belakangan belum tampak di awal adegan. Cek dengan `python make.py preview 57.5,59.5,62` untuk detik tertentu.

Lalu:

```bash
python make.py final
```

### 6. Cek file jadi

Ambil beberapa frame dari MP4, termasuk di perbatasan adegan, dengan `ffmpeg -ss <detik> -i <file> -frames:v 1 <png>`. Cek audio:

```bash
ffmpeg -hide_banner -i <file> -af volumedetect -f null -
```

Target rata-rata sekitar −20 dB dan puncak di bawah −1 dB. Angka ini mengukur keseluruhan suara; perbandingan musik dan suara dibaca dari keluaran `make.py audio`.

### 7. Serahkan

Kirim MP4 dengan SendUserFile bila tersedia, atau beri tautannya. Sampaikan dengan jujur:

- Claude tidak bisa mendengar audio, jadi pengucapan dan musik perlu didengar pengguna.
- Fakta mana yang sudah dicek ke sumber, dengan tautannya.
- Suara buatan Gemini: paket gratisnya mungkin memakai isi kiriman untuk peningkatan layanan, dan kuotanya terbatas. Pengguna sudah mencoba meniru suaranya sendiri dengan Seed-VC dan hasilnya tidak mirip, jadi jangan sarankan cara itu lagi.

## Mesin suara

Bawaan: **Gemini TTS, suara Schedar** (`"mesin_suara": "gemini", "voice": "Schedar"`), pilihan pengguna karena lebih natural. Kuncinya di variabel `GEMINI_API_KEY`; jangan pernah menampilkannya atau menulisnya ke file.

- **Hemat kuota:** paket gratis `gemini-3.8-flash-tts` hanya 10 permintaan per hari, dan sudah pernah habis. Seluruh narasi dibuat dalam **satu permintaan**, dan mengubah satu kata saja berarti satu permintaan lagi. Jadi selesaikan dan periksa naskah dulu, lalu jalankan `make.py audio` sekali saja.
- **Server sibuk (503) tetap memotong kuota.** `tts.py` mencoba paling banyak 2 kali lalu berhenti. Jangan membungkusnya dengan loop percobaan ulang di latar belakang: pernah ada percobaan berulang yang menghabiskan kuota sehari tanpa menghasilkan audio. Kalau gagal, beri tahu pengguna dan coba lagi nanti.
- **Kata asing:** tulis dengan ejaan aslinya tanpa ejaan bunyi: `{ "s": "Dunning-Kruger Effect." }`. Angka tetap ditulis sebagai kata.
- **Tawa:** pengguna menilai tawa di setiap kesempatan terlalu banyak. Pakai `<chuckle>` atau `<laugh>` hanya di momen yang benar-benar lucu, biasanya **satu kali per video**, dan tidak sama sekali kalau tidak ada yang lucu. `tts.py` menolak naskah dengan lebih dari 2 tawa.
- **Jeda dan desah:** `<short pause>` dan `<sigh>` boleh seperlunya. Semua tag tidak tampil di layar.
- **Teks mengikuti suara:** audio ditranskripsi dengan Whisper untuk memotong kalimat, mendapat waktu tiap kata, dan membuang bunyi lepas di luar naskah. Mengulang pemotongan tidak memakai kuota: `.venv/Scripts/python tts.py potong`, lalu `.venv/Scripts/python audio.py`.
- **Periksa hasil:** bandingkan transkrip dengan naskah, karena model kadang menambah atau mengubah kata, dan Claude tidak bisa mendengar.
- **Kalau kuota habis atau kunci ditolak:** beri tahu pengguna, dan jangan diam-diam pindah ke suara lain. `gemini-3.8-flash-lite-tts` (lewat `"model_suara"`) punya kuota sendiri tetapi mutunya bisa berbeda, jadi tanyakan dulu. `"mesin_suara": "edge"` memakai `id-ID-ArdiNeural`, gratis tetapi lebih kaku, dan kata asingnya perlu dieja sesuai bunyi.

## Kendala yang sudah diketahui

- **Satu baris panjang:** kode adegan padat dalam satu baris, jadi komentar `//` di tengah baris akan memotong sisa kodenya.
- **Pipa menutupi galat:** `node ... | tail` tampak berhasil walau render gagal. Pakai `make.py`, yang berhenti saat ada galat.
- **Fon:** mesin memakai fon Segoe UI dan Consolas dari `C:/Windows/Fonts`. Di sistem selain Windows, ubah daftar fon di bagian atas `engine.mjs`.
- **Proses yang tertinggal:** kalau perlu menghentikan proses, hentikan proses milik proyek ini saja berdasarkan ID-nya, jangan semua proses Python atau Node.
