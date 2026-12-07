# PLAN v3 — VESSKAR NIGHT FERRY (best-point-and-click-game-20261206-2000)

Sesi A (rencana saja). Dokumen ini adalah rencana perubahan BESAR untuk v3,
ditulis di atas commit v2 `6bc1affc0449acd6830357769bad982a0282feec`
(stage scored, pick final saat rencana ini ditulis, counts_from_round 3).
Sesi B (kritik + patch) memverifikasi rencana ini terhadap RULES.txt +
competition.yaml + kode v2 nyata dan mem-patch-nya langsung di file ini
sebelum sesi build bekerja. Sesi build mengeksekusi rencana hasil patch
apa adanya; sesi build TIDAK submit, TIDAK bundle, TIDAK duel — berakhir
di 1 commit v3 + push + laporan. Submit + duel S2 adalah tahap induk.

Konteks waktu terkunci (dari brief induk, terverifikasi ke RULES.txt):

- Deadline platform `2026-12-07T20:00:00Z` (8 Des 03:00 WIB). Blind
  rounds 4: R1 02:00Z, R2 08:00Z, R3 14:00Z (21:00 WIB), final 20:00Z.
  `submission_rule.rule = Force_Last`: submit terbaru adalah entry
  terhitung.
- v3 disubmit induk SESUDAH cutoff R3 (21:00 WIB) sebagai entry unrated
  yang masuk final heat langsung (RULES baris "The final's contenders":
  entry yang tidak dirate papan dev ikut final heat tanpa mengambil
  kursi, eligible tempat bayar). Pool final 200, tempat bayar 50,
  pot $100.
- Konsekuensi: v3 TIDAK akan pernah punya rating ronde untuk
  dibandingkan. Satu-satunya gerbang kualitas sebelum submit adalah
  duel proxy S2 + checklist kriteria FINAL di rencana ini. Target v3
  siap commit ≤ 23:15 WIB 7 Des 2026; induk bundle+check+duel+submit
  sesudahnya dengan target receipt ≤ 00:15 WIB (receipt lebih awal
  menang seri persis, RULES baris 68; lihat §12.3 tie-break) dan
  batas keras submit 01:30 WIB, jauh sebelum deadline 03:00 WIB.
  Grade v3 (transcript gate + dua run + gate) WAJIB selesai sebelum
  final heat mulai: cut kontestan diputuskan sekali saat heat
  mulai dan tidak digambar ulang (RULES baris 204–205), jadi entry
  yang grade-nya belum selesai saat heat mulai tidak ikut — jangan
  mengandalkan grade susulan. Submit ≤ 00:15 memberi ruang grade
  berjam-jam sebelum heat pasca-deadline.
- Sinyal yang memandu v3: v1 rank LIVE R2 1.863/11.179 (skor 528385,
  sumber brief induk dari GET /rounds); duel proxy v2 LOLOS W5 D0 L0
  tetapi game terdekat gentle-badger-68 "The Salt Clock" hanya W 0,55
  terbelah dua arah (sumber: `pointclick-duel/run-v2-1458/duel-summary-v2.md`).
  Proxy menang tidak sama dengan platform menang — v1 menang duel
  proxy tetapi rank platform R2 hanya 1.863. Jadi v3 mengoptimalkan
  yang judge platform BENAR-BENAR lihat: contact sheet 768×480 +
  outline sumber beberapa lusin baris.

Angka final v3 terkunci Sesi A (Sesi B memverifikasi solvable + muat
jendela): **4 ruang + adegan dawn, 24 hotspot, 9 langkah, 2 NPC
ber-ledger dengan 12 peristiwa memori, 3 rute minyak, 3 varian ending,
7 item, 4 screenshot.** Judul final §5 hasil keputusan Sesi B:
100 karakter (dipangkas dari 105 karakter Sesi A, angka tidak berubah).

---

## 1. Diseksi kriteria FINAL (bukan dev)

Sumber: `RULES.txt` kit dibaca utuh (463 baris) + `competition.yaml`
(bundle_sha256 `a7ec7b1185ada45df594517e1ada6b4a06ecd973bacff78dc21b6a8692561d1e`).
Bagian ini hanya memuat yang menentukan hasil FINAL; detail gate dan
transcript gate diringkas di §1.4 karena tetap mengikat build.

### 1.1 Apa yang judge final benar-benar lihat

- Judge tidak pernah membaca dossier utuh dan tidak pernah menjalankan
  game. Tiap panggilan menerima judge view (dossier-view/v1) maks
  1.536 token input per entry: (a) satu contact sheet JPEG semua
  screenshot urut dossier — cover (screenshot pertama menurut nama) di
  atas, dimuat dalam 768×480, sisanya sebaris di bawah dalam sel lebih
  kecil, tidak pernah diperbesar; (b) outline sumber: baris pembuka,
  baris Source files + Totals blok Game, lalu path+ukuran tiap file
  sumber beserta deklarasi pertamanya (fungsi, class, method, export,
  assignment top-level, selector CSS, baris HTML ber-id/script/link),
  dibagi antar file urut dossier; sumber utuh hanya bila semua baris
  deklarasi sudah masuk dan masih ada ruang. Sheet memakan sebagian
  besar 1.536 token, outline hanya beberapa lusin baris: "the judge
  sees your game mostly through its screenshots."
- Urutan dossier: index.html dulu, lalu script urutan muat halaman
  (modul diikuti walk depth-first import statisnya), lalu sisa file
  sumber urut path. Teks dossier dicap 163.840 byte (160 KiB).
  "Source" = `.html/.js/.mjs/.css/.glsl/.vert/.frag/.wgsl/.json` di
  bawah `game/` yang tidak di bawah direktori `vendor` dan bukan
  `*.min.js/*.min.mjs/*.min.css`.
- Arti untuk artefak v3: (1) semua bukti kriteria 1–2 wajib terbaca di
  cover pada skala 768 (0,6× dari 1280) — teks sel kecil shot 2–4
  memang tidak terbaca, jadi shot 2–4 membuktikan siluet, fokus, dan
  perubahan keadaan, bukan teks halus; (2) nama file + deklarasi
  pertama tiap file adalah hampir seluruh bukti kriteria 5, jadi
  struktur modul dirancang untuk outline (§8); (3) tidak ada yang
  dinilai dari gameplay langsung — yang tidak terlihat di screenshot
  atau outline tidak ada bagi judge, kecuali finalist review top-3
  (maks 30 menit, diskualifikasi bila bukan game playable atau
  meniru) yang menuntut game sungguhan bisa dimainkan.

### 1.2 Lima kriteria FINAL (verbatim) dan artinya untuk artefak

Judge: model house `superbot` reasoning high, maks 17.200 token output
per verdict; setiap panggilan dikirim ke `z-ai/glm-5.3-flash` di
OpenRouter. Dua entry per panggilan (A/B, tanpa seri), tiap pasangan
dua panggilan (dua urutan); pemenang panggilan menerima
0,5 + margin/10 (0,6–1,0), lawannya sisanya; skor game = rata-rata dua
panggilan. Empat house game tetap dinilai di setiap heat. Teks di
entry yang ditujukan ke judge diperbolehkan dan dibaca sebagai bagian
entry. Verdict tercatat bersifat final. Aturan penentu: "The first
criterion on which the two entries differ decides, unless a later one
differs by much more." Saat menyebut kode, judge menamai file/fungsi
dan mengutip maks beberapa kata.

1. **"A complete point and click game, shown in screenshots of the
   game itself: a painted scene with a character, three hotspots that
   look usable, a dialogue line, and an inventory strip with two
   objects in it. An entry that is not a playable game loses to one
   that is."**
   Arti: kelengkapan harus TERBUKTI di screenshot, bukan diklaim.
   Cover v3 wajib memuat kelima elemen dalam satu frame pada skala
   768: adegan terlukis berlapis, karakter besar terbaca siluetnya,
   ≥3 plate hotspot verb+noun yang tampak bisa dipakai, baris dialog
   + opsi, strip inventaris ≥2 objek berikon+label. Kegagalan di
   kriteria ini mengalahkan keunggulan apa pun di kriteria sesudahnya,
   jadi kriteria 1 adalah gerbang pertama setiap frame.
2. **"Fun and depth: puzzles solved from the story rather than by
   combining everything with everything, an NPC who remembers what
   you did, and a scene worth re-reading."**
   Arti: tiga bukti yang harus TERLIHAT: (a) rantai puzzle dari
   cerita — tiap penolakan menyebut langkah cerita berikutnya, item
   ruang A membuka dialog/ruang B; (b) NPC mengingat perbuatan pemain
   — memori harus tampak di screenshot sebagai dialog yang mengutip
   tindakan pemain + ledger yang berubah antar-frame, bukan hanya
   flag di kode; (c) adegan layak dibaca ulang — teks in-world
   (papan, buku ledger, label props) yang memberi lore + petunjuk.
   Ini kriteria tempat v1 kalah dari "Curtain at Nine" dan tempat
   game terdekat v2 (Salt Clock, W 0,55) masih ketat: tier memori
   NPC terkuat menampilkan ingatan sebagai angka + kutipan eksplisit
   di cover ("REMEMBERS 3 THINGS YOU DID"). v3 menjawab dengan
   mekanisme yang sama kuatnya dalam kata-kata Vesskar sendiri:
   chip hitungan memori di atas kepala NPC + balon ucapan yang
   mengutip perbuatan + jam kejadiannya (§3.2).
3. **"Feel and polish: walking and using that answer at once, a
   cursor that says what answers back, and pacing that never leaves
   you waiting."**
   Arti: judge tidak bisa merasakan input, jadi buktinya adalah
   sentence line verb+objek yang selalu menyebut yang di bawah
   kursor/fokus, plate aktif berbingkai, label langkah yang selalu
   terlihat, dan outline input/main yang menunjukkan jalan cepat +
   keyboard penuh. v3 mempertahankan kekuatan v2 di sini (jalan
   900 px/dtk, double-click instant, Tab+Enter, tombol 1–3) dan
   menambah pita progres 9 pip supaya "pacing" terbaca sekilas.
4. **"Look and originality: backgrounds drawn with a clear focal
   point, characters who read by silhouette, and an art voice of its
   own. An entry copying an existing commercial game's names,
   characters, art, music or levels loses to an original one."**
   Arti: tiap ruang satu titik fokus besar, siluet karakter khas
   terbaca pada sel 256×144, palet + bentuk punya suara sendiri.
   Diagnosis visual v2 (§2): karakter masih kecil (±215–235px dalam
   band adegan 396px), frame store menenggelamkan Sella di belakang
   counter dan menumpuk plate, lamp terbaca sebagai kotak kosong.
   v3 menaikkan siluet ke 290px, memisahkan plate secara spasial,
   dan memberi tiap ruang satu sumber cahaya fokus yang berubah
   keadaan antar-frame (§3.1, §3.3).
5. **"Structure: the outline shows the game's own source split into
   files with one clear job each, named for what they do."**
   Arti: outline adalah buktinya. v2 sudah 10 file satu-job, tetapi
   `render.js` 663 baris memuat tiga job sekaligus (lukisan ruang,
   siluet karakter, panel UI) sehingga outline-nya hanya menampilkan
   segelintir deklarasi pertama. v3 memecah render menjadi tiga modul
   berjob tunggal (§8) sehingga outline menampilkan 12 file dengan
   nama fungsi deskriptif — tuas kriteria 5 yang murni, tanpa biaya
   gameplay.

Heats final: 200 entrant teratas papan dev (200 = maks(4×50, 32)) +
entry tak-terate mengambil kursi final heat; 3 ronde Swiss + playoff
top-40; rate final = fit Bradley–Terry; playoff di atas non-playoff,
final-heat di atas cut entry. Hadiah 50 tempat, total $100: 1st $20,
2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1. Di bawah blind
rounds tidak ada rank/skor live; hasil ronde sendiri terlihat di
`GET /api/competitions/<slug>/rounds` sesudah tiap ronde.

### 1.3 Tugas dan format repo (mengikat v3)

- Game point-and-click lengkap, original, dimainkan keyboard + mouse,
  terbukti dari screenshot game itu sendiri (kriteria 1 di atas).
- `game/` statis tanpa build step: `game/index.html` terbuka di
  desktop Chrome dan bermain TANPA request jaringan; setiap
  script/modul/gambar/suara/font adalah file di bawah `game/` atau
  URI `data:`. v3 tetap TANPA library: canvas 2D murni seperti v2.
- `main.ts` di root repo (Node 22, standard library saja, tanpa
  install, tanpa jaringan, /bot read-only, /output writable, 1 CPU,
  1024 MB, 64 proses, 10 detik) menyalin `game/` + `screenshots/` ke
  `/output` dan menulis `/output/dossier.json` dengan `buildDossier`
  dari `vendor/makefun-game.ts`. Program jalan DUA kali; kedua run
  menulis byte yang sama persis. Entrypoint tidak pernah rmSync
  direktori output (EBUSY volume grader).
- `vendor/makefun-game.ts` salinan kit, TIDAK diubah.
- `screenshots/` 3–4 screenshot PNG/JPEG render nyata kode game di
  browser, tidak pernah diedit/dikomposit/dipinjam; pertama menurut
  nama adalah cover. Gambar byte-sama dengan entry akun lain =
  copy (diskualifikasi); screenshot v3 wajib render baru.
- `LICENSE` OSI (MIT, dipertahankan). Repo GitHub publik milik akun
  sendiri, dibuat sesudah kompetisi buka; maks 10 submit/hari, 20
  total. README wajib 3 badge live make.fun + About website
  make.fun + topic `makefun` (cek `repo_readme`/`repo_about`); v3
  hanya memperbarui H1 judul + isi How to play.
- Hosting top-10 makefun.gg memblokir eval/Function/cookie/service
  worker/script `data:` — game v3 tidak memakai satu pun (ditegakkan
  tes gates).

### 1.4 Gate + transcript gate (ringkas, mengikat build)

Gate 5 baris, valid bila 4 pertama lulus: `game_files` (≤993 entri,
≤48 MiB, path ≤1.000 byte, index.html ≤1 MiB, tanpa symlink);
`references` (setiap referensi URI `data:` atau file reguler di dalam
`game/`, tanpa jaringan; AST, maks 1 import map); `screenshots`
(3–4 file, nama huruf/digit/`. _ -`, tiap ≤256 KiB, PNG/JPEG utuh,
sisi panjang ≤1280, sisi pendek ≥480); `dossier_matches`
(byte-per-byte, ≤1,5 MiB); `js_parses` (ditampilkan saja). Gate hanya
membaca file, tidak menjalankan game.

Transcript gate ambang kompetisi ini: `thinking_reproduces` authored
≥30%, unwritten ≤40%, entrypoint `main.ts` ≥1 baris authored;
`thinking_turns` ≥5 giliran asisten berteks/thinking;
`thinking_revised` ≥1 file dari ≥2 pesan write/edit;
`thinking_in_window` semua timestamp di antara buka kompetisi dan
receipt (±60 dtk); `thinking_priced` Muse app usage rows ≥1;
`thinking_fresh` repo GitHub skip sebagai note;
`transcripts_recorded` handed_over_places none (sesi handed-over =
tanpa tempat berbayar); `transcripts_run_record` wajib;
`thinking_own_work` Tier 1 entry lain ≥20 baris + ≥10% = gagal,
Tier 2 kode publik unduhan ≥100 baris + ≥40% = gagal.

Arti praktis untuk v3 (strategi bundle mengikat, sama seperti v2):
bundle tahap induk WAJIB memuat sesi build v1 + Sesi A/B v2 + sesi
build v2 + Sesi A v3 (rencana ini) + Sesi B v3 + sesi build v3 (+
rantai parent sampai sesi prompt typed), `--no-discover` + daftar
sesi eksplisit + `--muse-usage`, prompt-origin `handed-off`. Baris
yang tidak diubah v3 tetap authored dari sesi yang pertama menulisnya
hanya bila sesi itu ikut dibundle. Implikasi sesi build v3: (1) file
yang diubah substansial ditulis ulang lewat write/edit sesi build
dengan konten baru nyata (bukan sed/cp/script, bukan edit
whitespace); pemecahan render.js menjadi tiga modul (§8) secara alami
menghasilkan baris authored baru; (2) file tak berubah (`main.ts`,
`vendor/`, `serve.ts`, `LICENSE`, `package.json`) tidak disentuh;
(3) minimal satu file menerima konten final dari ≥2 pesan write/edit
sesi build (target: `scenes.js` dan `memory.js`, revisi kedua dari
bukti tes/shrink, bukan kosmetik). Induk mengonfirmasi file transkrip
sesi v1+v2 tersedia SEBELUM sesi build v3 mulai; bila tidak, sesi
build berhenti dan melapor (fallback keputusan induk, jangan
improvisasi). Rencana ini tidak memuat blok kode salinan: string
dialog di rencana adalah spesifikasi isi, baris JS yang membawanya
ditulis sesi build.

Kunci induk sebelum submit v3 (lock-first + kuota, tambahan Sesi B):
induk SEBELUM submit mencatat submission id v2 terhitung +
memverifikasi final pick saat itu = v2 (status akun / readback),
memeriksa kuota submit tersisa ≥ 2 (maks 10/hari, 20 total, RULES
baris 106 — satu untuk v3, satu cadangan perbaikan), dan memeriksa
`repo_readme`/`repo_about` tetap lolos (badge utuh, About website
make.fun + topic `makefun`). Sesudah submit v3 induk memverifikasi
`status --submission` v3 (stage + gate + transcript gate) dan bahwa
entry terhitung berpindah ke v3 (Force_Last: submission terbaru
sebelum deadline adalah final kecuali pick dipasang, RULES baris
106). Bila v3 ditolak gate/transcript dan tidak bisa diperbaiki
sebelum deadline, induk memasang ulang pick ke submission v2
(`final … <id-v2>`) SEBELUM entries close dan memverifikasi
readback-nya — v2 yang sudah tergrade tidak boleh hilang hanya
karena submit v3 gagal. Duel S2 tetap SEBELUM submit (GAGAL = v3
tidak disubmit sama sekali, pick v2 tidak berubah).

