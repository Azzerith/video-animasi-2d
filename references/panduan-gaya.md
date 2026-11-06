# Panduan gaya

## Naskah

Panjang 170–195 kata terucap, sekitar 80–95 detik (kira-kira 2,2 kata per detik dengan suara Schedar, termasuk jeda dan judul penutup). Angka yang dieja dihitung per kata, jadi "seribu sembilan ratus empat belas" sudah 5 kata; sebut tahun hanya kalau perlu. Pakai bahasa lisan seperti mengobrol; lihat bagian Membuat suara terdengar natural.

**Orang lebih paham lewat contoh nyata daripada teori.** Teori paling banyak satu kalimat, dan hanya setelah penonton melihat contohnya.

Urutan wajib:

1. **Pembuka (3–6 detik).** Satu kalimat yang langsung membuat penasaran dan menyentuh penonton sendiri. Jangan membuka dengan definisi atau nama istilah. **Pola pembukanya harus beda dari video-video sebelumnya.** Pengguna menegur karena lima video berturut-turut dibuka dengan "Kenapa ya...". Pilih satu pola dari daftar di bawah, dan `tts.py` menolak naskah yang dua kata pertamanya sama dengan 3 video terakhir.

   | Pola | Contoh |
   |---|---|
   | Pertanyaan "kenapa" (sudah sering, pakai paling jarang) | "Kenapa ya, harga coret bikin kita merasa untung?" |
   | Pengalaman "pernah nggak" | "Pernah nggak, salah kostum dikit, rasanya semua orang ngeliatin?" |
   | Andaikan "gimana kalau" | "Gimana kalau telat lima menit aja bisa ngubah hidupmu?" |
   | Langsung di tengah kejadian | "Jam tujuh lewat lima. Busmu baru aja jalan." |
   | Fakta atau angka mengejutkan | "Lebih dari separuh orang ngeklik link palsu, cuma karena penasaran." |
   | Kutipan atau ucapan | "'Kamu berubah.' Pernah dengar kalimat ini dari teman?" |
   | Tantangan untuk penonton | "Coba jawab dalam tiga detik: siapa paling jago nyetir di keluargamu?" |
   | Membantah anggapan umum | "Katanya, makin pintar orang, makin yakin dia. Ternyata kebalikannya." |
   | Pengakuan sang pencerita | "Jujur, aku pernah merasa paling benar di sebuah rapat." |

2. **"Bayangkan kamu..." (15–20 detik).** Satu kejadian sehari-hari dengan penonton sebagai tokohnya. Ini contoh rekaan, jadi jangan disajikan sebagai fakta. Latarnya dekat dengan kehidupan penonton Indonesia.
3. **"Nah, inilah yang namanya [istilah]." (5–7 detik).** Nama istilah baru muncul di sini, ditambah arti satu kalimat. **Jangan pernah menerjemahkan nama istilah**, baik di suara, teks, label, maupun judul: tulis "Spotlight Effect", bukan "efek lampu sorot", dan "Butterfly Effect", bukan "efek kupu-kupu". Pengguna menganggap terjemahan sebagai kesalahan. Artinya dijelaskan dengan kalimat biasa.
4. **Studi kasus nyata (30–40 detik).** "Dan ini pernah terjadi sungguhan." Satu sampai dua kasus yang sudah dicek ke sumber, dituturkan seperti cerita: siapa, kapan, satu detail spesifik, akibatnya. Lebih baik dua kasus yang kuat daripada tiga yang terburu-buru. Hindari topik yang berat kalau tidak perlu.
5. **Pelurusan (5–10 detik).** Satu salah paham umum atau batas kasusnya, agar videonya tetap jujur.
6. **Penutup (5–10 detik).** Kembali ke contoh "bayangin kamu" di awal, lalu tutup dengan kalimat wajib **"Next, kita bahas apa lagi?"** sebagai baris terakhir, dengan gaya `tanya`. Sesudah itu baru judul muncul. Tulis barisnya persis seperti ini: `{ "gaya": "tanya", "chunks": [{ "s": "Next, kita bahas apa lagi?", "d": "NEXT, KITA BAHAS APA LAGI?", "h": ["NEXT,"], "c": "yellow" }] }`.

Contoh pembuka:

> Gimana kalau telat lima menit aja, bisa ngubah seluruh hidupmu? Bayangin kamu telat lima menit, eh, busnya udah jalan. Kamu naik bus berikutnya, terus ketemu teman lama, dan dia nawarin kamu kerjaan. Hidupmu berubah total, cuma gara-gara lima menit. Nah, inilah yang namanya Butterfly Effect.

Lihat naskah lengkapnya di `contoh-naskah-kasus-nyata.json`.

## Membuat suara terdengar natural

Pengguna menilai suara yang datar dan yang kaku sama-sama gagal. Suara sintetis paling terdengar natural kalau naskahnya memang ditulis untuk diucapkan, jadi perbaikan terbesar ada di kata-kata, bukan di pengaturan.

**1. Tulis seperti mengobrol dengan teman.**
- Pakai kata lisan: "gimana", "bayangin", "nggak", "kayak", "cuma", "gara-gara", "makanya", "padahal".
- Sisipkan partikel seperlunya, paling banyak satu per dua kalimat: "lho", "kan", "ya", "sih", "nih", "dong".
- Hindari kata buku seperti "merupakan", "tersebut", "dikarenakan", "yakni".
- Baca kalimatnya dalam hati. Kalau tidak akan diucapkan begitu ke teman, tulis ulang.

| Kaku | Natural |
|---|---|
| Bagaimana kalau telat lima menit mengubah seluruh hidupmu? | Gimana kalau telat lima menit aja, bisa ngubah seluruh hidupmu? |
| Busmu sudah pergi. | Eh, busnya udah jalan. |
| Dia menawarkan pekerjaan. | Terus dia nawarin kamu kerjaan. |
| Tidak benar-benar menciptakan tornado. | Kupu-kupunya sih nggak bikin tornado, ya. |

**2. Satu baris, satu kalimat utuh.** Mesin membacakan tiap baris terpisah, dan nadanya turun di ujung. Kalimat yang dipotong jadi beberapa baris terdengar seperti orang membaca daftar. Yang salah: `"Tepat di depan Gavrilo Princip,"` lalu `"pria yang ingin membunuhnya."` sebagai dua baris. Jadikan satu baris dengan koma, dan biarkan teks di layar yang terpotong lewat `chunks`.

**Kata asing ditulis ejaan aslinya.** Suara Schedar bisa membacanya langsung: `{ "s": "Spotlight Effect." }`. Ejaan bunyi seperti "spotlait ifekt" hanya untuk `"mesin_suara": "edge"`.

**3. Atur irama dengan tanda baca.** Koma memberi jeda napas, tanda tanya menaikkan nada, dan titik menurunkan nada. Campur kalimat pendek dan sedang, karena semua kalimat yang sama panjang terdengar seperti mesin.

**4. Pakai `gaya` secukupnya.** Sebagian besar kalimat cukup `cerita`. Gaya lain hanya untuk momen yang memang berbeda. Pada Gemini, `gaya` menjadi arahan akting untuk kalimat itu.

| `gaya` | Dipakai untuk | Contoh |
|---|---|---|
| `cerita` | Penuturan biasa, bawaan | "Tahun 1914, di Sarajevo." |
| `tanya` | Pertanyaan | "Gimana kalau...?" |
| `hangat` | Bicara dekat dengan penonton | "Bayangin kamu..." |
| `tegang` | Membangun ketegangan | "Tepat di depan pria yang ingin membunuhnya." |
| `berat` | Fakta besar, paling banyak dua kali per video | "Sebulan kemudian, Perang Dunia Pertama pecah." |
| `antusias` | Kejutan, angka besar | "8,5 juta komputer langsung mati!" |
| `cepat` | Hal yang menumpuk cepat | "Penerbangan batal, rumah sakit kacau, bank ikut kena." |