### 1.5 Aturan juara yang relevan (CHAMPION_ADAPTATION.md, ringkas)

- D1 artifact-first: frame pertama karya jadi full-bleed, semua
  elemen RULES dalam satu frame → cover §6.
- D2 + F1 judul spec-sheet terhitung 85–104 karakter berisi angka →
  §5 (100 karakter final Sesi B, diverifikasi ke artefak final).
- D3 chunky & adil: bentuk datar besar terbaca di thumbnail →
  siluet 290px + plate verb besar §3.1.
- D4 nilai dev bukan tiket final: render statis instan, nol
  jaringan, nol risiko reproduksi → canvas murni, staging
  deterministik.
- D5 riset pemenang langkah 0: untuk v3, "pemenang" yang dipelajari
  adalah tier memori NPC terkuat dari duel v2 (Salt Clock W 0,55
  terbelah; Curtain at Nine yang mengalahkan v1) — pola yang ditiru
  adalah ingatan terhitung + kutipan eksplisit di cover, bukan
  kontennya.
- E6 + Force_Last: versi baru mengganti pick menurut urutan submit
  → v3 hanya konsep berbeda yang jelas lebih kuat di kriteria
  teratas; karena v3 unrated, gerbangnya duel S2 tahap induk +
  checklist FINAL §9, bukan rating server.
- F3 nama proper + persona spesifik: Vesskar, River Sorn, Tam
  Ilves, Old Brann, Sella Rook dipertahankan.
- F8 suara in-world: teks game berbicara sebagai produk jadi
  (ledger, papan, buku Sella), tidak pernah sebagai demo AI.
- G6 checklist kriteria FINAL: artefak dinilai terhadap kriteria
  final §1.2, bukan proksi dev — checklist penuh di §9, ditambah
  checklist kejujuran+keterbacaan §10.
- Seri S: S2 gerbang duel Top 5 sebelum submit (tahap induk);
  checklist kejujuran faktual + keterbacaan (angka judul = artefak,
  huruf terbaca saat dikecilkan, outline cocok dengan screenshot,
  tidak ada placeholder, tiap kontrol melakukan yang dikatakannya);
  higiene: smoke test tanpa manusia, check lokal 0 gagal, RULES
  utuh, stdlib saja.
- Safeguard mengikat: audit keamanan sebelum commit publik;
  entrypoint tidak pernah rmSync direktori output; file ditulis
  tangan write/edit bertahap; ≥5 giliran prosa; deadline platform
  satu-satunya cutoff; satu tugas sampai tuntas 1/1 sekuensial.

---

## 2. Bedah v2 + akar kelemahan yang dijawab v3

### 2.1 v2 persis (yang dipertahankan)

Repo v2 commit `6bc1affc0449acd6830357769bad982a0282feec`: 4 ruang
(market, dock, lamp, store), 20 hotspot (15 cerita/Enter + 5 walk),
8 langkah `PUZZLE_STEPS`, 2 NPC ber-ledger (Brann + Sella) dengan 9
peristiwa toast memori, 3 rute minyak (jujur A pipe, jujur B notebook,
bluff→jaminan C), 3 varian ending (trusted/confessed/cold), 7 item
(striker, notebook, oilcan, pipe, crank, fish, chit), 10 file
`game/src/*.js` (total teks sumber game ±75 KB dari wc: dialogue
10.382 + input 3.553 + inventory 3.149 + main 7.021 + memory 3.854 +
puzzles 12.724 + render 24.996 + shots 3.742 + sound 2.179 + world
7.058 + index.html 978 byte), 4 tes (determinism, gates, logic,
memory), 4 screenshot 1280×720 JPEG 102–122 KiB. Layout logis
1280×720: adegan y 0–396, sentence 396–440, panel dialog+ledger
440–584, strip inventaris 584–720.

Dipertahankan utuh sebagai fondasi v3 (kekuatan terbukti duel W5):

- Loop cerita tanya→pipe→crank→lamp→minyak→bell→dawn dan struktur
  modular outline (world/puzzles/dialogue/memory terpisah).
- Ledger dua kolom + toast "WILL REMEMBER" + opsi vouch/confess/
  show-chit berprioritas maks 3 — mekanisme memori yang membalikkan
  kekalahan v1 dari Curtain at Nine (W 0,80 + W 0,85 di duel v2).
- Pola anti-dead-end: urutan salah = baris cerita yang menunjuk
  langkah benar; clue drawer 2 sumber; bluff/lie tidak pernah
  mengunci penyelesaian; bell hanya mensyaratkan lampLit.
- Room guard `applyPuzzleUse`, routing NPC (dialog hanya tanpa item
  terpilih), save tahan korupsi + migrasi v1→v2, staging `?shot=`
  memainkan aturan nyata, `main.ts` aman EBUSY, larangan runtime
  (eval/Function/cookie/serviceWorker/fetch/Date.now/Math.random)
  ditegakkan tes.

### 2.2 Kelemahan v2 dari bukti (visual + duel + platform)

Dibaca langsung dari screenshot v2 (`screenshots/1-cover.jpg` …
`4-ending.jpg`) dan hasil duel:

- **Cover (dock):** terbaca di ukuran penuh, tetapi band adegan
  jarang dan gelap; Tam sebagian tertutup papan pengumuman; peti
  fish terbaca sebagai kotak cokelat polos; label adegan kecil
  ("FERRY BELL", "RIVER SORN" 17px) hilang pada skala 768; opsi
  dialog ketiga ("3. The tide's out…") menyentuh tepi bawah panel
  dialog. Karakter ±215–235px dalam band 396px — pada contact sheet
  cover mereka hanya ±130–140px tinggi, siluet terbaca tetapi tidak
  dominan. Titik fokus tersebar (papan kiri, bell tengah, Brann
  kanan) tanpa satu sumber cahaya penarik mata.
- **Store (frame terlemah):** Sella tenggelam di belakang counter —
  yang terlihat hanya kepala + buku kecil, siluet sanggul+shawl
  hilang; Tam menimpa buku ledger sehingga teksnya terpotong
  ("OIL LED…"); tiga plate bertumpuk di kanan-tengah ("Read oil
  ledger" / "Use Miso the cat" / "Use spare oil drum" saling
  menimpa); Miso nyaris tak terlihat sebagai bayangan gelap di tepi
  kanan; rak belakang terbaca sebagai pola kotak seragam. Pada sel
  256×144 frame ini kehilangan NPC keduanya — padahal NPC kedua
  adalah bukti kriteria 2.
- **Lamp:** housing terbaca sebagai kotak abu polos di atas tiang
  (keadaan sebelum menyala memang benar, tetapi tidak ada tanda
  visual "siap menyala": wick, minyak, dan ketinggian housing tidak
  terbaca); separuh kanan adegan kosong; label "KNOCK TWICE"
  sebagian tertimpa plate shelf. Progres puzzle (housing naik, wick
  terpasang, minyak terisi) hanya terbaca dari teks plate + label
  inventaris, bukan dari keadaan lamp itu sendiri.
- **Ending:** gradien dawn + tiga siluet bekerja, tetapi plakat THE
  END kecil dan lingkaran matahari menimpa staf Tam; karakter tetap
  kecil relatif terhadap frame. Ending trusted terbaca, tetapi
  perbedaan varian (Sella hadir/absen, pose Tam) tipis pada sel
  kecil.
- **Duel/platform:** v2 menang proxy W5, tetapi Salt Clock hanya
  W 0,55 terbelah (margin 4 untuk kita, 3 untuk lawan) — judge proxy
  sendiri ragu di tier memori terkuat. Salt Clock menampilkan
  ingatan sebagai hitungan eksplisit di cover ("ODO (REMEMBERS 3
  THINGS YOU DID)") + dialog kutipan ingatan; v2 menampilkan ledger
  + toast tetapi tanpa hitungan ringkas dan tanpa kutipan perbuatan
  berjam di adegan. Dan pelajaran v1 (menang proxy, rank platform
  1.863/11.179) membuktikan margin proxy tidak berpindah utuh ke
  platform — judge platform melihat outline lawan juga, sehingga
  kemenangan kriteria 5 v2 bisa lebih tipis di final.
- **Outline:** `render.js` 663 baris / 24.996 byte memuat lukisan
  ruang + siluet + panel UI dalam satu file; outline dossier hanya
  menampilkan deklarasi pertamanya (drawScene, drawLampRoom,
  drawChandlerStore, drawMemoryLedger, drawMemoryToast) sehingga
  sebagian besar kerja seni tidak terlihat judge. `input.js`
  membuka outline dengan empat konstanta ukuran (LOGICAL_W/H,
  INVENTORY_Y, INVENTORY_SLOT_W) sebelum fungsi pertamanya.

Diagnosis: v2 sudah menang di kriteria 2 versi "sistem memori ada",
tetapi belum menang di kriteria 1+4 versi "terbaca sekilas saat
dikecilkan" dan kriteria 2 versi "konsekuensi terlihat sebagai
kutipan + hitungan". Karena v3 masuk final tanpa rating, satu-
satunya tuas adalah memperbesar jarak visual di kriteria 1, 2, 4
dan jarak outline di kriteria 5 — persis lima perubahan besar §3.

---

## 3. Perubahan BESAR v3 vs v2 (bukan kosmetik)

Lima perubahan, masing-masing menjawab kriteria FINAL tertentu dan
terlihat di contact sheet atau outline. Yang TIDAK berubah: dunia
Vesskar, loop cerita, 3 rute minyak, pola anti-dead-end, palet dasar
teal/amber/kertas, canvas murni tanpa library, `main.ts`/`vendor/`.

### 3.1 Lompatan keterbacaan frame pertama (kriteria 1 + 4)

- **Siluet ±290px (terkunci Sesi B).** Band adegan y 0–400 (naik
  4px dari v2, diambil dari sentence band). Tinggi karakter ruang
  utama: Tam 290px, Brann 290px, Sella 290px (kaki di feetY 392,
  puncak kepala y 102 — ruang di atas kepala y 18–98 menampung
  tumpukan plate+chip NPC §3.2 tanpa keluar adegan; tinggi 315px
  Sesi A ditolak Sesi B karena plate+chip di atas kepala keluar
  frame dan Brann di perahu v2 kakinya di y 300 sehingga 315px
  menembus puncak adegan). Staf Tam diagonal mencapai ±330px
  (lentera r24 di ujung, puncak ±62). Miso elips 84×38 + kepala
  r28. Pada cover skala 0,6 mereka terbaca ±174px — dominan, bukan
  pelengkap. Ciri siluet dipertajam: Tam = topi datar lebar 84px +
  syal segitiga amber besar + staf diagonal tebal 8px berlentera
  r24; Brann = massa trapezoid 140px + janggut wedge putih sampai
  pinggang + flat cap 92px + pipe berasap, berdiri di dermaga
  depan (x 930, feetY 392; perahu digambar di belakangnya y
  300–360, bukan di bawah kakinya); Sella = sanggul r16 + shawl
  segitiga rust besar + rok trapezoid + buku ledger persegi PAPER
  56×72 selalu terlihat (di tangan, bukan di counter), digambar di
  x 430 feetY 392. Judul ruang digambar y 24 (pusat), store
  memakai judul pendek "CHANDLER'S STORE" berpusat x 700 supaya
  tidak bertabrakan tumpukan plate+chip Sella.
- **Sella berdiri di samping counter, tidak di belakangnya.** Di
  store Sella digambar penuh di (430, 392) kiri counter; counter
  menyempit ke kanan (x 560–1010) memuat buku ledger terbuka +
  drum. Tidak ada lagi siluet tenggelam; buku di counter dan buku
  di tangan Sella adalah dua props berbeda (buku counter = hotspot
  `ledger-book`, buku tangan = penanda siluet).
- **Plate verb besar + terpisah spasial.** Plate menjadi pill
  verb+noun font 27px (naik dari 22), padding horizontal 14,
  tinggi pill 44, border 2px, plate aktif border amber 3px +
  latar lebih terang. Pusat plate = pusat rect hotspot +
  (`plateDx`, `plateDy`); nilai awal terkunci tabel §4.1 dan
  diverifikasi tes (§7.2): rect plate berpasangan tidak beririsan
  dalam satu ruang, dan pada keadaan shot cover/store juga tidak
  beririsan dengan rect chip, rect balon, dan rect judul ruang.
  Sesi build boleh menggeser offset ±12px hanya bila tes +
  shrink visual tetap lolos. Plate walk tetap segitiga tepi
  (label "Walk to …" 20px hanya saat hover/fokus, pola v2 — walk
  bukan bukti kriteria 1, tidak boleh mencuri ruang plate
  cerita). Label props adegan minimum 20px (naik dari 17) dan
  tidak pernah tertimpa plate: label props digambar di dalam
  props-nya (papan, drum, drawer), plate hotspot melayang di
  atas props dengan offset.
- **Satu titik fokus cahaya per ruang, berubah keadaan.** Dock:
  beacon lamp pelabuhan di seberang air (kiri atas) yang menyala
  amber besar sesudah lampLit — cover v3 diambil sesudah lamp
  menyala sehingga fokusnya adalah cahaya + Brann; sebelum menyala
  beacon padam abu (keadaan awal jujur). Store: kerucut lampu
  gantung ke counter + jendela pintu teal dingin sebagai kontras.
  Lamp: lamp tengah dengan tiga keadaan terbaca — housing turun
  (rendah, kaca gelap), housing naik + wick (tinggi, sumbu putih
  terlihat), berminyak (kilau amber di kaca bawah), menyala (glow
  3 lapis r240/150/80 + berkas cahaya miring). Market: jendela toko
  hangat + awning rust. Keadaan lamp terbaca dari bentuknya, bukan
  hanya teks.
- **Band bawah diperbesar untuk teks (layout persis §8).**
  Sentence 32px + label STEP 22px + pita 9 pip (§3.3) di band y
  400–450; dialog 25px maks 2 baris, opsi 23px tiga baris di
  dalam panel y 450–598 (memperbaiki opsi ketiga v2 yang
  menyentuh tepi); ledger teks 20px + stempel jam 16px empat
  baris per NPC (§3.2 — 22px Sesi A ditolak Sesi B: teks +
  stempel tidak muat lebar kolom 216–228px, dibuktikan hitungan
  §8); label inventaris 22px + penanda FULL/EMPTY 18px. Pada
  skala cover 0,6: sentence 19,2px, dialog 15px, ledger 12px,
  plate 16,2px, chip 12px, balon 13,2px — semua di atas ambang
  baca; stempel 9,6px adalah detail redundan (jam yang sama
  terbaca di balon). Verifikasi shrink §6 tetap wajib.