**5. Pakai jeda hanya untuk kejutan.** `"jeda": 0.4` sebelum fakta besar sudah cukup, paling banyak 2–3 kali per video.

**Tawa:** biasanya satu kali per video, di puncak kelucuannya, misalnya saat perampok berlumur air lemon ketangkap. Jangan tertawa di pembuka, di penutup, saat membahas hal serius, atau sekadar supaya terdengar santai. Kalau tidak ada yang lucu, tidak perlu tawa sama sekali.

**Batasnya:** ini tetap suara sintetis. Claude tidak bisa mendengar hasilnya, jadi pengguna yang menilai.

## Backsound

Video tidak boleh terasa sepi. `audio.py` membuat pad, bass, arpeggio, dan drum lembut, yang bereaksi terhadap `energi` tiap adegan (0–1): 0,3–0,4 untuk adegan tenang, 0,5–0,7 untuk cerita, 0,85–0,95 untuk puncak. Buat turun-naik, jangan datar.

`make.py audio` mencetak perbandingan level musik dan suara. Target **−15 sampai −11 dB**; atur `"musik"` di `script.json` (bawaan 0,72) kalau di luar rentang. Pakai `sfx` di adegan penting: `hantam` untuk fakta besar, `alarm`, `mesin`, `wind`, `rain`, `storm`, `typing`, `beeps`, `flutter`.

## Warna teks

Warnai kata kuncinya, biasanya satu per potongan, atau dua kalau menyatu seperti "8,5 JUTA". Kata pengisi tetap putih. Warna membawa arti: `red` untuk bahaya atau penyangkalan, `yellow` untuk nama, angka, dan waktu, `cyan` untuk tokoh atau konsep utama, `orange` untuk hal yang menarik perhatian, `lime` untuk tempat atau hal positif. Kalau topiknya tentang warna, kata "MERAH" tentu memakai `red`.

## Tampilan

- **Ilustrasi 2D datar:** bentuk sederhana, gradien lembut, tanpa garis tepi tebal. Karakter sengaja sederhana.
- **Pemeran utama:** Bang Mizar (`mizar()`): rambut hitam menyamping, kacamata putih, kaus putih lengan panjang, celana gelap. Dia menjadi "kamu" dalam contoh. Tokoh lain memakai `person()`, dan warnanya dibedakan.
- **Palet:** latar malam biru tua (`#0d1826` sampai `#04080d`) sebagai dasar. Selingi adegan terang, terutama di bagian "bayangkan kamu", agar terasa sehari-hari.
- **Tata letak:** objek utama di y 200–1250. Teks otomatis di y≈1385. Label pojok memakai y 66–192. Keterangan kecil pakai `note()`. Adegan terang yang turun melewati y=1150 perlu `captionBand()`.
- **Selalu ada gerakan:** kamera semi-3D, zoom, partikel, atau goyangan kecil. Lihat bagian "Gerak dan kedalaman".
- **Muncul tepat waktu:** elemen muncul saat kata terkaitnya diucapkan (`back(prog(t, s.caps[i].t0, s.caps[i].t0 + 0.3))`).
- **Teks di dalam gambar:** pakai `fitText` kalau panjangnya bisa berubah.

## Gerak dan kedalaman

Pengguna ingin motion yang enak dilihat dan tidak ada layar kosong yang lama. Tiga aturan ini wajib di setiap video, alatnya ada di `engine.mjs` dan contohnya di `contoh-semi3d.mjs`.

**1. Latar 2D semi-3D.** Gaya gambarnya tetap 2D datar, tapi latar dibangun dari beberapa lapis dengan kedalaman berbeda:

| Lapis | Kedalaman | Isi | Blur |
|---|---|---|---|
| Langit | 0,05 | gradien, matahari, awan | 0 |
| Jauh | 0,3 | siluet gedung, bukit | 2–3 px |
| Tengah | 0,6 | gedung, rak, dinding | 0 |
| Lantai | 1 | `perspFloor()` dengan garis menuju titik hilang | 0 |
| Depan | 1,3 | tiang, daun, benda dekat kamera | 5–7 px |