- **Props chunky berlabel in-world.** Peti fish menjadi keranjang
  anyaman + 3 ikan siluet + label "DRIED FISH — TAKE ONE" 20px di
  petinya; papan pengumuman memuat 3 baris besar ("NIGHT FERRY /
  3 COPPERS / NO LAMP, NO CROSSING"); drum berlabel "SPARE OIL —
  LAMP FOLK" + tutup yang terbuka terlihat sesudah Miso makan;
  drawer berlabel "WICK DRAWER" + keadaan "WICK FITTED" sesudah
  terpasang; tali feri (hotspot baru) tergambar sebagai gulungan
  tali besar di tiang dermaga.

### 3.2 Konsekuensi memori NPC TERLIHAT di screenshot (kriteria 2)

Empat lapisan bukti memori, semuanya terlihat tanpa membaca kode:

- **Chip hitungan menumpuk di bawah plate NPC.** Di atas kepala
  Brann/Sella ada tumpukan dua pill berpusat x NPC: plate verb
  (y 18–62) lalu chip `BRANN REMEMBERS 4/6` / `SELLA REMEMBERS
  5/6` (y 66–98, font 20px, border amber bila hitungan naik pada
  peristiwa terakhir). Kepala NPC berpuncak y 102 (§3.1) sehingga
  tumpukan tidak keluar adegan dan tidak menimpa wajah. Hitungan
  = jumlah peristiwa memori NPC itu yang sudah terjadi dari 6
  miliknya (§4). Chip menjawab pola Salt Clock ("REMEMBERS n
  THINGS") dalam kata-kata Vesskar; pada skala cover chip terbaca
  12px efektif. Chip hanya digambar untuk NPC ruang itu (Brann di
  dock, Sella di store); ending tidak memakai chip (hitungan ada
  di plakat + ledger).
- **Balon ucapan kutipan di band adegan.** Saat dialog NPC terbuka
  (`world.dialogue` ada dan speaker-nya NPC ruang itu), baris NPC
  juga tampil sebagai balon ucapan di adegan yang MENGUTIP
  perbuatan pemain + jam kejadiannya: mis. Brann "You bluffed
  Sella at 06:02. Her ledger keeps it — so do I." Baris balon
  adalah `world.dialogue.line` yang sama dengan panel bawah
  (satu sumber teks, dua tampilan — tidak ada teks yang hanya ada
  di balon). Geometri terkunci: font 22px, lineHeight 26, maks 4
  baris (stub ukur konservatif 0,62 × px memberi 4 baris untuk
  kutipan terpanjang pada lebar balon tersempit — diverifikasi
  Sesi B dengan simulasi wrap), padding 14; rect balon dock
  (430, 44, 370, 124) ekor ke kepala Brann (905, 125); rect
  balon store (60, 178, 340, 124) ekor ke kepala Sella (415,
  145). Rect ini dipilih Sesi B dari
  hitungan tabrakan: tidak menimpa kepala Tam pada posisi shot
  (cover tamX 360, store tamX 780), tidak menimpa tumpukan
  plate+chip, dan plate bell/miso/drum digeser offset §4.1
  menjauhinya; tes §7.2 menegaskan ketidaktumpangtindihan pada
  keadaan shot. Jam kejadian dicatat saat peristiwa terjadi
  (`memoryClock` per peristiwa) dan ditampilkan sebagai jam
  malam HH:MM lewat `nightClockText` (§4.2: 05:57 + clockSec).
  Sepuluh baris kutipan memori terkunci di §4.3, masing-masing
  ≤ 84 karakter supaya muat 4 baris balon tersempit (340px).
- **Ledger 4 baris per NPC + stempel jam.** Panel ledger kanan
  menjadi 4 baris per NPC (naik dari 3), tiap baris berstempel jam
  malam kejadian bila sudah terjadi: `✓ PIPE RETURNED 06:03`,
  `✗ BLUFFED HER 06:02`, `✓ BRANN VOUCHED 06:05`. Ledger berubah
  antar-frame secara terhitung: cover (bluff sudah dijamin),
  store (grant+chit), lamp (chit belum ditunjukkan), ending (semua
  stempel final). Mark ✓/✗/— selalu disertai kata (tidak
  mengandalkan warna saja); glyph diverifikasi bukan tofu sebelum
  commit, fallback `+`/`x`/`-` bila tofu (aturan v2 dipertahankan).
- **Postur + kehadiran berubah oleh memori.** Brann cold (lie belum
  diakui): lengan menyilang (garis diagonal di dada) + asap pipe
  pekat; Brann trusts: lengan terbuka ke tiller di ending. Sella
  cold (bluff belum beres): buku ledger tertutup di dada + badan
  miring menjauh; Sella trusts: buku terbuka + lentera di ending.
  Kehadiran Sella di dermaga ending hanya pada trusted/confessed
  (aturan v2 dipertahankan). Postur adalah fungsi murni dari trust
  (§8 characters.js `brannPoseFor`/`sellaPoseFor`), dites headless.

Toast memori v2 dipertahankan (plakat bawah adegan, 4 detik jam,
tidak memblokir input) dan kini menyebut hitungan baru:
`BRANN WILL REMEMBER — PIPE RETURNED (2/6)`.

### 3.3 Progres rantai puzzle terlihat (kriteria 2 + 3)

- **Pita progres 9 pip.** Di bawah sentence line: 9 pip lingkaran
  berlabel nomor langkah berjalan `STEP n/9 · nama`; pip selesai
  terisi amber, pip berjalan berbingkai, pip belum abu. Pita ini
  menggantikan label teks STEP v2 sebagai bukti progres sekilas dan
  berubah terhitung antar-frame (store 6/9 → lamp 7/9 → cover 8/9
  → ending 9/9).
- **Langkah 8 baru: "Settle the fare".** Menunjukkan chit ke Brann
  naik dari langkah opsional v2 menjadi langkah rantai resmi 8
  (done: brannChitSeen), sebelum langkah 9 "Ring and cross". Bell
  tetap hanya mensyaratkan lampLit (tidak ada dead-end baru), tetapi
  notebook + hint langkah 8 mengajarkan bahwa fare yang belum
  beres menghasilkan ending cold — memori kini menggerakkan rantai,
  bukan hanya mewarnai ending.
- **Keadaan props berubah antar-frame.** Lamp: housing turun→naik,
  wick kosong→terpasang, kaca kering→berminyak→menyala ber-glow
  (§3.1). Drum: tutup tertutup (Miso di atasnya) → tutup terbuka
  (Miso di lantai). Beacon dock: padam → menyala sesudah lampLit.
  Inventaris: OIL CAN EMPTY → FULL berlabel besar; CHIT muncul
  sesudah grant. Pipe: di awning market → di mulut Brann berasap.
  Tali feri: terurai → tergulung rapi sesudah diperbaiki. Setiap
  perubahan keadaan adalah fungsi flag yang sama dengan aturan
  puzzle (bukan dekorasi staging).
- **Hotspot baru yang memberi makan rantai/memori (4):**
  `ferry-rope` (dock, "Mend ferry rope": memakai crank pada tali
  atau klik tali sesudah crankHeld → ropeMended, peristiwa memori
  Brann; sebelum crank: baris cerita menunjuk crank Brann),
  `lamp-glass` (lamp, "Polish lamp glass": sesudah housingRaised →
  glassPolished, glow ending + cover lebih besar; sebelum housing:
  baris cerita), `store-window` (market, "Look in store window":
  pratinjau Sella + rak, lore + petunjuk notebook-route; tidak
  memasang sellaMet), `shelf-tins` (store, "Read shelf tins": lore
  minyak + petunjuk jujur; sesudah grant barisnya berubah menyebut
  chit). Keempatnya berplate verb penuh + baris cerita dua arah
  (sebelum/sesudah), bukan hotspot mati.

### 3.4 Outline sumber kuat (kriteria 5)

- `render.js` (663 baris, 3 job) dipecah menjadi tiga modul berjob
  tunggal: `render.js` (orkestrasi frame + panel UI: sentence,
  pita progres, dialog, ledger, toast, inventaris, balon ucapan),
  `scenes.js` (lukisan 4 ruang + dawn), `characters.js` (siluet
  Tam/Brann/Sella/Miso + pose dari trust). Total modul 12 (§8).
- Setiap file membuka dengan komentar job satu baris lalu deklarasi
  export deskriptifnya di urutan yang mengikat outline (export
  sebelum konstanta/helper internal; konstanta ukuran input.js
  dipindah sesudah fungsi pertamanya atau diberi nama deskriptif
  yang tetap terbaca sebagai struktur). Nama fungsi menyatakan
  pekerjaan: `drawMemoryLedgerPanel`, `drawProgressRibbon`,
  `drawNpcMemoryChip`, `drawSpeechBubble`, `drawHarborLampStates`,
  `brannMemoryCount`, `sellaMemoryCount`, `memoryQuoteFor`.
- `game/index.html` aria-label canvas diperbarui menyebut 12
  perbuatan yang diingat + pita 9 langkah (baris canvas ber-id
  tampil di outline dossier).
- Anggaran teks sumber v3 < 110.000 byte (v2 ±75 KB + pemecahan
  render + 4 hotspot + kutipan memori ±25 KB), jauh di bawah cap
  dossier 163.840 dan anggaran outline tes 122.880. Tes determinism
  mensimulasikan outline: 8 deklarasi pertama tiap file wajib
  memuat nama kunci file itu (§7.4).

### 3.5 Ending fajar berbeda jelas (kriteria 2 + 4)

- Adegan dawn digambar ulang chunky dengan dek rendah supaya
  siluet besar tidak bertabrakan plakat (koreksi Sesi B: plakat
  Sesi A (300,20,680,120) menimpa kepala karakter ±300px): garis
  air y 330, dek feri y 352, lambung y 352–392 membentang x
  340–940. Tiga siluet 280px di dek (kaki y 352, puncak y 72):
  Sella berlentera x 430 hanya trusted/confessed, Tam x 640 di
  tiller trusted / duduk confessed-cold, Brann x 850 pipe
  berasap (asap pekat hanya cold). Matahari terbit r40 di
  (745, 190) — celah Tam–Brann, di belakang perahu, tidak
  menimpa karakter. Beacon lamp menyala di tebing kiri x 120
  (glow r120 bila glassPolished, r90 bila tidak), pantulan
  cahaya di air y 360–396.
- Plakat THE END ringkas di puncak: rect (340, 6, 600, 58),
  "THE END" 30px y 28, satu baris statistik 17px y 50 ("1
  crossing · lamp lit · dawn 06:10 met · Steps 9/9 · time 12:40
  · Brann remembers 4/6 · Sella remembers 4/6" — angka dari
  endingStats, bukan karangan). Dasar plakat y 64 berada di atas
  puncak kepala y 72, jadi tidak ada kepala tertutup. Verdict
  per varian tetap di panel dialog sebagai baris BRANN; ledger
  final 4+4 baris berstempel jam tetap terlihat; pita progres
  9/9 penuh.
- Tiga varian tetap trusted/confessed/cold dengan definisi v2
  (§4.2), tetapi perbedaan visualnya diperbesar: kehadiran Sella,
  pose Tam, kepadatan asap, dan baris statistik hitungan memori
  semuanya berbeda antar varian dan terbaca pada sel 256×144
  sebagai ada/tidaknya siluet ketiga + terang/gelapnya adegan.

---

## 4. Target angka terhitung (yang dibangun dan dites)

Semua angka di bawah adalah target eksak: sesi build membangun persis
angka ini dan tes menegaskan persis angka ini. Bila artefak final
berbeda, judul + rencana diubah mengikuti artefak — tidak pernah
sebaliknya (kejujuran faktual Seri S).

### 4.1 Dunia

- **Ruang: 4 + 1 adegan dawn.** `ROOMS` = market (Tide Market), dock
  (Ferry Dock), lamp (Lamp Room), store (Chandler's Store). Adegan
  dawn crossing adalah keadaan ending ruang dock (bellRung), bukan
  ruang kelima. Judul menghitung "4 rooms + dawn".
- **Hotspot: 24** (19 cerita/Enter + 5 walk berverb "Walk to").
  Lamp 6: lamp, lamp-glass (baru), drawer, winch, shelf, walk-dock.
  Dock 7: brann, board, fish, bell, ferry-rope (baru), walk-lamp,
  walk-market. Market 5: pipe, chart, store-window (baru),
  store-door (Enter), walk-dock-from-market. Store 6: sella,
  ledger-book, shelf-tins (baru), miso, drum, walk-market.
  Cara hitung sama dengan v1/v2 (termasuk walk). Urutan array
  mengikat: di store `miso` SEBELUM `drum` (rect tumpang tindih;
  hit-test mengambil rect pertama yang cocok, pola v2); di lamp
  `lamp-glass` SEBELUM `lamp`. Rect baru mengikat (logis
  1280×720, standX = titik berdiri Tam): `ferry-rope`
  [120,250,170,120] standX 210; `lamp-glass` [560,120,160,150]
  standX 640 (rect kaca di dalam rect lamp [520,90,240,250] —
  klik kaca (640,180) → lamp-glass, klik housing bawah (640,320)
  → lamp); `store-window` [760,120,200,160] standX 860;
  `shelf-tins` [150,100,170,110] standX 235 (koreksi Sesi B:
  rect Sesi A [180,110,220,120] tumpang tindih rect sella
  [330,80,200,320] di x 330–400 sehingga klik kaleng di zona itu
  tertangkap sella; rect baru berhenti di x 320, bebas sella).
  Rect v2 lain dipertahankan kecuali `sella` menjadi
  [330,80,200,320] standX 540 (siluet penuh di samping counter),
  `ledger-book` [600,230,160,80] standX 680, dan `brann` menjadi
  [820,70,200,322] (dasar 392 sejajar kaki Brann baru; rect v2
  berhenti y 360 sehingga klik kaki Brann meleset jadi jalan).
  Rect `miso` [820,190,170,100] dan `drum` [800,240,210,130]
  dipertahankan persis v2: Miso kenyang digambar di lantai
  (1075, 355) sebagai penanda keadaan, tetapi titik interaksi
  tetap zona tutup drum — memperlebar rect miso ke lantai akan
  menelan rect drum dan membuat drum tidak bisa diklik mouse.
  Setiap hotspot cerita membawa `plateDx`/`plateDy` (offset
  pusat plate dari pusat rect) dengan nilai awal terkunci tabel
  berikut (pusat plate = pusat rect + offset, lalu x plate
  di-clamp [10, 1270 − lebar]; lebar plate = measureText label
  27px + 28, tinggi 44; plate NPC Brann/Sella memakai tumpukan
  §3.2 di y 18–62):
  lamp (0,-155) → (640,60); lamp-glass (+205,-87) → (845,108);
  drawer (0,-25) → (245,270); winch (0,-40) → (965,250); shelf
  (0,-30) → (235,115); brann (+30,-191) → (950,40); board
  (0,-30) → (225,150); fish (0,-35) → (505,285); bell (0,+35) →
  (680,230); ferry-rope (0,-20) → (205,290); pipe (0,-25) →
  (375,80); chart (0,-30) → (215,150); store-window (0,-50) →
  (860,150); store-door (0,-35) → ter-clamp (1080,200); sella
  (0,-200) → (430,40); ledger-book (-20,-30) → (660,240);
  shelf-tins (0,-30) → (235,125); miso (+25,-45) → (930,195);
  drum (0,+55) → (905,360). Nilai ini titik awal wajib sesi
  build (sudah dicek Sesi B terhadap lebar teks 27px: tidak ada
  pasangan beririsan, termasuk terhadap balon §3.2 dan judul
  ruang y 22); geser ±12px hanya bila tes §7.2 + shrink visual
  tetap lolos, dan catat nilai final di laporan build.
- **Item: 7** (striker, notebook, oilcan selalu dipegang; pipe,
  crank, fish, chit kondisional). Maks 6 bersamaan (pipe dan crank
  tidak pernah bersamaan). Slot inventaris 150px × 6 = 900 + margin
  muat di 1280 (pola v2).
- **Flag: 30 boolean** (25 v2 dipertahankan + 5 baru): `ropeMended`,
  `glassPolished`, `windowSeen`, `tinsRead`, `lampWitnessed`
  (Brann menyaksikan lamp menyala — terpasang saat Tam tiba di dock
  sesudah lampLit pertama kali, peristiwa memori Brann). State
  transient baru: `memoryClock` (objek eventId→clockSec saat
  peristiwa pertama terjadi; ikut snapshot v3 supaya stempel jam
  bertahan sesudah save/load), toast v2 dipertahankan
  (`memoryToast`, `toastUntilSec`, transient).

### 4.2 Rantai 9 langkah + memori 12 peristiwa

`PUZZLE_STEPS` 9 langkah (prefix logic v2 dipertahankan; langkah
boleh selesai tak berurutan, label mengejar prefix, notebook menandai
tiap langkah mandiri):

1. `Ask Brann` — done: askedBrann.
2. `Return the pipe` — done: pipeReturned.
3. `Raise the lamp` — done: housingRaised && wickFitted.
4. `Meet Sella` — done: sellaMet.
5. `Earn the oil` — done: oilGranted.
6. `Fetch the oil` — done: oilFull.
7. `Light the lamp` — done: lampLit.
8. `Settle the fare` — done: brannChitSeen. (Baru di v3.)
9. `Ring and cross` — done: bellRung.

`currentStepLabel()` → "STEP n/9 · nama" (n = langkah prefix
pertama yang belum done); semua done → "STEP 9/9 · Dawn crossing".
Pita pip (§3.3) mengikat: pip ke-i terisi amber bila
`PUZZLE_STEPS[i].done(flags)` benar secara mandiri (bukan prefix —
menunjukkan chit sebelum lamp menyala mengisi pip 8 sementara pip
7 masih kosong), pip prefix berjalan berbingkai amber, pip lain
abu. Hint per langkah (`stepHint`, 9 + selesai) mengikat:
1 "Goal: ask Old Brann at the Ferry Dock why the ferry waits."
2 "Goal: find Brann's pipe in the Tide Market and return it."
3 "Goal: raise the lamp housing and fit a wick. The drawer knocks
twice."
4 "Goal: enter the Chandler's Store in the Tide Market and meet
Sella Rook."
5 "Goal: earn Sella's oil — ask honest, show the notebook, or bring
Brann's word."
6 "Goal: feed Miso a dock fish, then fill the oil can at Sella's
drum."
7 "Goal: oil the lamp, then strike. Oil first — a dry wick only
smokes."
8 "Goal: show Sella's chit to Brann and own any lies before you
ring."
9 "Goal: ring the ferry bell and cross at dawn, 06:10."
Selesai: "Goal complete. Dawn, 06:10, and the river is kind."
Notebook: header + 9 checklist + 1 baris aturan ("Rules: oil first;
show the chit; own your lies.") = 11 baris, layout dua kolom v2
diperbarui (kiri langkah 1–5, kanan 6–9 + aturan).

Rantai langkah demi langkah (solvable, tanpa dead-end — sama dengan
v2 ditambah sisipan baru):

1. Dock: Talk to Brann → askedBrann. Market: Take pipe → pipeHeld;
   Read tide chart → tideChartRead (membuka opsi tide-lie + lore).
   Opsional: Look in store window → windowSeen (pratinjau Sella,
   petunjuk notebook-route).
2. Dock: Give pipe to Brann → pipeReturned, crankHeld,
   drawerClueKnown, toast + stempel pipe. Opsional sesudah crank:
   Mend ferry rope (crank pada ferry-rope atau klik tali) →
   ropeMended, toast Brann (memori, bukan syarat rantai).
3. Lamp Room: winch+crank → housingRaised; drawer (clue Brann atau
   shelf) → wickFitted. Opsional sesudah housing: Polish lamp
   glass → glassPolished (glow lebih besar; bukan syarat).
4. Market → store-door → Store: Talk to Sella → sellaMet. Read oil
   ledger → aturan jujur + status ledger. Read shelf tins →
   tinsRead (lore + petunjuk).
5. Earn the oil — 3 rute sah v2 dipertahankan persis: jujur A
   (pipeReturned), jujur B (notebook→Sella), bluff→jaminan C
   (bluff ditolak+diingat → vouch Brann → grant). Grant memasang
   oilGranted + chitHeld + toast + stempel.
6. Dock: Take fish → fishHeld. Store: fish→Miso → misoFed (tutup
   drum terbuka, peristiwa memori Sella); oilcan→drum → oilFull.
   Syarat drum: misoFed && oilGranted; urutan salah = baris cerita
   spesifik (aturan v2).
7. Lamp Room: oilcan→lamp → lampOiled; striker→lamp → lampLit
   (aturan oil-first). Beacon dock menyala.
8. Dock: interaksi dock pertama sesudah lampLit (dialog Brann
   atau applyPuzzleUse hotspot dock mana pun, termasuk bell) →
   lampWitnessed (toast Brann "saw the lamp"; sekadar tiba di
   dock tanpa interaksi belum memasangnya). Show chit (item
   chit→Brann atau opsi show-chit) → brannChitSeen. confess-tide
   / vouch / sella-confess tetap tersedia untuk memperbaiki
   ending.
9. Dock: bell → bellRung + adegan dawn menurut endingVariant.
   Bell sebelum lampLit → baris fog v2. Bell tanpa langkah 8 →
   ending cold (diajarkan hint 8, bukan syarat tersembunyi).

Jaminan tanpa dead-end (ditegakkan tes §7): tidak ada item
terkonsumsi kecuali pipe→Brann dan fish→Miso; bluff/lie tidak pernah
memblokir penyelesaian (vouch selalu tersedia sesudah pipeReturned
termasuk pasca-grant; confess selalu tersedia sesudah noda); bell
hanya mensyaratkan lampLit; hotspot baru tidak pernah menjadi syarat
rantai (rope/glass/window/tins semuanya opsional atau lore); setiap
penolakan menyebut langkah benar berikutnya + NPC pemegang kuncinya;
urutan bebas sah v2 dipertahankan (minyak sebelum housing, wick
sebelum housing, notebook-route sebelum pipe).

**Memori: 12 peristiwa, 6 per NPC.** Peristiwa Brann: `pipe-returned`,
`tide-lie`, `tide-confessed`, `chit-shown`, `rope-mended`,
`lamp-witnessed`. Peristiwa Sella: `notebook-shown`, `sella-bluffed`,
`sella-confessed`, `brann-vouched`, `oil-granted`, `miso-fed`.
Daftar ini diekspor memory.js sebagai `MEMORY_EVENT_IDS` (12 id,
urutan Brann lalu Sella) + `BRANN_EVENT_IDS`/`SELLA_EVENT_IDS`
(6+6) supaya tes menghitung deeds dari kode. `recordMemory(world,
eventId)` memasang toast + mencatat `memoryClock[eventId]` =
clockSec saat itu hanya bila belum ada (peristiwa berulang tidak
menimpa jam pertama; toast tetap tampil pada pengulangan, pola
v2). `brannMemoryCount(world)` / `sellaMemoryCount(world)`
menghitung peristiwa milik NPC yang flag-nya sudah terjadi (0–6)
untuk chip + statistik ending: Brann dari pipeReturned, tideLie,
tideConfessed, brannChitSeen, ropeMended, lampWitnessed; Sella
dari sellaNotebookSeen, sellaBluffed, sellaConfessed,
sellaVouched, oilGranted, misoFed. Jam tampil memakai
`nightClockText(sec)` baru di memory.js: jam malam = 05:57:00 +
sec, format HH:MM (sec 640 → "06:07", sec 760 → "06:09", selaras
dawn 06:10). `formatClock` v2 dipertahankan hanya untuk durasi
statistik ending ("time 12:40") — koreksi Sesi B: formatClock v2
menghasilkan durasi "10:40", bukan jam dinding, jadi stempel/
kutipan tidak boleh memakainya. Teks toast persis (berisi
hitungan baru):
`BRANN WILL REMEMBER — PIPE RETURNED (n/6)`,
`BRANN WILL REMEMBER — THE TIDE LIE (n/6)`,
`BRANN WILL REMEMBER — YOU CONFESSED (n/6)`,
`BRANN WILL REMEMBER — FARE CHIT SEEN (n/6)`,
`BRANN WILL REMEMBER — ROPE MENDED (n/6)`,
`BRANN REMEMBERS — HE SAW THE LAMP (n/6)`,
`SELLA WILL REMEMBER — NOTEBOOK SHOWN (n/6)`,
`SELLA WILL REMEMBER — THE BLUFF (n/6)`,
`SELLA WILL REMEMBER — YOU CONFESSED (n/6)`,
`SELLA WILL REMEMBER — BRANN VOUCHED (n/6)`,
`SELLA REMEMBERS — OIL GRANTED · CHIT STAMPED (n/6)`,
`SELLA REMEMBERS — MISO FED (n/6)`.
(n = hitungan NPC itu sesudah peristiwa; toast oil-granted tetap
20px bila teks > 42 karakter, pola v2.)

Ledger 4 baris per NPC, prioritas varian mengikat dari atas; stempel
jam `HH:MM` = `nightClockText(memoryClock[peristiwaBaris])`
ditambahkan bila peristiwa baris itu sudah terjadi dan jamnya
ada (save lama tanpa memoryClock menampilkan baris tanpa
stempel — keadaan jujur). Peta peristiwa per baris mengikat:
Brann (1) pipe-returned; (2) tide-confessed bila confessed,
selain itu tide-lie bila lie, selain itu tanpa stempel; (3)
chit-shown; (4) lamp-witnessed bila witnessed, selain itu
rope-mended bila mended, selain itu tanpa stempel. Sella (1)
oil-granted / sella-bluffed / notebook-shown mengikuti varian
barisnya; (2) brann-vouched / sella-confessed / oil-granted
(ASKED HONEST) / sella-bluffed mengikuti varian; (3)
oil-granted; (4) miso-fed. Baris ledger mengembalikan
`{mark, text, stamp}` dengan stamp string HH:MM atau null:
- Brann: (1) pipe: `pipeReturned` → `✓ PIPE RETURNED`, selain itu
  `— PIPE: NOT YET`. (2) pasang: `tideConfessed` → `✓ LIE
  CONFESSED`, selain itu `tideLie` → `✗ TIDE LIE`, selain itu
  `✓ TIDE: HONEST`. (3) ongkos: `brannChitSeen` → `✓ FARE CHIT
  SEEN`, selain itu `— FARE: 3 COPPERS`. (4) dermaga:
  `lampWitnessed` → `✓ SAW THE LAMP`, selain itu `ropeMended` →
  `✓ ROPE MENDED`, selain itu `— DOCK: UNMENDED`.
- Sella: (1) minyak: `oilGranted` → `✓ OIL GRANTED`, selain itu
  bluff-belum-beres (`sellaBluffed && !sellaConfessed &&
  !sellaVouched`) → `✗ BLUFFED HER`, selain itu
  `sellaNotebookSeen` → `✓ NOTEBOOK SEEN`, selain itu `sellaMet`
  → `— OIL: NOT YET`, selain itu `— NOT MET`. (2) kejujuran:
  `sellaVouched` → `✓ BRANN VOUCHED`, selain itu `sellaConfessed`
  → `✓ BLUFF CONFESSED`, selain itu `oilGranted` → `✓ ASKED
  HONEST`, selain itu `sellaBluffed` → `✗ BLUFF UNSETTLED`, selain
  itu `— NO VOUCH YET`. (3) chit: `chitHeld` → `✓ CHIT STAMPED`,
  selain itu `— NO CHIT`. (4) kucing: `misoFed` → `✓ MISO FED`,
  selain itu `— MISO: HUNGRY`.

Trust + endingVariant: definisi v2 dipertahankan persis
(`unsettled = (tideLie && !tideConfessed) || (sellaBluffed &&
!sellaConfessed && !sellaVouched)`; confessed bila ada pengakuan dan
tidak ada noda belum beres; trusted bila pipeReturned && oilGranted
&& chitHeld && brannChitSeen && !unsettled; selain itu cold).
Rope/glass/window/tins tidak mengubah variant (mereka memperkaya
hitungan + glow, bukan menggeser gerbang ending yang sudah teruji).
Verdict per variant v2 dipertahankan:
trusted "Pipe found, ledger settled, dawn met. Take the tiller,
lamp-kid."; confessed "You lied, then owned it. Dawn forgives faster
than I do — but it forgives."; cold "Lamp lit, dawn met. Cross
anyway. Ledgers keep what mouths forget."
`endingStats()` diperluas: stepsDone dari PUZZLE_STEPS (9 pada
ending penuh; bell tanpa langkah 8 = 8), clockSec, notebookOpens,
verdict, variant, `memorySummary` = "Brann remembers n/6 · Sella
remembers m/6".

Save: `snapshotWorld` naik ke `{v:3, room, flags, notebookOpens,
clockSec, memoryClock}`; `restoreWorld` menerima v1, v2, v3 (flag
absen → false; memoryClock absen/rusak → {} per-event divalidasi
angka finite di-clamp 0–604800; tipe salah diabaikan per-flag;
`v` selain 1/2/3 → dunia segar). Clamp v2 dipertahankan
(clockSec 0–604800, notebookOpens 0–9999); toast hasil restore
selalu null/0. SAVE_KEY tetap `vesskar-night-ferry-save`.

### 4.3 Dialog + 10 baris kutipan memori

Builder + routing v2 dipertahankan: builder memasang
`world.dialogue` + `world.message`; act menutup dialog; opsi maks 3
berprioritas (aksi memori > aksi cerita > leave); hotspot NPC tanpa
item terpilih membuka dialog, item terpilih selalu lewat
`applyPuzzleUse`; notebook terpilih pada klik pertama, examine pada
klik kedua. Batas baris mengikat (ditegakkan tes simulasi wrap
§7.2, bukan hitungan karakter saja): baris dialog/message ≤ 100
karakter dan ter-wrap ≤ 2 baris pada 25px lebar 736; baris
kutipan ≤ 84 karakter dan ter-wrap ≤ 4 baris balon 22px (lebar
dalam dock 342, store 312).

Baris node dipilih per keadaan dengan prioritas mengikat lewat
`memoryQuoteFor(world, npcId)` (mengembalikan baris kutipan atau
null; builder memakai kutipan bila ada, selain itu baris default
v2). Jam kutipan = `nightClockText(memoryClock[event])`; bila
jam peristiwa pemicu tidak ada (save lama), kutipan tidak dipakai
dan builder jatuh ke baris default v2 — tidak ada jam karangan.

Brann (prioritas mengikat: (1) bluff Sella belum beres → #1;
(2) lampLit && chitHeld && !brannChitSeen → #2; (3) chitHeld &&
!brannChitSeen → #3; (4) tideLie && !tideConfessed → #4;
(5) ropeMended && !lampLit → #5; selain itu baris default v2):
1. Bluff belum beres: "You bluffed Sella at {jam}. Her ledger keeps
   it — so do I. Settle it, lamp-kid."
2. Lamp baru menyala: "Saw your lamp at {jam}. Bright as a promise.
   Show me Sella's chit and we row."
3. Chit dipegang belum ditunjukkan: "Sella stamped your fare at
   {jam}. Her ledger trusts you. So do I — mostly."
4. Lie belum diakui (node post-pipe): "The tide chart said 06:10,
   lamp-kid. Your lie at {jam} said otherwise."
5. Rope diperbaiki: "Rope mended at {jam}. Hands remember work.
   Mine will remember yours."
Sella (prioritas mengikat: (6) bluffOpen → #6, termasuk sesudah
grant dari bluff-pasca-pipe; (7) oilGranted && oilFull → baris
default v2 "Can full…"; (8) oilGranted && misoFed → #10;
(9) oilGranted → #9; (10) sellaVouched → #7; (11)
sellaNotebookSeen → #8; selain itu baris default v2):
6. Bluff belum beres: "You bluffed me at {jam}. I wrote it down.
   Confess, or bring Brann's word."
7. Vouched: "Brann vouched for you at {jam}. His pipe came back —
   his word travels with it."
8. Notebook: "Your keeper's book at {jam} — honest ink. Lamp folk
   take spare oil. Ask."
9. Granted + Miso belum makan: "Oil granted at {jam}, chit stamped.
   Miso still guards my drum, lamp-kid."
10. Granted + Miso sudah makan: "Miso fed at {jam}, drum free. Fill
    your can. The ledger is settled."

Opsi dialog v2 dipertahankan (ask-lamp, tide-lie, vouch,
confess-tide, show-chit, ask-oil, praise, sella-honest, sella-bluff,
sella-confess, sella-tide, leave) dengan syarat tampil yang sama;
act baru tidak ada (rope/glass lewat item/hotspot, bukan dialog).
`chooseDialogueOption` act memori memasang `sound:'ledger'` pada
message hasil (pola v2). Baris balon ucapan = baris node terpilih
yang sama (render membaca `world.message` speaker NPC saat dialog
terbuka; tidak ada teks balon terpisah).

Interaksi item×hotspot baru (`applyPuzzleUse` + room guard v2):
- `ferry-rope` + crank (atau tanpa item bila crankHeld): ropeMended
  + recordMemory('rope-mended') + suara ledger; tanpa crankHeld:
  baris Brann menunjuk crank ("Crank first, lamp-kid. I keep it
  till my pipe's home."); sudah mended: baris lore tali.
- `lamp-glass` tanpa item: bila housingRaised → glassPolished +
  baris TAM; sebelum housing: baris menunjuk winch; sudah polished:
  baris lore kaca. Item apa pun → refuseItem menyebut kaca.
- `store-window` tanpa item: windowSeen + baris lore pratinjau
  (Sella + rak + petunjuk "lamp folk ask honest"); item → refuse.
- `shelf-tins` tanpa item: tinsRead + lore (sebelum grant:
  petunjuk jujur; sesudah grant: menyebut chit); item → refuse.
- `miso` + fish: misoFed + recordMemory('miso-fed') (toast Sella
  baru di v3) + suara ledger.
- Tiba di dock sesudah lampLit: `moveToRoom('dock')` tidak memasang
  flag; `lampWitnessed` dipasang di `applyPuzzleUse`/`brannDialogueFor`
  pertama di dock sesudah lampLit (jalur pemain = jalur tes):
  implementasi mengikat — helper `witnessLamp(world)` di puzzles.js
  dipanggil dari brannDialogueFor dan dari applyPuzzleUse hotspot
  dock mana pun; idempoten, memasang toast sekali.

`verbSentenceFor` kalimat khusus baru: ferry-rope+crank "Mend ferry
rope with winch crank", ferry-rope tanpa item "Mend ferry rope",
lamp-glass "Polish lamp glass", store-window "Look in store
window", shelf-tins "Read shelf tins". Kalimat v2 lain dipertahankan.

### 4.4 Angka ringkas (untuk judul + tes + laporan)

- Ruang 4 (+ dawn), hotspot 24, langkah 9, NPC ber-ledger 2,
  peristiwa memori 12 (6+6), rute minyak 3, varian ending 3, item 7,
  flag 30, baris kutipan memori 10, modul sumber 12, screenshot 4.

### 4.5 Telusuran solvability (Sesi B — lolos, tanpa jalan buntu)

Ditelusuri Sesi B terhadap aturan v2 nyata (puzzles.js,
dialogue.js, world.js) + sisipan v3 §4.2–4.3. Graf ruang dua arah
penuh: lamp↔dock (walk), dock↔market (walk), market→store
(store-door Enter), store→market (walk) — tidak ada ruang satu
arah. Item terkonsumsi hanya pipe→Brann dan fish→Miso; fish hanya
bisa diambil sekali (fishTaken) dan Miso butuh tepat satu; item
salah pakai selalu ditolak tanpa konsumsi (refuseItem /
baris khusus pipe→Sella). Striker, notebook, oilcan, crank, chit
tidak pernah habis; oilFull tidak berkurang sesudah lampOiled
(klik ulang = baris "Oiled already").

Telusuran langkah (prasyarat tersedia sebelum dibutuhkan):
1. Ask Brann: klik/dialog Brann di dock, tanpa prasyarat.
2. Return the pipe: pipe di market (tanpa prasyarat) → Brann;
   memberi crankHeld + drawerClueKnown. Tide chart (market)
   membuka opsi tide-lie, opsional.
3. Raise the lamp: winch butuh crankHeld (dari langkah 2);
   drawer butuh drawerClueKnown (dari pipe ATAU shelf lamp —
   dua sumber, jadi wick bisa dipasang sebelum pipe kembali).
   Urutan housing/wick bebas.
4. Meet Sella: store-door → dialog Sella (atau klik drum, yang
   memasang sellaMet + baris Sella — pola v2 dipertahankan).
   store-window TIDAK memasang sellaMet (pratinjau saja).
5. Earn the oil — tiga rute sah, semuanya mencapai grant+chit:
   A jujur-pipe (pipeReturned → sella-honest); B notebook
   (notebook→Sella → sella-honest, sah sebelum pipe kembali —
   tetapi lamp tetap butuh crank dari pipe, jadi rute B
   mempercepat minyak, bukan melewati rantai); C bluff→jaminan
   (bluff ditolak+diingat → pipe kembali → vouch Brann →
   sella-honest). Bluff sesudah pipe memberi grant seketika
   tetapi noda tetap terbuka sampai vouch/confess — keduanya
   tetap tersedia sesudah grant (vouch di node Brann selama
   bluffOpen, sella-confess di node Sella granted).
6. Fetch the oil: fish di dock (tanpa prasyarat selain belum
   diambil) → Miso (misoFed, tutup drum terbuka) → drum+oilcan
   mensyaratkan oilGranted && misoFed; urutan salah memberi
   baris spesifik tanpa mengubah progres.
7. Light the lamp: oilcan→lamp mensyaratkan oilFull +
   housingRaised + wickFitted (ketiganya dari langkah 3+6);
   striker→lamp mensyaratkan lampOiled. Oil-first ditegakkan
   baris, bukan kunci.
8. Settle the fare: chitHeld lahir bersama grant langkah 5
   (semua rute), jadi prasyarat langkah 8 selalu tersedia
   sebelum bell masuk akal. Dua jalur menunjukkan: item
   chit→Brann (selalu tersedia) dan opsi dialog show-chit
   (selalu masuk 3 opsi teratas node Brann pasca-pipe:
   kandidat [vouch?, confess?, show-chit, …] dipotong 3 tetap
   memuat show-chit). Langkah 8 TIDAK mengunci: bell tidak
   mensyaratkannya (hanya lampLit), jadi pemain yang melewatkan
   langkah 8 tetap menyeberang dengan ending cold yang
   diajarkan hint 8 + notebook — bukan jalan buntu.
9. Ring and cross: bell mensyaratkan lampLit saja; sebelum itu
   baris fog tanpa perubahan state.

Hotspot baru tidak pernah menjadi syarat: ferry-rope (butuh
crankHeld untuk berhasil, selain itu baris penunjuk), lamp-glass
(butuh housingRaised, selain itu baris penunjuk), store-window
dan shelf-tins (lore/petunjuk dua arah) — keempatnya opsional
dan tidak mengubah endingVariant. witnessLamp idempoten dan
terpicu interaksi dock pertama sesudah lampLit (termasuk bell),
jadi hitungan Brann tidak bergantung pemain mengobrol dulu.
Keadaan terburuk (tideLie + sellaBluffed + belum pipe) pulih:
pipe→kembali→vouch (noda bluff beres)→grant→confess-tide→
minyak→lamp→chit→bell = ending confessed. Tiga varian ending
semuanya tercapai: trusted (jujur + chit), confessed (noda
diakui/dijamin + bell), cold (noda terbuka atau chit tak
ditunjukkan + bell). Kesimpulan Sesi B: rantai 9 langkah
solvable dari awal sampai dawn tanpa jalan buntu; tes §7.2
(walkthrough A/B/C + pemulihan terburuk + bell-tanpa-chit)
menegakkannya.

---

## 5. Judul v3 FINAL (spec-sheet) — keputusan Sesi B

Judul final (100 karakter, dihitung nyata Sesi B dengan python
`len()` atas string persis di bawah; kandidat 105 karakter Sesi A
juga dihitung ulang = 105):

`VESSKAR NIGHT FERRY v3: 4 rooms + dawn, 24 hotspots, 9-step lamp chain, 2 NPCs who remember 12 deeds`

- Keputusan Sesi B: PANGKAS kata "verb" (105 → 100 karakter).
  Alasan: 100 berada di dalam pita judul juara F1 (rata-rata
  top-50 85–104 karakter, CHAMPION_ADAPTATION F1/D2) dan di dalam
  batas tugas 85–110; kata "verb" tidak menambah informasi
  terhitung (ke-24 hotspot semuanya berverb, termasuk 5 walk
  "Walk to"), jadi pemangkasan tidak mengurangi kejujuran angka.
  Judul tidak dilihat judge (judge hanya melihat contact sheet +
  outline, RULES baris 27–28), jadi keputusan ini murni kesesuaian
  gaya juara + kerapian Feed, bukan tuas skor.
- Angka terkunci, diverifikasi ke artefak final sebelum commit
  (tes logic menegaskan semuanya dari kode, bukan dari judul;
  sesi build mencetaknya dari kode untuk laporan): 4 rooms =
  `ROOMS.length` + adegan dawn; 24 hotspots =
  `listHotspots().length` (19 cerita/Enter + 5 walk, cara hitung
  sama dengan v1/v2); 9-step = `PUZZLE_STEPS.length`; 2 NPCs =
  brannLedgerLines + sellaLedgerLines (Miso tidak dihitung);
  12 deeds = `MEMORY_EVENT_IDS.length` (Brann 6 + Sella 6, §4.2 —
  konstanta daftar peristiwa diekspor memory.js supaya tes
  menghitung deeds dari kode).
- Judul yang sama persis menjadi H1 README.md, pesan commit, dan
  `--title` saat submit tahap induk. Tag `v3` menandai iterasi
  (F1). Bila artefak final berbeda angka, judul diubah mengikuti
  artefak dan dihitung ulang — tidak pernah sebaliknya.

---

## 6. Rencana screenshot per frame

Empat screenshot 1280×720 JPEG, render nyata `?shot=<nama>&seed=1`
di browser, staging memainkan aturan nyata dari dunia segar (pola
v2). `shots.json`:
- `1-cover.jpg` ← `?shot=cover&seed=1`
- `2-store.jpg` ← `?shot=store&seed=1`
- `3-lamp.jpg` ← `?shot=lamp&seed=1`
- `4-ending.jpg` ← `?shot=ending&seed=1`

Staging mengikat (persis, supaya frame yang dijanjikan tercapai):
`stageShot` menetapkan `clockSec` per beat SEBELUM aksi beat itu
(koreksi Sesi B: satu clockSec di awal membuat semua stempel
ledger sama persis — terbaca karangan; beat menaik membuat
stempel berurutan dan berbeda). Beat terakhir menetapkan jam
final shot, dan tidak ada kemajuan jam sesudah peristiwa terakhir
sehingga toast peristiwa terakhir masih tampil pada frame beku
(toast hidup 4 detik jam; jam shot beku di mode ?shot=). Helper
memilih opsi dialog lewat act (`chooseAct(world, act)`), tidak
pernah index hardcoded; setiap langkah helper `moveToRoom` dulu
(room guard); helper bersama: `askBrannAndReturnPipe`,
`raiseLampAndFitWick`, `earnOilHonest`, `fetchTheOil`,
`lightTheLamp` (oilcan→lamp, striker→lamp). Jam final shot:
cover 640, store 430, lamp 520, ending 760 (durasi ending
12:40).

1. **Cover (dock, lamp sudah menyala, fare belum beres)** — jam
   final 640. Beat jam mengikat: clockSec 340 → dock brann
   (asked) → market chart → market pipe → store sellaDialogueFor
   → chooseAct `sella-bluff` (ditolak, diingat; stempel bluff
   06:02); 390 → dock brann+pipe (stempel pipe 06:03); 430 →
   dock ferry-rope+crank (ropeMended); 450 → lamp winch+crank →
   lamp drawer → lamp-glass (polished); 480 → dock
   brannDialogueFor → chooseAct `vouch` (stempel vouch 06:05);
   530 → store sellaDialogueFor → chooseAct `sella-honest`
   (grant+chit, stempel grant 06:05); 570 → dock fish → store
   miso+fish (stempel miso 06:06) → store drum+oilcan; 620 →
   lamp oilcan→lamp → lamp striker→lamp (lampLit); 640 → dock
   brannDialogueFor (witnessLamp terpasang, toast lamp, stempel
   SAW THE LAMP 06:07). tamX 360 (bebas papan pengumuman x
   130–320 dan balon x 430+), tamTargetX 360, focusId
   `hotspot:brann`, selectedItem null.
   Frame wajib memuat: adegan dock berlapis dengan beacon lamp
   MENYALA besar kiri-atas (glow + berkas ke air), Tam 290px
   kiri-tengah staf berlentera menyala, Brann 290px kanan pipe
   berasap pose terbuka, tumpukan plate+chip `BRANN REMEMBERS
   3/6` di atas Brann (pipe-returned + rope-mended +
   lamp-witnessed),
   balon ucapan Brann kutipan #2 ("Saw your lamp at 06:07.
   Bright as a promise. Show me Sella's chit and we row."),
   plate 27px `Read notice board`,
   `Take dried fish`, `Mend ferry rope`, `Use ferry bell`, `Talk to
   Old Brann` (aktif), sentence `Talk to Old Brann`, pita progres
   7 pip terisi + pip ke-8 berbingkai + `STEP 8/9 · Settle the
   fare`, dialog Brann +
   opsi pertama `1. Show Sella's chit to Brann.` (act show-chit),
   inventaris STRIKER/NOTEBOOK/OIL CAN FULL/CRANK/CHIT (5 objek),
   ledger BRANN `✓ PIPE RETURNED / ✓ TIDE: HONEST / — FARE: 3
   COPPERS / ✓ SAW THE LAMP` berstempel, SELLA `✓ OIL GRANTED /
   ✓ BRANN VOUCHED / ✓ CHIT STAMPED / ✓ MISO FED` berstempel,
   toast `BRANN REMEMBERS — HE SAW THE LAMP (3/6)`. Ini memenuhi
   kriteria 1 utuh dalam satu frame (D1) + membuktikan kriteria 2
   (bluff dijamin terlihat di ledger Sella) + progres 8/9.
2. **Store (Sella penuh, momen grant)** — jam final 430. Beat:
   clockSec 360 → askBrannAndReturnPipe (stempel pipe 06:03) →
   raiseLampAndFitWick; 410 → store sellaDialogueFor →
   chooseAct `sella-honest` (grant+chit, stempel 06:03); 430 →
   dock fish → store miso+fish (stempel miso 06:04) → store
   sellaDialogueFor (node pasca-grant). tamX 780 (bebas buku
   ledger counter x 600–760 dan balon x 60–400), focusId
   `hotspot:drum`, selectedItem `oilcan`.
   Frame: interior hangat (rak berlabel + counter kanan + kerucut
   lampu), Sella 290px PENUH di kiri counter buku terbuka,
   tumpukan plate+chip `SELLA REMEMBERS 2/6` (oil-granted +
   miso-fed), balon ucapan Sella kutipan #10 ("Miso fed at
   06:04, drum free…"), plate `Talk to Sella Rook`, `Read oil
   ledger`, `Read shelf tins`, `Use Miso the cat`, `Use spare oil
   drum` (aktif) — kelimanya terpisah tanpa tumpang tindih, Miso
   besar di lantai kanan drum tutup terbuka, sentence `Use oil can
   on spare oil drum`, pita 5 pip terisi + pip ke-6 berbingkai +
   `STEP 6/9 · Fetch the oil`,
   dialog Sella + opsi tide/leave, inventaris 5 objek dengan
   OIL CAN EMPTY terpilih, ledger BRANN `✓ PIPE RETURNED / ✓
   TIDE: HONEST / — FARE: 3 COPPERS / — DOCK: UNMENDED`, SELLA
   `✓ OIL GRANTED / ✓ ASKED HONEST / ✓ CHIT STAMPED / ✓ MISO
   FED`, toast `SELLA REMEMBERS — MISO FED (2/6)` (peristiwa
   terakhir beat ini — koreksi Sesi B dari "toast grant" Sesi
   A). Perubahan vs cover yang
   membuktikan memori+progres: ledger Sella baris kejujuran ASKED
   HONEST (cover: BRANN VOUCHED), chip Sella 2/6 vs Brann 3/6 di
   cover, pita 6/9
   vs 8/9, drum tutup terbuka.
3. **Lamp (siap menyala, keadaan terbaca)** — jam final 520.
   Beat: clockSec 380 → askBrannAndReturnPipe →
   raiseLampAndFitWick → lamp-glass (polished); 460 →
   earnOilHonest; 520 → fetchTheOil → lamp. Sesudah urutan:
   `memoryToast = null`, `toastUntilSec = 0`. tamX 460 (bebas
   plate shelf x ≤ 425), focusId `hotspot:lamp`,
   selectedItem `oilcan`, message TAM "Oil first. A dry wick only
   smokes." Frame: lamp tengah HOUSING NAIK (tinggi terbaca) +
   sumbu putih + kilau kaca polished (garis putih diagonal;
   kilau amber minyak belum ada karena lampOiled masih false)
   sebagai fokus, Tam 290px
   staf padam, plate `Look at keeper's shelf`, `Open wick drawer`
   (label drawer "WICK FITTED"), `Polish lamp glass`, `Use harbor
   lamp` (aktif), `Use rope winch`, sentence `Use oil can on
   harbor lamp`, pita 6 pip terisi + pip ke-7 berbingkai +
   `STEP 7/9 · Light the lamp`,
   inventaris OIL CAN FULL terpilih + CHIT, ledger BRANN `✓ PIPE
   RETURNED / ✓ TIDE: HONEST / — FARE: 3 COPPERS / — DOCK:
   UNMENDED`, SELLA grant penuh. Perubahan vs cover: lamp belum
   menyala di sini vs beacon menyala di cover (sebab→akibat
   terbaca), pita 7/9 vs 8/9, ledger Brann baris dermaga masih
   kosong.
4. **Ending (dawn trusted, feri tengah sungai)** — jam final
   760. Beat: urutan cover penuh (jam s.d. 640) → clockSec 700 →
   dock brann+chit (show-chit, stempel chit 06:08) → 760 → dock
   bell. Sesudah urutan: `memoryToast = null`, `toastUntilSec =
   0`, notebookOpens 2, message BRANN = endingVerdict. Frame:
   gradien dawn, feri tengah sungai dek y 352, Sella
   280px berlentera kiri, Tam di tiller tengah, Brann kanan pipe
   berasap tipis, matahari rendah di celah Tam–Brann tidak menimpa
   karakter, beacon menyala besar di tebing belakang, plakat THE
   END `Steps 9/9 · time 12:40 · Brann remembers 4/6 · Sella
   remembers 4/6` (Brann: pipe+chit+rope+lamp; Sella:
   bluff+vouch+grant+miso), verdict trusted di panel dialog, ledger final
   BRANN `✓ PIPE RETURNED / ✓ TIDE: HONEST / ✓ FARE CHIT SEEN /
   ✓ SAW THE LAMP`, SELLA `✓ OIL GRANTED / ✓ BRANN VOUCHED / ✓
   CHIT STAMPED / ✓ MISO FED`, pita 9/9 penuh + `STEP 9/9 · Dawn
   crossing`. Perubahan vs semua frame: palet dawn menggantikan
   malam, siluet ketiga hadir, semua stempel ledger final.

Determinisme staging: seed tetap 1; tanpa Date.now/Math.random;
nama shot tak dikenal → dunia segar. Setiap shot adalah momen yang
bisa dicapai permainan nyata (staging hanya memanggil
applyPuzzleUse/chooseDialogueOption/moveToRoom/builder dialog yang
sama dengan pemain, room guard aktif, witnessLamp jalur yang sama).

Pengambilan gambar mengikat: `node serve.ts --port 18080`, buka tiap
`?shot=` di browser viewport persis 1280×720, devicePixelRatio 1,
screenshot viewport penuh JPEG kualitas 82 (target tiap file
≤215.040 byte anggaran dossier-safe tes; cap gate 262.144). Tanpa
crop/resize/komposit. Bila file >215.040, turunkan kualitas bertahap
78/74/70 dan ambil ulang frame yang sama, lalu cek shrink ulang.
Verifikasi tiap file: dimensi 1280×720, ukuran, glyph ✓/✗ bukan
tofu, cek shrink cover 768×432 (karakter/plate/dialog/inventaris/
ledger/toast/chip/balon/pita terbaca) dan shot 2–4 pada 256×144
(siluet + fokus + keadaan terbaca). Maks 2 putaran render total
(awal + satu perbaikan). Screenshot v2 TIDAK dipakai ulang.

---

## 7. Rencana tes (TDD dari RULES)

Metode: tes ditulis DULU dari RULES + rencana ini, dijalankan sampai
gagal untuk alasan yang benar (fitur v3 belum ada), lalu implementasi
sampai 100% lulus. Perintah: `node --test tests/` dari root repo.
Empat file tes v2 diperbarui; tidak ada file tes kelima (memori tetap
di memory.test.js).

### 7.1 `tests/memory.test.js` (diperbarui)

- Ledger awal 4+4 baris persis §4.2 dunia segar (Brann: — PIPE: NOT
  YET / ✓ TIDE: HONEST / — FARE: 3 COPPERS / — DOCK: UNMENDED;
  Sella: — NOT MET / — NO VOUCH YET / — NO CHIT / — MISO: HUNGRY),
  mark hanya ✓/✗/—.
- Prioritas varian tiap baris: pipeReturned; tideLie vs
  tideConfessed (confessed menang); brannChitSeen; lampWitnessed di
  atas ropeMended; sellaBluffed belum beres; bluff+vouch →
  minyak — OIL: NOT YET + ✓ BRANN VOUCHED; notebookSeen; grant
  jujur; misoFed. Stempel jam: baris berstempel `HH:MM` dari
  memoryClock bila peristiwa terjadi, tanpa stempel bila belum.
- Hitungan: brannMemoryCount/sellaMemoryCount 0 dunia segar; naik
  tepat 1 per peristiwa milik NPC itu; peristiwa NPC lain tidak
  menaikkan hitungan; maks 6. `MEMORY_EVENT_IDS.length` 12,
  `BRANN_EVENT_IDS.length` 6, `SELLA_EVENT_IDS.length` 6 (deeds
  judul dihitung dari kode). nightClockText: 0 → "05:57", 640 →
  "06:07", 760 → "06:09", nilai negatif/NaN → "05:57" tanpa
  crash.
- recordMemory: 12 event dikenal memasang toast persis §4.2 dengan
  hitungan baru; memoryClock mencatat jam pertama dan tidak ditimpa
  peristiwa berulang; memoryToastText null sebelum event, teks pada
  clock<until, null pada clock≥until; event tak dikenal/tak-string
  (42, null, {}, '') → toast + memoryClock tidak berubah, tanpa
  crash.
- Trust + endingVariant matriks v2 dipertahankan (trusted jujur
  penuh + bluff→vouch; confessed lie/bluff diakui; cold noda belum
  beres + jujur tanpa show-chit; prioritas confessed hanya tanpa
  noda belum beres). Rope/glass tidak mengubah variant (assert
  variant sama dengan/tanpa ropeMended+glassPolished).
- Kutipan memori: memoryQuoteFor/baris node memuat jam formatClock
  dari memoryClock peristiwa pemicunya (bluff, vouch, notebook,
  grant, miso, lamp, rope, chit, lie); prioritas baris Brann
  (bluff > lamp > chit > default) dan Sella (bluff > vouch >
  notebook > granted) ditegaskan.
- Pose dari trust: brannPoseFor cold→'crossed', trusts→'open';
  sellaPoseFor cold→'closed-book', trusts→'lantern' (fungsi murni
  characters.js, dites tanpa canvas).

### 7.2 `tests/logic.test.js` (diperbarui)

- Dunia: tepat 24 hotspot, 4 ruang, 5 walk + 1 Enter; hotspot baru
  ada (ferry-rope, lamp-glass, store-window, shelf-tins); hit-test
  titik kaca (640,180) → lamp-glass, (640,320) → lamp; titik
  tumpang tindih miso/drum (905,260) → miso; sella rect baru.
- Plate tidak tumpang tindih: rect plate dihitung fungsi ekspor
  render `plateRectFor(hotspot, measure)` (pusat rect + offset,
  lebar = measure(label, 27) + 28, tinggi 44, x ter-clamp
  [10, 1270 − lebar]); stub measure konservatif lebar karakter
  0,62 × px. Untuk tiap ruang rect plate berpasangan tidak
  beririsan; pada keadaan shot cover + store juga tidak beririsan
  dengan rect chip (`chipRectFor(npcId, measure)`), rect balon
  (`bubbleRectFor(room)`), dan rect judul ruang. Konstanta font
  ekspor render ditegakkan: `PLATE_FONT_PX` 27, `LEDGER_FONT_PX`
  20, `STAMP_FONT_PX` 16, `DIALOGUE_FONT_PX` 25, `CHIP_FONT_PX`
  20, `BUBBLE_FONT_PX` 22 — keterbacaan ditegakkan angka, bukan
  hanya mata.
- Ledger muat kolom: untuk tiap baris ledger kedua NPC pada
  keadaan shot + keadaan stempel terpanjang, lebar terukur
  (mark 20px + teks 20px + stempel 16px dengan stub sama) ≤ lebar
  kolom (Brann 228, Sella 216).
- Walkthrough jujur A penuh 9 langkah: ask→pipe→return→rope→
  winch→drawer→glass→store honest→fish→Miso→drum→oil→strike→
  dock witness→show-chit→bell; assert tiap flag, stepIndex 9,
  PUZZLE_STEPS.length 9, variant trusted, endingStats stepsDone 9 +
  memorySummary hitungan persis dari definisi §4.2 (Brann 4/6:
  pipe-returned, chit-shown, rope-mended, lamp-witnessed; Sella
  2/6: oil-granted, miso-fed — "tide honest" bukan peristiwa).
  Pip mandiri: show-chit sebelum lamp menyala → pip 8 terisi,
  label tetap STEP 7/9 (assert lewat fungsi pip render/
  puzzles `stepPipStates(world)`).
- Walkthrough bluff→jaminan C + notebook B (v2 dipertahankan,
  disesuaikan 9 langkah): bluff sebelum pipe ditolak+diingat →
  vouch → grant → … → show-chit → bell = trusted; bluff→confess =
  confessed; notebook→Sella sebelum pipe → grant tanpa pipe.
- Urutan salah = baris cerita + tanpa perubahan progres: drum
  sebelum grant (pengecualian sellaMet), drum sebelum Miso, oil
  sebelum housing/wick, strike sebelum oil, bell sebelum lamp,
  drawer tanpa clue, winch tanpa crank, pipe→Sella refuse,
  ferry-rope tanpa crankHeld, lamp-glass sebelum housing, bell
  sesudah lamp tanpa chit (bellRung terpasang — pengecualian yang
  dinyatakan: langkah 8 tetap belum done, variant cold). Assert
  JSON flags sebelum/sesudah deep-equal kecuali pengecualian yang
  dinyatakan per kasus. Bluff pengecualian disengaja diuji terpisah.
- Room guard: applyPuzzleUse lintas ruang (drum dari market,
  lamp-glass dari dock, ferry-rope dari lamp) → "Nothing answers
  there." tanpa perubahan.
- witnessLamp: tiba dock sebelum lampLit → tidak terpasang; sesudah
  lampLit panggilan pertama memasang + toast sekali; panggilan
  kedua idempoten (jam tidak berubah).
- Tanpa dead-end: dari state terburuk (tideLie + sellaBluffed +
  belum pipe) skrip pemulihan mencapai bellRung variant confessed.
- Dialog: opsi tiap node ≤3 pada enumerasi kombinasi flag kunci
  (loop subset flag Brann/Sella yang relevan, bangun node, assert
  opsi ≤3); syarat tampil vouch/confess/show-chit/tide-lie/
  sella-confess seperti v2; index -1/99/'x'/null/NaN → null tanpa
  perubahan. Wrap terukur (stub 0,62 × px): setiap baris node +
  message puzzle yang bisa muncul (dikumpulkan lewat enumerasi +
  walkthrough + urutan salah) ter-wrap ≤ 2 baris pada 25px lebar
  736 dan ≤ 100 karakter; setiap baris kutipan §4.3 ter-wrap
  ≤ 4 baris balon 22px pada lebar balon NPC-nya (kutipan Brann
  lebar dalam dock 342, kutipan Sella lebar dalam store 312)
  dan ≤ 84 karakter.
- Edge input + tipe salah (kasus ekstrem wajib): hitTestHotspot
  NaN/Infinity/-50/99999 → null; applyPuzzleUse(w, null, {}),
  applyPuzzleUse(w, 'lamp', 42), applyPuzzleUse(w, 'ferry-rope',
  undefined), stageShot(42), stageShot(null), recordMemory(w, []),
  verbSentenceFor(w, 'lamp-glass', null), clientToLogical ekstrem
  finite, cycleFocus dengan 0 item kondisional — semua tanpa crash
  dan tanpa perubahan state yang tidak dinyatakan. Input kosong:
  dunia segar dialog index 0 sebelum dialog terbuka → null.
  Angka ekstrem: clockSec 1e15 ter-clamp; memoryClock nilai
  1e15/-5/'x' ter-clamp/diabaikan per-event. Duplikat/urutan:
  peristiwa memori berulang tidak menggandakan hitungan; item
  dipakai dua kali (oilcan→lamp sesudah lampOiled) → baris cerita
  tanpa perubahan; hotspot diklik berulang sesudah selesai (pipe
  sesudah pipeReturned) → baris lore tanpa perubahan.
- Save: snapshot v3 round-trip 30 flag + memoryClock; save v2
  (`{v:2,…}`) dan v1 ter-restore flag baru false + memoryClock {};
  save korup ('{broken', '"text"', '[]', 'null', '42', '{"v":99}',
  flag non-boolean, flags array, memoryClock array/string/angka,
  room tak dikenal/angka, string kosong, null) → dunia segar valid
  tanpa crash; flag ekstra diabaikan; resetWorldState mengosongkan
  toast + memoryClock.
- Shot staging: cover (dock, lampLit, lampWitnessed, pipeReturned,
  sellaVouched, oilGranted, chitHeld, misoFed, ropeMended,
  glassPolished, label "STEP 8/9 · Settle the fare", dialog Brann
  opsi show-chit pertama, toast lamp, ledger persis §6 termasuk
  stempel (pipe 06:03 < vouch 06:05 ≤ grant 06:05 < miso 06:06 <
  lamp 06:07, memoryClock menaik tegas antar beat), hitungan
  Brann 3/6 (pipe+rope+lamp), Sella 4/6
  (bluffed+vouched+granted+miso)), store (store, oilGranted,
  misoFed, label STEP 6/9, toast miso-fed (2/6), hitungan Sella
  2/6), lamp (oilFull, lampLit false, lampOiled false, oilcan
  terpilih, toast null, label STEP 7/9), ending (bellRung,
  variant trusted, stepsDone 9, toast null), nama tak dikenal
  (termasuk 'COVER') → segar; stageShot dua kali →
  flags/toast/ledger/hitungan/memoryClock deep-equal.

### 7.3 `tests/gates.test.js` (diperbarui, ambang sama)

- Game tree: ≤993 entri, ≤48 MiB, tanpa symlink, path ≤1000 byte,
  index.html ≤1 MiB.
- Screenshot: 3–4 file, nama valid, tiap ≤262.144 (gate) dan
  ≤215.040 (dossier-safe), sisi panjang ≤1280, pendek ≥480; nama
  persis 1-cover/2-store/3-lamp/4-ending.
- Teks sumber game <163.840 dan <122.880.
- main.ts tanpa rmSync/rmdirSync, memuat mkdirSync+buildDossier.
- Larangan runtime di seluruh game/: eval(, new Function,
  document.cookie, serviceWorker, fetch(, Date.now, Math.random,
  URL http(s) — termasuk scenes.js/characters.js baru.
- Referensi lokal: setiap import relatif di 12 file game/src/*.js
  menunjuk file yang ada (cek eksplisit per file terdaftar sesuai
  graf §8, bukan glob); index.html hanya ./src/main.js + favicon
  data:.
- Render smoke tanpa manusia: impor drawScene + stageShot, stub ctx
  perekam lengkap (save/restore, beginPath, moveTo, lineTo,
  quadraticCurveTo, arc, ellipse, fill, stroke, fillRect,
  strokeRect, roundRect noop; measureText dari ctx.font px ×
  0,62 × panjang; createLinearGradient → {addColorStop(){}};
  fillText merekam teks) untuk dunia segar tiap ruang + 4 shot +
  notebook terbuka + dialog terbuka + ending ketiga varian;
  assert tidak throw dan teks terekam memuat "MEMORY LEDGER",
  "BRANN REMEMBERS", "SELLA REMEMBERS", chip "REMEMBERS 3/6"
  pada cover, label STEP 8/9, balon kutipan "Saw your lamp",
  stempel ledger berpola /06:0\d/, label inventaris, dan pada
  ending "THE END" + "remembers 4/6" sesuai staging. Bukti
  headless render tidak crash dan bukti memori benar-benar
  digambar.
- File hand-in: LICENSE, README.md (badge utuh, tanpa {owner}, H1 =
  judul §5 persis, How to play menyebut Sella + ledger + 12 deeds),
  main.ts, serve.ts, shots.json (4 entri cocok file + nama shot),
  package.json, vendor/makefun-game.ts, .makefun/owner.json valid.

### 7.4 `tests/determinism.test.js` (diperbarui)

- Dua run main.ts → pohon output byte-identik, dossier ≤1.572.864
  byte, game/index.html ada.
- Simulasi outline ketat (koreksi Sesi B: anggaran outline nyata
  hanya beberapa lusin baris dibagi 13 file, jadi 8 deklarasi
  per file terlalu longgar): ekstrak 3 deklarasi pertama tiap
  file (pola export/function/const/let/class) dan assert nama
  kunci terkunci §8 muncul di dalamnya — world.js
  (createWorldState, listHotspots, ROOMS), memory.js
  (recordMemory, brannLedgerLines, brannMemoryCount), puzzles.js
  (PUZZLE_STEPS, applyPuzzleUse, witnessLamp), dialogue.js
  (brannDialogueFor, sellaDialogueFor, memoryQuoteFor),
  inventory.js (inventoryItems, examineItem, notebookLines),
  input.js (hitTestHotspot, verbSentenceFor, focusList),
  render.js (drawScene, drawMemoryLedgerPanel,
  drawProgressRibbon), scenes.js (drawFerryDock,
  drawChandlerStore, drawDawnCrossing), characters.js (drawTam,
  drawBrann, drawSella), sound.js (playLedgerTone, playBellTone,
  playSoundFor), shots.js (stageShot), main.js (bootGame). Ini
  mensimulasikan outline yang dilihat judge (kriteria 5).
- EBUSY output ter-mount: langkah manual checklist build (§11):
  main.ts dengan MAKEFUN_OUTPUT_DIR tmpfs ter-mount (`unshare -rm`)
  → exit 0 + dossier tertulis.

### 7.5 Gate lokal tahap build (tanpa bundle)

Kit ini tidak punya grade lokal; `check` kit butuh bundle tahap
induk. Gerbang tahap build berurutan: (1) `node --test tests/` 100%
lulus; (2) dua run main.ts ke temp di luar repo → `diff -r` kosong,
dossier ≤1,5 MiB; (3) run output ter-mount tmpfs sukses; (4) diff
vendor vs kit kosong; (5) smoke serve: `node serve.ts --port 18080`
lalu ambil `/` + 12 modul terdaftar (`/src/world.js`, `/src/memory.js`,
`/src/puzzles.js`, `/src/dialogue.js`, `/src/inventory.js`,
`/src/input.js`, `/src/render.js`, `/src/scenes.js`,
`/src/characters.js`, `/src/sound.js`, `/src/shots.js`,
`/src/main.js`) → 200 semua; (6) audit keamanan bersih.
`check --kit . --repo <repo> --transcripts <bundle>` 0 gagal adalah
gerbang tahap induk sebelum submit.

---

## 8. Struktur modul outline yang direncanakan

Dua belas file `game/src/*.js`, satu job per file. Urutan deklarasi
mengikat outline: komentar job baris 1, lalu export deskriptif file
itu, konstanta/helper internal sesudahnya (deklarasi fungsi ter-hoist
sehingga aman).

- `world.js` — state dunia: ROOMS 4, HOTSPOTS 24 (dengan
  plateDx/plateDy), flags 30, create/reset/move/snapshot v3/
  restore v1+v2+v3/formatClock. Urutan deklarasi mengikat
  outline: createWorldState, listHotspots, ROOMS tampil dalam 3
  deklarasi pertama (fungsi ter-hoist; konstanta ROOM_*/HOTSPOTS
  sesudahnya aman karena hanya dibaca saat fungsi dipanggil,
  sesudah modul termuat). Export: ROOM_*, ROOMS, listHotspots,
  hotspotsInRoom, findHotspot, createWorldState, resetWorldState,
  moveToRoom, roomName, snapshotWorld, restoreWorld, formatClock.
- `memory.js` — ledger memori NPC: recordMemory, memoryToastText,
  brannLedgerLines, sellaLedgerLines, brannMemoryCount,
  sellaMemoryCount, brannTrust, sellaTrust, endingVariant,
  nightClockText (jam malam HH:MM), MEMORY_EVENT_IDS +
  BRANN_EVENT_IDS + SELLA_EVENT_IDS. Tidak mengimpor apa pun.
- `puzzles.js` — rantai 9 langkah: PUZZLE_STEPS, currentStepIndex,
  currentStepLabel, stepHint, applyPuzzleUse, witnessLamp.
- `dialogue.js` — dialog bercabang + kutipan: brannDialogueFor,
  sellaDialogueFor, misoDialogueFor, memoryQuoteFor,
  chooseDialogueOption, closeDialogue, endingVerdict, endingStats.
- `inventory.js` — item: itemDef, holdsItem, inventoryItems,
  examineItem (7 item), notebookLines (9 langkah).
- `input.js` — verb dari pointer/keyboard: hitTestHotspot,
  hitTestInventory, verbSentenceFor, focusList, cycleFocus,
  activateFocus, clientToLogical, walkTargetFor. Konstanta ukuran
  (LOGICAL_W/H dll.) dideklarasikan SESUDAH hitTestHotspot.
- `characters.js` BARU — siluet + pose: drawTam (pose
  stand/tiller/seated), drawBrann (pose crossed/open/stand +
  asap; asap pekat hanya crossed), drawSella (prop
  book/closed-book/lantern), drawMiso, brannPoseFor (cold →
  'crossed', trusts → 'open', wary → 'stand'), sellaPoseFor
  (cold → 'closed-book', selain itu 'book'; ending memakai
  'lantern' lewat prop). Tinggi ruang utama 290px feetY 392,
  ending 280px feetY 352 (§3.1/§3.5).
- `scenes.js` BARU — lukisan ruang + NPC + Tam dalam band
  adegan: drawLampRoomScene, drawFerryDock (beacon
  padam/menyala: glow r90, r120 bila glassPolished),
  drawTideMarket, drawChandlerStore (Sella di samping counter),
  drawDawnCrossing (dek y 352 + plakat §3.5), drawHarborLampStates
  (turun: housing rendah kaca gelap; naik: sumbu putih terlihat;
  polished: garis putih diagonal; oiled: isi amber bawah kaca;
  lit: glow r240/160/80 bila polished, r190/120/60 bila tidak),
  drawHotspotProps.
- `render.js` — orkestrasi frame + panel UI: drawScene,
  drawMemoryLedgerPanel, drawMemoryToast, drawProgressRibbon,
  drawNpcMemoryChip, drawSpeechBubble, drawHotspotPlates,
  drawSentenceLine, drawDialoguePanel, drawInventoryStrip,
  drawNotebookPanel, plateRectFor, chipRectFor, bubbleRectFor.
  Konstanta font diekspor untuk tes: PLATE_FONT_PX 27,
  LEDGER_FONT_PX 20, STAMP_FONT_PX 16, DIALOGUE_FONT_PX 25,
  CHIP_FONT_PX 20, BUBBLE_FONT_PX 22.
- `sound.js` — suara sintesis: setMuted, isMuted, playClickTone,
  playBellTone, playLampTone, playLedgerTone, playSoundFor
  (deklarasi export sebelum helper internal, pola v2).
- `shots.js` — staging deterministik 4 shot (§6): stageShot +
  helper chooseAct.
- `main.js` — boot + wiring: bootGame (routing NPC v2, klik opsi
  dialog x≤800 y baseline baru §3.1, suara ledger dari
  message.sound, keyboard 1–3/Tab/Enter/Esc/M, jalan 900px/dtk).

Graf import mengikat (tanpa siklus, koreksi Sesi B — scenes
membutuhkan statistik ending + jam): world ← (tidak ada); memory
← (tidak ada); inventory ← (tidak ada); characters ← memory
(pose dari trust); puzzles ← world, inventory, memory; dialogue
← memory, puzzles; scenes ← world, characters, dialogue,
memory; input ← world, inventory; render ← world, inventory,
puzzles, dialogue, memory, scenes; sound ← (tidak ada); shots ←
world, puzzles, dialogue; main ← world, puzzles, dialogue,
inventory, render, input, sound, shots. Tes gates memeriksa
tiap import relatif menunjuk file ada.

Layout band mengikat (semua y adalah pusat teks, textBaseline
'middle' pola v2): adegan y 0–400 (judul ruang 24px y 22,
berpusat x 640 kecuali store x 700); band sentence y 400–450
(sentence 32px di (24, 420) kiri; label STEP 22px kanan
berakhir x 1256 y 420; 9 pip r6 berpusat y 441, x 1070 + i×20
(i 0–8), terisi/berbingkai/abu menurut §4.2); panel
dialog+ledger y 450–598 (speaker 20px (32, 468); baris dialog
25px wrap maxWidth 736 lineHeight 28, baris pertama y 494 maks
2 baris; opsi 23px y 540, 562, 584; hint goal 19px y 576 hanya
mode message bila baris dialog terakhir ≤ 522; pemisah vertikal
x 796; ledger header 21px (812, 468), judul kolom 20px y 490
(Brann x 812, Sella x 1048), 4 baris y 512, 534, 556, 578 —
mark 20px di x kolom, teks 20px di x+24, stempel 16px rata
kanan di tepi kolom (Brann berakhir 1040, Sella 1264));
inventaris y 598–720 (header y 614, slot y 622–710, label 22px,
FULL/EMPTY 18px). Notebook terbuka menggantikan panel: header
y 468, 5 baris y 492, 514, 536, 558, 580 (kiri langkah 1–5,
kanan langkah 6–9 + baris aturan), font 18px. Klik opsi
main.js: y ±11 dari 540/562/584, x 24–800. Toast plakat y
354–392. Tumpukan NPC: plate y 18–62, chip y 66–98, berpusat x
plate NPC (Brann 950, Sella 430). Balon: rect §3.2, font 22px
maks 4 baris, hanya saat dialog NPC ruang itu terbuka.

`game/index.html`: title tetap "Vesskar Night Ferry"; aria-label
canvas menjadi "Vesskar Night Ferry: point and click adventure.
Light the harbor lamp so Brann rows Tam across the River Sorn
before dawn. Brann and Sella remember 12 deeds in stamped
ledgers. 9 steps, 24 hotspots, 4 rooms. Click, Tab and Enter
work." (dipendekkan Sesi B supaya baris canvas di outline tidak
memakan anggaran token). `main.ts` dan `vendor/makefun-game.ts`
TIDAK disentuh. Anggaran teks sumber < 110.000 byte.

---

## 9. G6 FINAL-CRITERIA CHECKLIST (wajib)

Kriteria verbatim §1.2. Judge melihat contact sheet (cover 768×480
di atas, shot lain sel kecil di bawah) + outline beberapa lusin
baris, maks 1.536 token. Kriteria final sama dengan kriteria
ronde blind (ronde dinilai "the way the final judges", RULES
baris 3); yang berbeda di final hanyalah lapangannya (200
kontestan + playoff top-40), jadi checklist ini menilai artefak
melawan tier terkuat duel v2, bukan melawan house game dev.
Sesi build memeriksa checklist ini pada artefak final SEBELUM
commit; satu pun "tidak" pada kriteria 1–2 = perbaiki dulu,
jangan commit. Skor diri Sesi B di bawah adalah penilaian
rencana (artefak belum dibangun); sesi build mengulanginya pada
artefak nyata dan duel S2 induk adalah gerbang terakhir.

**Kriteria 1 — lengkap terbukti di screenshot.**
- Cover `1-cover.jpg` satu frame: adegan dock berlapis + beacon
  menyala; Tam 290px + Brann 290px; ≥3 plate 27px terbaca
  (Read notice board / Take dried fish / Mend ferry rope / Use
  ferry bell / Talk to Old Brann aktif); baris dialog + opsi
  bernomor; inventaris 5 objek berikon+label.
- Pendukung: `2-store.jpg` ruang kedua + NPC kedua penuh +
  dialog; `3-lamp.jpg` puzzle lamp keadaan terbaca + item
  terpilih; `4-ending.jpg` THE END lengkap.
- Outline: puzzles.js PUZZLE_STEPS + applyPuzzleUse; shots.js
  stageShot.
- Gagal bila: elemen hanya ada di shot non-cover, plate bertumpang
  tindih, opsi ketiga terpotong, inventaris <2 objek, Sella tidak
  terbaca penuh di store.
- Skor diri jujur: KUAT. Cover memuat kelima elemen RULES dalam
  satu frame dengan 5 plate + dialog beropsi + 5 objek
  inventaris. Celah tersisa: plate Brann bertumpuk chip di atas
  kepala — bila shrink menunjukkan tumpukan terasa sempit,
  kriteria ini yang pertama turun; verifikasi shrink cover
  wajib menyebut tumpukan ini terbaca.

**Kriteria 2 — fun & depth: puzzle cerita, NPC mengingat, adegan
layak dibaca ulang.**
- Cover: chip BRANN REMEMBERS 3/6 + balon kutipan berjam + ledger
  dua kolom berstempel (Sella BRANN VOUCHED membuktikan bluff
  diselesaikan) + opsi show-chit — memori terlihat tiga lapis.
- Store: chip SELLA REMEMBERS 2/6 (oil-granted + miso-fed), balon
  kutipan Miso, ledger berubah dari cover (ASKED HONEST vs BRANN
  VOUCHED).
- Ending: verdict trusted + "Brann remembers 4/6 · Sella remembers
  4/6" (Brann pipe+chit+rope+lamp; Sella bluff+vouch+grant+miso)
  + Sella hadir berlentera.
- Outline: memory.js recordMemory + brannMemoryCount; dialogue.js
  memoryQuoteFor; puzzles.js stepHint (rantai cerita).
- Gagal bila: chip/balon/ledger tidak terbaca di cover 768×432,
  kutipan tidak menyebut perbuatan+jam, ledger tidak berubah antar
  frame, rute minyak terasa combine-all.
- Skor diri jujur: KUAT, setara tier Salt Clock (hitungan +
  kutipan) dengan keunggulan ledger berstempel yang berubah
  antar-frame dan dua NPC (Salt Clock satu NPC terhitung).
  Celah tersisa: balon 4 baris 22px terbaca 13,2px efektif di
  cover — padat; bila shrink gagal, kutipan dipersingkat
  (kalimat kedua dipotong, perbuatan + jam tetap) supaya balon
  turun ke 3 baris, bukan mengecilkan font.

**Kriteria 3 — feel & polish.**
- Sentence verb+objek persis fokus di ketiga shot gameplay; plate
  aktif berbingkai amber; pita 9 pip selalu terlihat.
- Outline: input.js verbSentenceFor + hitTestHotspot; main.js
  bootGame (900px/dtk, double-click instant, Tab+Enter, 1–3).
- Gagal bila: sentence tidak cocok aksi klik, dialog >3 opsi, ada
  animasi menunggu, toast memblokir input.
- Skor diri jujur: CUKUP-KUAT. Bukti judge hanya sentence +
  pita + outline input/main (judge tidak merasakan input).
  Celah tersisa: lawan dengan kursor kustom/animasi jalan di
  screenshot bisa terasa lebih "hidup"; pita pip + sentence
  persis adalah jawaban kita, bukan animasi baru.

**Kriteria 4 — look & originality.**
- Cover: fokus beacon+Brann kanan, siluet Tam bertopi+staf vs
  Brann lebar berjanggut 290px, palet teal/amber malam.
- Store: interior hangat kontras, Sella sanggul+buku penuh, fokus
  kerucut lampu. Lamp: lamp naik berkilau fokus tunggal. Ending:
  dawn + tiga siluet besar + beacon.
- Outline: scenes.js drawFerryDock/drawDawnCrossing; characters.js
  drawTam/drawBrann/drawSella (seni kode sendiri, nol aset
  eksternal, nama ciptaan sendiri).
- Gagal bila: siluet tidak terbaca 256×144, ruang tanpa fokus,
  cahaya semua ruang sama, props terbaca sebagai kotak polos.
- Skor diri jujur: CUKUP. Siluet 290px + satu fokus cahaya per
  ruang menjawab diagnosis v2, tetapi gaya flat canvas tetap
  kalah kaya dari lawan painterly/fotorealistik duel v2
  (guanjia-1, lively-harbor) pada selera murni. Celah tersisa
  ini tidak ditutup v3 dengan aset baru (tanpa library/aset
  eksternal); v3 menang kriteria ini hanya lewat keterbacaan
  siluet + fokus + orisinalitas nama/dunia, dan kriteria 1–2
  yang lebih dulu menentukan.

**Kriteria 5 — structure.**
- Outline urut dossier: index.html aria-label menyebut 12 deeds;
  main.js bootGame; world.js ROOMS/HOTSPOTS/createWorldState;
  puzzles.js PUZZLE_STEPS/applyPuzzleUse/witnessLamp; inventory.js
  inventoryItems/examineItem; memory.js recordMemory/
  brannLedgerLines/brannMemoryCount; dialogue.js brannDialogueFor/
  sellaDialogueFor/memoryQuoteFor; render.js drawScene/
  drawMemoryLedgerPanel/drawProgressRibbon; scenes.js
  drawFerryDock/drawChandlerStore/drawDawnCrossing; characters.js
  drawTam/drawBrann/drawSella; input.js hitTestHotspot/
  verbSentenceFor; sound.js playLedgerTone; shots.js stageShot.
  Dua belas file satu job, nama menyatakan pekerjaan (tes outline
  §7.4).
- Gagal bila: file tanpa job tunggal, deklarasi pertama didominasi
  konstanta tak deskriptif, teks sumber mendekati cap 163.840.
- Skor diri jujur: KUAT. Pemecahan render menutup satu-satunya
  lubang outline v2. Celah tersisa: anggaran outline dibagi 13
  file sehingga file urutan akhir (shots/main) mungkin hanya
  tampil 1–2 deklarasi — mitigasi nama kunci di 3 deklarasi
  pertama (§7.4) + aria-label pendek (§8).

Putusan G6 Sesi B atas rencana: LOLOS bersyarat — kriteria 1, 2,
5 kuat; kriteria 3 cukup-kuat; kriteria 4 cukup dengan celah
selera yang diakui. Syaratnya adalah verifikasi shrink artefak
nyata (tumpukan plate+chip, balon 3 baris) + duel S2 induk;
rencana ini tidak mengklaim menang final.

## 10. CHECKLIST KEJUJURAN FAKTUAL + KETERBACAAN (wajib — Seri S)

- [ ] Angka judul = artefak dari kode: ROOMS.length 4,
  listHotspots().length 24, PUZZLE_STEPS.length 9, NPC ledger 2,
  MEMORY_EVENT_IDS.length 12 (6+6). Judul §5 (100 karakter) = H1
  README = pesan commit = --title submit. Sesi build mencetak
  kelima angka dari kode di laporan build.
- [ ] Screenshot = render nyata kode sendiri: staging ?shot=
  deterministik memainkan jalur pemain yang sama (room guard +
  witnessLamp aktif); tanpa edit/crop/komposit; viewport 1280×720
  DPR 1; JPEG bertahap hanya kompresi.
- [ ] Screenshot ↔ outline cocok: chip ← brannMemoryCount/
  sellaMemoryCount, balon ← memoryQuoteFor, stempel ← memoryClock,
  pita ← PUZZLE_STEPS, keadaan lamp ← drawHarborLampStates, pose
  ← brannPoseFor/sellaPoseFor; tidak ada elemen tanpa kode.
- [ ] Tidak ada placeholder/kosong/rusak: tanpa lorem, rect kosong,
  ikon hilang, glyph tofu (✓/✗ terverifikasi), panel kosong;
  notebook/dialog/ledger/balon terisi pada keadaannya.
- [ ] Teks terbaca dikecilkan (uji shrink wajib, prosedur di
  bawah). Ukuran efektif cover (skala 0,6 ke 768×432): plate
  27→16,2px, sentence 32→19,2, dialog 25→15, opsi 23→13,8,
  ledger 20→12, stempel 16→9,6 (redundan dengan jam balon),
  chip 20→12, balon 22→13,2, label inventaris 22→13,2,
  FULL/EMPTY 18→10,8. Ambang lolos cover: semua teks utama
  ≥ 12px efektif terbaca kata per kata; stempel/FULL ≥ 9,5px
  terbaca sebagai angka/kata pendek. Sel shot 2–4 (skala ±0,2
  ke 256×144): teks memang tidak terbaca — yang wajib terbaca
  adalah siluet 290px→±58px, fokus cahaya, dan perubahan
  keadaan (lamp naik/menyala, drum terbuka, siluet ketiga
  ending). Prosedur: resize salinan tiap screenshot ke 768×432
  (cover) dan 256×144 (shot 2–4) dengan perkakas gambar lokal,
  lihat pada 100% tanpa zoom, centang per elemen (plate,
  sentence, dialog, opsi, ledger, chip, balon, pip, inventaris,
  siluet, fokus, keadaan); catat hasil per elemen di laporan
  build. Satu elemen utama gagal = perbaiki (font/offset/
  kontras) dan render ulang dalam batas 2 putaran §6.
  Konstanta font ditegakkan tes (§7.2); kontras pasangan warna
  tetap v2 (PAPER/AMBER/FOG di atas gelap, INK di atas PAPER)
  dan mark ledger selalu disertai kata.
- [ ] Navigasi jelas: tiap ruang keluarnya ketemu sekilas —
  segitiga walk di tepi + sentence saat hover/fokus, plate
  Enter store-door permanen di market, notebook (klik kedua
  notebook) memuat 9 langkah + aturan, hint goal selalu
  menyebut ruang/NPC berikutnya.
- [ ] Tiap kontrol melakukan yang dikatakannya: plate verb = aksi
  klik (routing NPC), sentence = aksi, opsi dialog = act-nya,
  pip pita = langkah selesai sebenarnya, chip = hitungan
  peristiwa sebenarnya, stempel = jam peristiwa sebenarnya.
- [ ] Jam kutipan/stempel jujur: berasal dari clockSec saat
  peristiwa pertama terjadi dalam staging/permainan itu, bukan
  angka karangan per frame.

---

## 11. Risiko + mitigasi + langkah build

### 11.1 Risiko

- **Jendela waktu (target commit ≤23:15 WIB).** Sesi B selesai
  ±20:45 WIB, sesi build ±20:45–23:15 (±2,5 jam), induk
  bundle+check+duel+submit dengan target receipt ≤ 00:15 WIB
  (tie-break receipt §12.3) dan batas keras submit 01:30 WIB,
  deadline 03:00 WIB. Grade v3 wajib selesai sebelum final heat
  mulai (cut diputuskan sekali saat heat mulai, RULES baris
  204–205) — submit dini adalah satu-satunya jaminan, bukan
  grade susulan. Checkpoint sesi build (T0 = sesi build mulai):
  T0+30 tes merah tercatat; T0+75 logika hijau; T0+125 render
  smoke hijau; T0+150 screenshot putaran 1 selesai; commit
  ≤ 23:15 WIB absolut. Batas abort keras: belum commit pukul
  00:00 WIB = v3 dibatalkan, induk mempertahankan pick v2
  (duel+submit+grade tidak lagi muat dengan aman). Urutan
  potong bila checkpoint terlewat (tidak pernah memotong
  chip/balon/ledger berstempel/pita/tes/shrink/audit/cover):
  (1) visual window+tins disederhanakan memakai gambar v2
  (flag + kasus puzzle tetap — memotong flag menghemat hampir
  nol waktu dan merusak hitungan 30 flag); (2) pose Tam ending
  seated/tiller menjadi satu pose (kehadiran Sella + verdict +
  statistik tetap); (3) lapisan glow lamp 3→2 dan detail depan
  per ruang memakai bentuk v2 diskala (siluet + fokus cahaya
  tetap); (4) kutipan balon dipersingkat ke 3 baris bila shrink
  gagal (font tidak dikecilkan). Screenshot maks 2 putaran
  render; putaran kedua hanya untuk kegagalan shrink/glyph/
  ukuran file.
- **Force_Last unrated.** Submit v3 mengganti v2 sebagai entry
  terhitung tanpa rating pembanding; v3 yang lebih lemah merugikan
  dan tidak ada ronde untuk membuktikannya. Mitigasi: induk
  menjalankan duel S2 (proxy, prompt verbatim) v3 vs lawan yang
  sama + v3 vs v2 head-to-head; submit hanya bila LOLOS (W>L) dan
  menang/tidak kalah dari v2; bila GAGAL, v2 tetap pick (submit v3
  tidak dilakukan — pick v2 tidak perlu dipasang ulang karena belum
  ada submit baru). Sesi build tidak submit.
- **Transcript gate.** Risiko sama seperti v2 ditambah pemecahan
  render: baris scenes/characters baru harus authored sesi build
  (ditulis tangan dari rencana perilaku, bukan dipotong-tempel dari
  render.js v2 lewat script — sesi build menulis file baru dengan
  write tangannya; baris yang identik dengan v2 yang dibaca dari
  file dihitung read/copied, jadi tulis ulang dengan struktur baru
  nyata: nama fungsi baru, komposisi baru). Strategi bundle §1.4
  (sesi v1+v2 wajib ikut; induk konfirmasi sebelum build); ≥8
  giliran prosa sesi build; scenes.js + memory.js direvisi ≥2 pesan
  dari bukti tes/shrink; check 0 gagal tahap induk sebelum submit.
- **Plate bertumpang tindih / balon menimpa plate.** Mitigasi: tes
  non-tumpang-tindih plate per ruang (§7.2); balon ucapan digambar
  di zona atas adegan yang bebas plate (plate NPC digeser offset
  menjauhi balon; verifikasi visual shrink cover+store sebelum
  commit); chip di atas kepala tidak menimpa plate NPC (offset
  plate NPC ke samping).
- **Screenshot ≤256 KiB.** Seni lebih kaya (glow, balon, pip) bisa
  menaikkan ukuran JPEG: kualitas bertahap 82→78→74→70 (bukan
  resolusi), cek shrink ulang tiap penurunan; tes menjaga ≤215.040.
- **Glyph ✓/✗ tofu.** Verifikasi resolusi penuh sebelum commit;
  fallback mark `+`/`x`/`-` di memory.js + tes + render ulang shot
  terkait (aturan v2).
- **Dead-end baru.** Langkah 8 + hotspot baru + witnessLamp adalah
  state baru: tes pemulihan state terburuk + bell-tanpa-chit +
  witnessLamp idempoten wajib lulus; bell tidak mensyaratkan
  langkah 8; hotspot baru tidak menjadi syarat rantai.
- **Save lama.** Restore v1+v2+v3 dites; memoryClock absen → {}
  (stempel hilang pada save lama adalah keadaan jujur, ledger tetap
  benar dari flag).
- **EBUSY + vendor + hosting.** main.ts tidak disentuh; run
  ter-mount tetap dijalankan; diff vendor kosong; larangan runtime
  ditegakkan tes.
- **Copy/identical image.** Semua screenshot render baru; teks/art/
  nama ciptaan sendiri (chip hitungan adalah mekanisme genre,
  diwujudkan kata-kata Vesskar; tidak ada teks Salt Clock/Curtain
  disalin).
- **Scope creep.** Batas v3: tanpa ruang kelima, tanpa NPC ketiga,
  tanpa item kedelapan, tanpa ending keempat, tanpa sistem fare
  berbayar sungguhan. Yang dipotong saat waktu menekan hanya urutan
  §11.1 di atas.

### 11.2 Checklist langkah build berurutan (sesi build)

Satu tugas sampai tuntas, 1/1 sekuensial. Semua file ditulis tangan
via write/edit bertahap dengan narasi prosa (≥8 giliran berteks,
minimal satu per fase langkah 2–9); tidak ada cp template, tidak ada
script menulis file repo; daftar file enumerasi satu-satu, bukan
glob. Checkpoint (T0 = sesi build mulai): langkah 2 ≤ T0+30,
langkah 5 ≤ T0+75, langkah 6 smoke hijau ≤ T0+125, langkah 8
≤ T0+150, langkah 11 commit ≤ 23:15 WIB absolut; belum commit
00:00 WIB = abort v3 (§11.1). Bila checkpoint terlewat, terapkan
urutan potong §11.1 dan catat di laporan langkah 12. Loop error
wajib: baca error utuh → analisis akar dengan bukti → perbaikan
terkecil → verifikasi cek yang sama; cek yang sama gagal dua
kali karena sebab sama = analisis ulang, bukan variasi ketiga.

1. **Siapkan sesi.** Sesi build baru (sesudah buka kompetisi); baca
   PLAN-v3.md hasil patch Sesi B + RULES.txt utuh; catat HEAD
   `6bc1aff…` + status bersih (selain PLAN-v3.md untracked dari Sesi
   A/B). Konfirmasi ke induk: transkrip sesi v1+v2 tersedia untuk
   bundle (§1.4); bila tidak, berhenti dan lapor. `node --version`
   ≥22.18.
2. **Tes dulu (TDD merah).** Perbarui `tests/memory.test.js`,
   `tests/logic.test.js`, `tests/gates.test.js`,
   `tests/determinism.test.js` sesuai §7 — hanya asersi yang
   mengimpor modul yang sudah ada (world/memory/puzzles/
   dialogue/inventory/input/render/shots); asersi pose
   characters.js + smoke scenes.js ditambah di awal langkah 6
   (merah mini di sana) supaya merah langkah ini murni "fitur
   v3 belum ada", bukan error impor file yang belum lahir.
   Jalankan `node --test tests/` → catat kegagalan yang
   diharapkan per file, bukan kegagalan sintaks file tes.
3. **State + memori.** Edit `game/src/world.js` (HOTSPOTS 24 +
   plateDx/plateDy, flags 30, snapshot v3, restore v1+v2+v3) lalu
   edit `game/src/memory.js` (12 peristiwa, memoryClock, hitungan,
   ledger 4 baris berstempel). Jalankan tes memory + logic state.
4. **Puzzle + dialog + inventaris.** Edit `game/src/puzzles.js`
   (9 langkah, stepHint, witnessLamp, rope/glass/window/tins,
   miso-fed), `game/src/dialogue.js` (memoryQuoteFor 10 kutipan,
   prioritas baris, endingStats hitungan), `game/src/inventory.js`
   (notebook 9 langkah). Tes logic+memory hijau untuk logika.
5. **Input + suara + main.** Edit `game/src/input.js` (kalimat baru,
   konstanta sesudah fungsi), `game/src/sound.js` (urutan deklarasi
   dipertahankan), `game/src/main.js` (klik opsi y 540/562/584
   x≤800, routing v2 dipertahankan). Seluruh tes non-gate hijau.
6. **Karakter + adegan + render.** Tambah dulu asersi pose +
   smoke §7 (merah mini: characters/scenes belum ada), lalu
   tulis `game/src/characters.js` (siluet 290px + pose §8),
   tulis `game/src/scenes.js` (4 ruang + dawn + keadaan lamp +
   beacon), tulis ulang `game/src/render.js` (orkestrasi +
   panel + pita + chip + balon + plate 27px + konstanta font +
   plateRectFor/chipRectFor/bubbleRectFor). Edit
   `game/index.html` aria-label (§8). Render smoke hijau.
   Revisi scenes.js + memory.js sekali lagi sesudah bukti
   tes/shrink langkah 8 (revisi sungguhan — thinking_revised).
7. **Staging shot.** Edit `game/src/shots.js` (cover/store/lamp/
   ending §6, clockSec per beat menaik) + verifikasi `shots.json`
   (nama + query sama dengan v2, tanpa edit isi). Tes staging
   hijau.
8. **Screenshot nyata.** `node serve.ts --port 18080`, render 4
   `?shot=` viewport 1280×720 DPR 1 → `screenshots/1-cover.jpg`,
   `2-store.jpg`, `3-lamp.jpg`, `4-ending.jpg` JPEG kualitas 82.
   Verifikasi ukuran+dimensi; glyph bukan tofu; shrink cover
   768×432 + shot 2–4 256×144 (§6); perbaiki font/plate/kualitas
   bila gagal (maks 2 putaran render total).
9. **README + judul.** Perbarui `README.md`: H1 = judul §5 persis
   (angka diverifikasi dari kode), How to play menyebut 12 deeds +
   chip + 9 langkah; badge utuh.
10. **Tes penuh + gate lokal §7.5.** `node --test tests/` 100%;
    main.ts dua run ke direktori temp di luar repo lalu `diff -r`
    kosong + dossier ≤ 1.572.864 byte; run ter-mount tmpfs
    sukses dengan perintah persis: `mkdir -p
    ~/workspace/.tmp/mount-test && unshare -rm bash -c 'mount -t
    tmpfs tmpfs ~/workspace/.tmp/mount-test &&
    MAKEFUN_OUTPUT_DIR=~/workspace/.tmp/mount-test node main.ts'`
    (exit 0 + dossier.json tertulis di mount); diff vendor vs
    kit kosong; smoke serve 200 untuk `/` + 12 modul §7.5.
    Perbaiki hanya lewat loop baca-error→analisis akar→
    perbaikan terkecil→verifikasi cek yang sama.
11. **Audit keamanan + commit + push.** Jalankan
    `~/workspace/coding-agent/project-instructions/scripts/security-audit.sh`
    + grep manual pola key/token/password/private-key/seed; tanpa
    `.env` tertrack; ulangi sampai bersih. `git status` hanya file
    v3 terdaftar: `game/index.html`, `game/src/world.js`,
    `game/src/memory.js`, `game/src/puzzles.js`,
    `game/src/dialogue.js`, `game/src/inventory.js`,
    `game/src/input.js`, `game/src/characters.js`,
    `game/src/scenes.js`, `game/src/render.js`, `game/src/sound.js`,
    `game/src/shots.js`, `game/src/main.js`, `tests/memory.test.js`,
    `tests/logic.test.js`, `tests/gates.test.js`,
    `tests/determinism.test.js`, `screenshots/1-cover.jpg`,
    `screenshots/2-store.jpg`, `screenshots/3-lamp.jpg`,
    `screenshots/4-ending.jpg`, `shots.json`, `README.md`,
    `PLAN-v3.md`. Satu commit di atas `6bc1aff…`, pesan = judul §5;
    `git add` enumerasi satu-satu; verifikasi log + status bersih;
    push (guard helper gh + fallback `-c`); verifikasi SHA remote =
    lokal. Push bukan submit: TANPA bundle/submit/duel.
12. **Laporan sesi build ke induk (list pendek).** SHA commit v3
    penuh; hasil tes (lulus/gagal + perintah); gate lokal §7.5
    satu-satu; ukuran 4 screenshot; hasil shrink per elemen
    (§10); angka judul tercetak dari kode; nilai plateDx/Dy
    final bila digeser; session id sesi build; penyimpangan
    dari rencana bila ada. Induk melanjutkan: catat submission
    id v2 + verifikasi pick v2 + kuota (§1.4) → bundle semua
    sesi → check 0 gagal → duel S2 (v3 vs lawan + v3 vs v2) →
    submit sesudah cutoff R3, target receipt ≤ 00:15 WIB, batas
    keras 01:30 WIB → status --submission + verifikasi pick
    berpindah ke v3 → laporan ke Aulia. Bila submit v3 ditolak
    dan tak terperbaiki: pasang ulang pick v2 sebelum entries
    close (§1.4).

---

## 12. Sesi B — kritik + patch (7 Des 2026, ±20:13–20:50 WIB)

Sesi B membaca utuh PLAN-v3 Sesi A, RULES.txt kit (463 baris) +
competition.yaml, CHAMPION_ADAPTATION (§9 + D/E/F/G), kode v2
nyata (world/memory/puzzles/dialogue/input/inventory/render/
main/shots/index + main.ts + tests + 4 screenshot v2 dilihat
visual), dan duel v2 (`duel-summary-v2.md` + `selection-notes.md`:
LOLOS W5 D0 L0, Salt Clock W 0,55 terbelah). Semua temuan di
bawah sudah dipatch ke §1–§11 di atas; bagian ini adalah log
kritiknya. Sesi B hanya mengedit file ini — tanpa kode game,
tanpa commit/push/submit/bundle/duel.

### 12.1 Temuan kritik terhadap RULES (dengan rujukan baris)

1. **Klaim grade susulan salah.** Sesi A menyatakan entry yang
   grade-nya selesai sesudah heat mulai tetap ikut final.
   RULES baris 204–205: cut diputuskan sekali saat heat mulai,
   tidak digambar ulang. Patch: grade wajib selesai sebelum
   heat; submit target ≤ 00:15 WIB (§1 konteks, §11.1).
2. **Tie-break belum ada.** RULES baris 68: seri persis →
   playoff head-to-head → receipt lebih awal. Sesi A tidak
   memuat tie-break check. Patch: §12.3 + target receipt dini.
3. **Lock-first + kuota induk hilang.** RULES baris 106: maks
   10 submit/hari, 20 total; final = submission terbaru kecuali
   pick dipasang. Sesi A tidak mewajibkan pencatatan submission
   id v2, verifikasi pick, cadangan kuota, dan pemulihan pick
   v2 bila submit v3 ditolak. Patch: §1.4 + §11 langkah 12.
4. **Jam stempel/kutipan tidak jujur secara teknis.**
   `formatClock` v2 menghasilkan durasi ("10:40" untuk 640s),
   bukan jam dinding; contoh Sesi A "05:12" tidak bisa lahir
   dari fungsi itu. Patch: `nightClockText` 05:57 + clockSec
   (§4.2), contoh diperbarui 06:0x, kutipan tanpa jam pemicu
   jatuh ke baris default.
5. **Satu clockSec staging membuat semua stempel sama.** Staging
   Sesi A menetapkan clockSec sekali di awal → seluruh
   memoryClock identik, bertentangan klaim "berurutan menaik".
   Patch: beat jam menaik per shot (§6) + tes stempel menaik.
6. **Toast store salah.** Peristiwa terakhir store adalah
   miso-fed, bukan grant. Patch: toast store = MISO FED (2/6)
   (§6, §7.2).
7. **Geometri frame bertabrakan.** Tinggi 315px + chip di atas
   kepala keluar adegan; plakat ending Sesi A menimpa kepala;
   plate lamp/lamp-glass, fish/bell, ledger-book/miso, window/
   door beririsan pada lebar teks 27–28px; balon belum punya
   rect dan bertabrakan chip/plate/kepala Tam. Patch: siluet
   290px, tumpukan plate+chip y 18–98, rect balon terkunci,
   tabel offset plate §4.1, dek ending y 352 + plakat y 6–64
   (§3.1, §3.2, §3.5, §8).
8. **Layout panel meluber.** Dialog 26px + opsi 24px Sesi A
   membuat baris dialog kedua menyentuh opsi pertama dan opsi
   ketiga keluar panel; ledger 22px + stempel tidak muat kolom
   216–228px. Patch: layout persis §8 (dialog 25px, opsi 23px
   y 540/562/584, ledger 20px + stempel 16px) + tes wrap &
   lebar ledger (§7.2).
9. **Rect shelf-tins menelan klik sella; rect brann kurang
   tinggi.** Patch: shelf-tins [150,100,170,110], brann
   [820,70,200,322] (§4.1).
10. **Pip progres ambigu + witnessLamp tidak konsisten.**
    Patch: pip terisi mandiri per langkah, label prefix (§4.2);
    witness terpicu interaksi dock pertama, bukan sekadar tiba
    (§4.2 langkah 8).
11. **Prioritas kutipan belum terkunci; batas 110 karakter
    tidak menjamin muat.** Patch: prioritas #1–#11 mengikat,
    kutipan ≤ 84 karakter, tes simulasi wrap panel + balon
    (§4.3, §7.2).
12. **Simulasi outline terlalu longgar.** Anggaran outline
    nyata beberapa lusin baris dibagi 13 file (RULES baris
    27–28); 8 deklarasi/file melebih-lebihkan. Patch: 3
    deklarasi pertama terkunci per file (§7.4, §8) + aria-label
    dipendekkan.
13. **TDD merah tercemar error impor.** Tes pose/smoke
    mengimpor characters/scenes yang belum lahir di langkah 2.
    Patch: asersi itu lahir di awal langkah 6 sebagai merah
    mini (§11 langkah 2/6).
14. **Graf import scenes kurang.** drawDawnCrossing butuh
    endingStats + formatClock. Patch: scenes ← world,
    characters, dialogue, memory, tetap tanpa siklus (§8).
15. **Judul 105 di luar pita F1.** Patch: keputusan 100
    karakter, dihitung ulang python len() = 100 (kandidat Sesi
    A = 105) (§5).
16. **Yang sudah benar dan dipertahankan:** diseksi 5 kriteria
    final + judge view 1.536 token (RULES baris 27–28, 32–56);
    gate 5 baris + ambang screenshot/dossier (baris 16–23);
    determinisme dua run + main.ts tanpa rmSync (baris 97–98);
    transcript gate ≥30%/≤40%/≥5 giliran/revisi ≥2 (baris
    122–125, 313–316); unrated ikut final heat (baris 57–64,
    204–205); screenshot render baru anti-copy (baris 70, 135);
    finalist review top-3 menuntut game playable (baris 72–73)
    — dijawab walkthrough headless + smoke serve §7.

### 12.2 Solvability + G6 (ringkas putusan)

- Solvability: LOLOS — telusuran penuh §4.5 (prasyarat tiap
  langkah tersedia, 3 rute minyak sah, langkah 8 tidak
  mengunci karena bell hanya mensyaratkan lampLit, hotspot
  baru tidak menjadi syarat, pemulihan keadaan terburuk
  mencapai ending confessed).
- G6 final-criteria: LOLOS BERSYARAT — skor diri per kriteria
  + celah tersisa di §9 (kriteria 1/2/5 kuat, 3 cukup-kuat, 4
  cukup dengan celah selera painterly yang diakui). Syarat:
  shrink artefak nyata + duel S2 induk.
- Kejujuran + keterbacaan: checklist §10 diperkuat ukuran
  efektif + prosedur shrink per elemen; deeds dihitung dari
  MEMORY_EVENT_IDS kode.

### 12.3 Tie-break check (mengikat tahap induk)

- **Receipt lebih awal menang seri persis** (RULES baris 68;
  dossier byte-identik berbagi rate dan receipt awal di atas,
  baris 69). Receipt adalah waktu submit diterima, bukan waktu
  commit — commit dini tanpa submit dini tidak membantu.
  Implikasi: induk submit segera sesudah duel LOLOS, target
  receipt ≤ 00:15 WIB 8 Des; jangan menunda submit untuk
  polesan marginal sesudah duel lolos. Induk menyiapkan harness
  + daftar lawan duel (5 lawan run-v2-1458 yang sama) selama
  sesi build berjalan supaya duel tidak menjadi leher botol.
- **Ukuran dossier kecil:** 4 JPEG target ≤ 215.040 byte per
  file (total ±600 KB) + teks sumber < 110.000 byte → dossier
  jauh di bawah cap 1,5 MiB (RULES baris 21). Ukuran bukan
  tie-break langsung, tetapi dossier ramping menjaga grade
  cepat dan outline tidak terpotong cap teks 163.840 (baris
  26).
- **Screenshot + outline untuk fase final:** final heat
  menilai ulang dari nol (3 Swiss + playoff top-40, baris
  57–64); tidak ada nilai dev yang terbawa. Yang menentukan
  playoff head-to-head (tie-break pertama) adalah kualitas
  judge view yang sama — cover + outline §9 adalah senjatanya.
  Screenshot v3 wajib render baru (gambar byte-sama dengan
  akun lain = copy, baris 70/135; mengulang gambar sendiri
  bukan copy, tetapi v3 mengganti semua frame demi bukti
  keadaan baru).

### 12.4 Muat jendela waktu (putusan Sesi B)

Build muat dengan syarat checkpoint §11.2 dipatuhi: pekerjaan
terberat adalah langkah 6 (tiga modul render ±700 baris) dalam
±50 menit — feasible karena geometri, offset, layout, dan
staging sudah dikunci angka di rencana ini, sehingga sesi build
mengeksekusi tanpa merancang ulang. Risiko terbesar bukan
menulis kode, melainkan putaran perbaikan shrink/glyph;
dibatasi maks 2 putaran render + urutan potong §11.1. Batas
abort 00:00 WIB melindungi pick v2: v3 yang terlambat tidak
boleh mengorbankan entry v2 yang sudah tergrade dan menang
duel proxy W5.