`stage(c, t, s, set, actors, { pan, push })` menggerakkan kamera pelan sepanjang adegan: `pan` 50–140 px, `push` 0,03–0,1. Tokoh dan benda utama digambar di dalam `actors`, pada lantai, dengan `shadow()` di kaki. Lapisan dibuat sekali di luar fungsi adegan supaya render tetap cepat. Adegan diagram tanpa latar tetap memakai lantai berperspektif dan bintang atau partikel di belakang, bukan latar polos.

**2. Zoom.** Zoom mengarahkan mata penonton ke benda yang sedang diucapkan. Tiap adegan yang lebih dari sekitar 5 detik punya setidaknya satu zoom: masuk ke benda saat kata itu diucapkan (z 1,2–1,4), lalu keluar lagi (`z: 1`) di ketukan berikutnya. Waktunya dari `s.caps[i].t0`. Jangan zoom terus-menerus di setiap adegan berurutan, karena penonton jadi pusing. Selingi dengan adegan yang hanya bergeser pelan.

**3. Tidak ada layar kosong.** Frame yang hanya berisi latar terasa mati. Sejak frame pertama adegan, isi utamanya sudah tampak. Tiap potongan teks memunculkan atau mengubah sesuatu: badge, angka, gerak tokoh, zoom. Jeda tanpa perubahan paling lama sekitar 1,5 detik, termasuk saat narator diam di antara kalimat. Benda yang masuk dari luar layar (bus, kapal) mulai dari posisi yang sudah sebagian terlihat.

## Jenis adegan

Pakai 10–14 adegan, 3–10 detik per adegan. Adegan terakhir biasanya lebih panjang karena mesin menambah 3,6 detik untuk judul. Contoh ada di `contoh-butterfly-revisi.mjs` (K) dan `contoh-efek-kupu-kupu.mjs` (E). Contoh terbaru ada di `contoh-kasus-nyata.mjs`:

| Jenis | Isi | Contoh |
|---|---|---|
| Benda besar | Satu objek dan tanda tanya untuk pembuka | `S.tanya` (K) |
| Kehidupan sehari-hari | Bang Mizar di halte, bus, kantor | `S.halte`, `S.bus` (K) |
| Percabangan | Dua jalan hidup dengan label | `S.cabang` (K) |
| Suasana | Latar lengkap dengan objek bergerak | `S.istilah` (K), `S.texas` (E) |
| Peta sederhana | Rute yang tergambar pelan, beri label "Peta sederhana" | `S.belok` (K) |
| Rantai akibat | Domino berlabel | `S.perang` (K) |
| Penghitung | Layar berubah dan angka naik | `S.crash` (K) |
| Papan daftar | Baris yang berubah satu per satu | `S.bandara` (K), `S.forecast` (E) |
| Kartu angka | Angka besar dan penanda perbedaan | `S.number` (E) |
| Grafik | Data yang tergambar pelan-pelan | `S.graph` (E) |
| Coret | Hubungan sebab-akibat yang dicoret | `S.notcause` (E) |
| Penutup | Kembali ke gambar awal, lalu `endTitle` | `S.ending` (K) |

Grafik sebaiknya memakai data sungguhan. Kalau berupa ilustrasi atau penyederhanaan, beri keterangan kecil.

## Jaga keterbacaan

- Masalah paling sering adalah elemen yang saling menimpa: label menimpa kepala tokoh, atau teks menimpa garis grafik. Letakkan label di sisi kosong, dan periksa gambar yang diperbesar.
- Elemen kecil terang di atas latar terang terlihat berantakan. Objek gelap perlu latar lebih terang di belakangnya.
- Perhatikan benda yang keluar layar saat bergerak, misalnya domino terakhir.
- Tokoh sungguhan digambar sebagai karakter umum dengan label nama, bukan mirip wajah aslinya. Peristiwa kekerasan atau tragedi ditampilkan tanpa senjata, darah, atau ledakan.
