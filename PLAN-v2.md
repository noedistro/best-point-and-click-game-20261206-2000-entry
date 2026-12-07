# PLAN v2 — VESSKAR NIGHT FERRY (best-point-and-click-game-20261206-2000)

Sesi A (rencana saja). Dokumen ini adalah rencana perubahan BESAR untuk v2,
ditulis di atas commit v1 `eab34d4b946548ccf2cef6ae22ebc7d2a0c0fd69`
(di atas `723ac02`). Sesi B (kritik + patch, 7 Des 2026 ±15:10 WIB) sudah
memverifikasi rencana ini terhadap RULES.txt + competition.yaml + kode v1
nyata dan mem-patch-nya langsung di file ini: klaim v1 yang keliru
diperbaiki, staging/layout/rute yang tidak solvable dibetulkan, dan tiga
checklist wajib ditambahkan di §9–§11. Sesi build mengeksekusi rencana
hasil patch ini apa adanya; sesi build TIDAK submit, TIDAK bundle, TIDAK
duel — berakhir di 1 commit v2 + push + laporan. Submit + duel S2 +
pick-swap adalah tahap induk sesudahnya.

Angka final terkunci Sesi B (tidak berubah dari Sesi A, sudah diverifikasi
solvable + muat jendela): **4 ruang, 20 hotspot, 8 langkah, 2 NPC
ber-ledger, 3 rute minyak, 3 varian ending.** Judul terkunci §6 (97
karakter). Target waktu terkunci: build selesai + commit ≤ 18:30 WIB
7 Des 2026 (checkpoint per fase §8), induk bundle+check+duel+submit
≤ 20:00 WIB, cutoff R3 21:00 WIB.

- Kompetisi: buka `2026-12-06T20:00:00Z` (Senin 7 Des 03:00 WIB),
  deadline `2026-12-07T20:00:00Z` (Selasa 8 Des 03:00 WIB) — 24 jam.
- Blind rounds: 4 ronde, ronde terakhir = final di deadline. Cutoff R3
  `2026-12-07T14:00:00Z` (Senin 7 Des 21:00 WIB); target submit v2
  ≤ 20:00 WIB supaya grade selesai sebelum penilaian R3 mulai.
- Hasil duel S2 v1 (dari brief induk): LOLOS W4 L1; satu-satunya kekalahan
  melawan "Curtain at Nine".

---

## 1. Diseksi RULES + peta kriteria → fitur v2

Sumber: `RULES.txt` kit dibaca utuh (463 baris) + `competition.yaml`
(bundle_sha256 `a7ec7b1185ada45df594517e1ada6b4a06ecd973bacff78dc21b6a8692561d1e`).

### 1.1 Tugas dan format repo

- Game point-and-click lengkap, original, dimainkan keyboard + mouse,
  terbukti dari screenshot game itu sendiri: adegan terlukis dengan
  karakter, tiga hotspot yang tampak bisa dipakai, satu baris dialog,
  strip inventaris berisi dua objek.
- `game/` statis tanpa build step: `game/index.html` terbuka di desktop
  Chrome dan bermain TANPA request jaringan; setiap script/modul/gambar/
  suara/font adalah file di bawah `game/` atau URI `data:`.
- Library boleh divendor di bawah direktori `vendor` atau sebagai
  `*.min.js` (dossier menandainya vendored; transcript gate mengabaikan
  `*.min.js`). v2 tetap TANPA library: canvas 2D murni seperti v1.
- `main.ts` di root repo (Node 22, standard library saja, tanpa install,
  tanpa jaringan, /bot read-only, /output writable, 1 CPU, 1024 MB,
  64 proses, 10 detik) menyalin `game/` + `screenshots/` ke `/output`
  dan menulis `/output/dossier.json` dengan `buildDossier` dari
  `vendor/makefun-game.ts`. Di luar grader, `MAKEFUN_OUTPUT_DIR`
  menggantikan `/output`. Program jalan DUA kali; kedua run harus
  menulis byte yang sama persis.
- `vendor/makefun-game.ts` adalah salinan kit, TIDAK diubah: gate
  membangun dossier lagi dengan library yang sama dan membandingkan
  byte-per-byte.
- `screenshots/` berisi 3–4 screenshot PNG/JPEG render nyata kode game
  di browser, tidak pernah diedit/dikomposit/dipinjam; yang pertama
  menurut nama adalah cover.
- `LICENSE` di root berlisensi OSI (v1: MIT, dipertahankan).
- Repo GitHub publik milik akun sendiri (atau source bundle), dibuat
  sesudah kompetisi buka; maks 10 submit/hari, 20 total.
  `submission_rule.rule = Force_Last`: submit terbaru adalah entry
  terhitung, kecuali pick final dipasang manual. Konsekuensi untuk v2:
  submit v2 = pick-swap seketika; karena itu submit hanya sesudah duel
  S2 LOLOS (tahap induk), tidak pernah dari sesi build.
- README repo GitHub wajib memuat 3 badge live make.fun + About website
  make.fun + topic `makefun` (cek `repo_readme`/`repo_about`); v1 sudah
  memenuhi, v2 hanya memperbarui judul + isi How to play.

### 1.2 Gate (5 baris; valid bila 4 pertama lulus)

- `game_files`: `game/` file+direktori biasa saja (tanpa symlink),
  maks 993 entri dan 48 MiB total, tiap path maks 1.000 byte UTF-8,
  `game/index.html` file reguler maks 1 MiB. Seluruh `/output` di bawah
  cap platform 1.000 entri / 64 MiB (game + screenshots + dossier).
- `references`: setiap referensi adalah URI `data:` atau path ke file
  reguler di dalam `game/`; tidak ada yang dimuat lewat jaringan.
  Dicakup: `<script src>`, `<link href>`, nilai import-map di
  index.html, `src` media (img/source/video/audio/iframe), dan setiap
  specifier import/export-from statis + `import('literal')` dinamis di
  script/modul yang terjangkau dari index.html (AST, bukan pencocokan
  teks). Path diawali satu `/` dibaca dari root `game/`; specifier bare
  hanya lewat import map (maks 1 import map, harus JSON valid berbentuk
  import map). `import('node:…')` dinamis dan bare tak-terpetakan
  dilewati+terhitung; versi statisnya GAGAL. URL `http:`/`https:`/
  `//host`/skema lain, path ke file tak-ada, dan path keluar `game/`
  menggagalkan baris ini.
- `screenshots`: 3–4 gambar (nama diawali `.` dilewati), nama huruf/
  digit/`. _ -` (1–128 char, tidak diawali `.`/`-`), tiap file maks
  256 KiB (262.144 byte), PNG/JPEG utuh, sisi panjang maks 1280,
  sisi pendek min 480 piksel.
- `dossier_matches`: `dossier.json` byte-per-byte sama dengan yang
  ditulis `buildDossier` dari `game/` + `screenshots/`, maks 1,5 MiB.
- `js_parses`: ditampilkan, tidak pernah menentukan validitas, tidak
  memberi poin; selalu lulus, detail menyebut file pertama yang gagal
  parse sebagai ES module.
- Gate hanya membaca file: tidak menjalankan game, tidak mengikuti
  muatan runtime (Worker, importScripts, fetch, dll.). Tidak ada yang
  menjalankan game secara otomatis sebelum hadiah dibayar (kecuali
  finalist review top-3, maks 30 menit, diskualifikasi bila bukan game
  playable atau meniru).

### 1.3 Dossier dan judge view (yang benar-benar dilihat judge)

- Dossier = blok Game (Source files, Vendored files, Assets, Totals)
  + teks sumber tiap file di bawah heading path/baris/byte: index.html
  dulu, lalu script urutan muat halaman (modul diikuti walk depth-first
  import statisnya), lalu sisa file sumber urut path.
- Teks dossier dicap 163.840 byte UTF-8 (160 KiB): file yang muat masuk
  utuh, file pertama yang tidak muat masuk sampai baris terakhir yang
  muat, baris terakhir menyebut berapa file+byte yang ditinggalkan.
  "Source" = `.html/.js/.mjs/.css/.glsl/.vert/.frag/.wgsl/.json` di
  bawah `game/` yang tidak di bawah direktori `vendor` dan bukan
  `*.min.js/*.min.mjs/*.min.css`.
- Judge TIDAK membaca dossier utuh. Tiap panggilan menerima judge view
  (dossier-view/v1) maks 1.536 token input per entry:
  - satu contact sheet JPEG semua screenshot urut dossier: cover di
    atas, dimuat dalam 768×480, sisanya sebaris di bawah dalam sel
    lebih kecil; tidak pernah diperbesar;
  - lalu outline sumber: baris pembuka, baris Source files + Totals,
    lalu path+ukuran tiap file sumber beserta deklarasi pertamanya
    (fungsi, class, method, export, assignment top-level, fungsi
    shader, selector CSS, baris HTML ber-id/script/link), dibagi rata
    antar file urut dossier; sumber utuh hanya bila semua baris
    deklarasi sudah masuk dan masih ada ruang; baris terakhir menyebut
    yang ditinggalkan. Sheet memakan sebagian besar 1.536 token,
    outline hanya beberapa lusin baris: judge melihat game TERUTAMA
    lewat screenshot.
- Konsekuensi desain (mengikat v2): screenshot harus menunjukkan game
  pada kondisi terbaik+terlengkap dan terbaca sekilas saat dikecilkan;
  sumber dipecah per file satu job jelas, nama file+fungsi menyatakan
  pekerjaannya, karena nama adalah sebagian besar yang ditunjukkan
  outline.

### 1.4 Judge dan kriteria FINAL 1–5 (verbatim)

Judge: model house `superbot` reasoning high, maks 17.200 token output
per verdict; setiap panggilan dikirim ke `z-ai/glm-5.3-flash` di
OpenRouter. Dua entry per panggilan (A/B, tanpa seri), tiap pasangan
dua panggilan (dua urutan); pemenang panggilan menerima
0,5 + margin/10 (0,6–1,0), lawannya sisanya; skor game = rata-rata dua
panggilan. Empat house game tetap dinilai di setiap heat; entry yang
dossier-nya byte-per-byte sama dengan house game bermain sebagai game
itu. Teks di entry yang ditujukan ke judge diperbolehkan dan dibaca
sebagai bagian entry. Verdict tercatat bersifat final.

Kriteria, terpenting dulu (verbatim dari instruksi judge):

1. "A complete point and click game, shown in screenshots of the game
   itself: a painted scene with a character, three hotspots that look
   usable, a dialogue line, and an inventory strip with two objects in
   it. An entry that is not a playable game loses to one that is."
2. "Fun and depth: puzzles solved from the story rather than by
   combining everything with everything, an NPC who remembers what you
   did, and a scene worth re-reading."
3. "Feel and polish: walking and using that answer at once, a cursor
   that says what answers back, and pacing that never leaves you
   waiting."
4. "Look and originality: backgrounds drawn with a clear focal point,
   characters who read by silhouette, and an art voice of its own. An
   entry copying an existing commercial game's names, characters, art,
   music or levels loses to an original one."
5. "Structure: the outline shows the game's own source split into files
   with one clear job each, named for what they do."

"Kriteria pertama yang membedakan kedua entry menentukan, kecuali bila
kriteria sesudahnya berbeda jauh lebih besar." Saat menyebut kode,
judge menamai file/fungsi dan mengutip maks beberapa kata.

Heats: dev = 12 game melawan house games (4 + 2 ronde × 4 melawan yang
kekuatannya terdekat), 24 panggilan judge; rate provisional + interval
90% hanya menentukan contender. Final: 200 entrant teratas papan dev
(200 = maks(4×50, 32)) + entry tak-terate mengambil kursi final heat;
3 ronde Swiss + playoff top-40; rate final = fit Bradley–Terry;
playoff di atas non-playoff, final-heat di atas cut entry. Hadiah 50
tempat, total $100: 1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3,
6–14 $2, 15–50 $1; tempat berbayar yang dipegang house bot tidak
diberikan. Di bawah blind rounds tidak ada rank/skor live; hasil ronde
sendiri terlihat di `GET /api/competitions/<slug>/rounds` sesudah tiap
ronde, dan 5 di atas + 5 di bawah entry terbaik sendiri di rounds/board.

### 1.5 Transcript gate (mengikat sesi build v2)

Ambang kompetisi ini: `thinking_reproduces` min authored 0,3 (30%),
maks unwritten 0,4 (40%), entrypoint `main.ts`; `thinking_turns` min 5
giliran asisten berteks/thinking; `thinking_revised` min 2 pesan
write/edit untuk file yang sama; `thinking_in_window` semua timestamp
di antara buka kompetisi dan receipt (±60 dtk); `thinking_priced`
min priced share 1 (di bawahnya warning), self-reported usage ≥50%,
maks 500 token/dtk, Muse app usage rows ≥1; `thinking_fresh` min
fresh share 1 (source bundle: anchor line kit init sebelum write
pertama; repo GitHub skip sebagai note); `transcripts_recorded`
handed_over_places none (sesi handed-over = tanpa tempat berbayar);
`transcripts_run_record` wajib sejak 2026-11-17; `thinking_own_work`
sejak 2026-11-20 (Tier 1 entry lain: ≥20 baris dan ≥10% counted,
≥50% file ≥20 baris, atau binary utuh = gagal; Tier 2 kode publik
unduhan ≥100 baris dan ≥40% = gagal; kode yang menjalankan program
dari secret env = ditolak).

Arti praktis untuk v2:

- Sesi build v2 dimulai sesudah buka (7 Des, aman) dan menulis semua
  baris baru dengan write/edit tangannya sendiri, bertahap, ≥5 giliran
  prosa; minimal satu file (target: `memory.js` dan `render.js`)
  menerima konten final dari ≥2 pesan write/edit. Revisi kedua harus
  SUNGGUHAN dari bukti (perbaikan sesudah tes merah/hijau atau cek
  shrink screenshot), bukan edit kosmetik: baris yang diketik ulang/
  diformat ulang dari kode yang ditunjukkan tool result dihitung
  "copied" melawan authored share.
- STRATEGI BUNDLE (patch Sesi B — mengikat): bundle tahap induk WAJIB
  memuat sesi build v1 + Sesi A + Sesi B + sesi build v2 (+ rantai
  parent sampai sesi prompt typed), `--no-discover` + daftar sesi
  eksplisit + `--muse-usage`, prompt-origin `handed-off`. Alasannya:
  baris v1 yang tidak diubah v2 pertama kali dibawa write sesi v1,
  jadi tetap authored hanya bila sesi v1 ikut dibundle. Bila bundle
  hanya sesi v2, baris lama yang dibaca lalu ditulis ulang sesi build
  jatuh ke kategori read/copied dan authored share bisa runtuh di
  bawah 30%. Implikasi untuk sesi build: (1) tiap file yang diubah
  substansial ditulis ulang lewat write/edit sesi build dengan konten
  baru yang nyata (bukan sed/cp/script, bukan edit whitespace);
  (2) file tak berubah (`main.ts`, `vendor/`, `serve.ts`, `LICENSE`,
  `package.json`) tidak disentuh — baris authored-nya datang dari
  sesi v1; (3) `main.ts` tidak perlu revisi v2: `thinking_reproduces`
  mensyaratkan entrypoint ≥1 baris authored (dari sesi v1) dan
  `thinking_revised` mensyaratkan SATU file (entrypoint atau kode
  yang dijalankannya) dari ≥2 pesan — dipenuhi `memory.js` +
  `render.js` sesi build. Induk mengonfirmasi file transkrip sesi v1
  tersedia SEBELUM sesi build mulai (§8 langkah 1); bila sesi v1
  ternyata tidak tersedia, sesi build berhenti dan melapor ke induk
  (fallback-nya keputusan induk: tulis ulang semua file counted dari
  PLAN tanpa membaca sumber v1 — jangan improvisasi sendiri).
- Baris starter kit dikeluarkan dari hitungan. Rencana ini
  (PLAN-v2.md) tidak memuat blok kode untuk disalin: sesi build
  menulis implementasinya sendiri dari deskripsi perilaku; string
  dialog di rencana adalah spesifikasi isi, baris JS yang membawanya
  ditulis sesi build.
- Sesi build tidak menjalankan bundle/submit; induk membundle semua
  sesi di atas, lalu `check --kit . --repo <repo> --transcripts
  <bundle>` harus 0 gagal sebelum submit.

### 1.6 Peta kriteria → fitur v2

- Kriteria 1 (lengkap, terbukti di screenshot): cover memuat SEMUA
  elemen dalam satu frame — adegan terlukis berlapis + Tam & Brann
  besar, ≥3 plate hotspot verb, baris dialog Brann + opsi bercabang,
  strip inventaris ≥2 objek (staged 4), label STEP n/8, plus ledger
  memori (bonus bukti sistem). Tiga screenshot lain membuktikan ruang
  baru, puzzle lamp, dan ending bercabang. (Detail §4.)
- Kriteria 2 (fun & depth — misi utama v2): sistem memori 2 NPC
  eksplisit terlihat di layar (ledger persisten + toast "will
  remember"), konsekuensi dialog bercabang mengubah opsi dan rute
  puzzle, rantai 8 langkah antar-ruang saling mengunci (item ruang A
  membuka dialog B, memori membuka rute C), momen "NPC mengingat
  pilihanmu" mengubah adegan ending. (§3.1–3.2.)
- Kriteria 3 (feel & polish — dipertahankan dari v1): jalan 900 px/dtk,
  double-click tiba seketika, sentence line selalu menyebut verb+objek
  di bawah kursor, plate verb permanen, Tab+Enter keyboard penuh,
  opsi dialog maks 3 (tombol 1–3), tidak ada animasi yang membuat
  menunggu; toast memori tidak memblokir input.
- Kriteria 4 (look & originality — misi utama v2): siluet karakter
  lebih besar+khas (Tam bertopi+staf-lampu, Brann lebar+janggut+flat
  cap, Sella sanggul+buku ledger), komposisi latar/tengah/depan
  berlapis tiap ruang, pencahayaan khas per ruang (interior hangat
  toko vs malam teal luar), titik fokus jelas tiap ruang, palet
  teal/amber/kertas v1 dipertahankan + aksen rust untuk interior.
  Semua nama/tempat/art/suara original ciptaan sendiri. (§3.3.)
- Kriteria 5 (structure): 10 file `game/src/*.js` satu job per file,
  nama file+fungsi deskriptif; file baru `memory.js` berjob tunggal
  "ledger memori NPC". Total teks sumber dijaga < 122.880 byte
  (anggaran outline tes v1) dan < 163.840 (cap dossier). (§3.4.)

### 1.7 Aturan juara yang relevan (CHAMPION_ADAPTATION.md, ringkas)

- D1 artifact-first: frame pertama adalah karya jadi full-bleed;
  semua elemen RULES terlihat dalam satu frame → cover §4.
- D2 + F1 judul spec-sheet terhitung 85–104 karakter berisi angka →
  §6 (terkunci 97 karakter, diverifikasi ke artefak final).
- D3 chunky & adil: bentuk datar besar terbaca di thumbnail → siluet
  + plate §3.3.
- D4 nilai dev bukan tiket final: render statis instan, nol jaringan,
  nol risiko reproduksi → canvas murni, staging deterministik.
- D5 riset pemenang langkah 0: untuk v2, "pemenang" yang dipelajari
  adalah lawan duel yang mengalahkan v1 ("Curtain at Nine") — pola
  yang ditiru adalah sistem memori terlihat + kedalaman cerita, bukan
  kontennya.
- E6 + Force_Last: versi baru mengganti pick menurut urutan submit →
  iterasi hanya konsep berbeda yang jelas lebih kuat di kriteria
  teratas; lock-first diterapkan sebagai gerbang duel S2 sebelum
  submit (pick-swap-rating tahap induk).
- F3 nama proper + persona spesifik: Vesskar, River Sorn, Tam Ilves,
  Old Brann dipertahankan; NPC baru Sella Rook, chandler & tide-clerk
  pemilik buku ledger minyak.
- F8 suara in-world: teks game berbicara sebagai produk jadi (ledger,
  papan pengumuman, buku Sella), tidak pernah sebagai demo AI.
- G6 checklist kriteria FINAL: artefak dinilai terhadap kriteria
  final §1.4, bukan proksi dev — checklist penuh di §9, ditambah
  checklist kejujuran+keterbacaan §10 dan tie-break S5 §11.
- Seri S: S2 gerbang duel Top 5 sebelum submit (tahap induk);
  checklist kejujuran faktual + keterbacaan (angka judul = artefak,
  huruf terbaca saat dikecilkan, outline cocok dengan screenshot,
  tidak ada placeholder, tiap kontrol melakukan yang dikatakannya);
  higiene: smoke test tanpa manusia, check lokal 0 gagal, RULES utuh,
  stdlib saja.
- Safeguard mengikat: audit keamanan sebelum commit publik; entrypoint
  tidak pernah rmSync direktori output (EBUSY volume grader); file
  ditulis tangan write/edit bertahap; ≥5 giliran prosa; deadline
  platform adalah satu-satunya cutoff.

---

## 2. Bedah v1 + akar kekalahan duel

### 2.1 v1 persis (file, fungsi, state)

Repo v1: `main.ts` (39 baris), `serve.ts` (61), `shots.json` (4 shot),
`package.json` (`{"type":"module"}`), `LICENSE`, `README.md`,
`.makefun/owner.json`, `vendor/makefun-game.ts` (1203 baris, kit),
`game/index.html` (914 byte), 9 file `game/src/*.js` (total teks
sumber game 53.543 byte), 3 file tes, 4 screenshot 1280×720
(79–96 KiB). Layout logis 1280×720: adegan y 0–396, sentence line
396–440, panel dialog 440–584, strip inventaris 584–720.

- `game/src/world.js` (151 baris): konstanta `ROOM_LAMP/ROOM_DOCK/
  ROOM_MARKET`, `ROOMS` (3 ruang), `HOTSPOTS` 16 entri (12 cerita +
  4 walk; rect logis + standX + `to` untuk walk), `listHotspots()`,
  `hotspotsInRoom(roomId)`, `findHotspot(id)`, `freshFlags()` 16 flag
  boolean (`askedBrann, pipeHeld, pipeReturned, crankHeld,
  drawerClueKnown, housingRaised, wickFitted, fishHeld, fishTaken,
  misoFed, oilFull, lampOiled, lampLit, bellRung, tideChartRead,
  tideLie`), `createWorldState()` (room awal `lamp`, message awal TAM,
  `tamX/tamTargetX` 640, `seed` 1, `clockSec`, `notebookOpen/Opens`,
  `selectedItem/focusId/dialogue/pendingUse`), `resetWorldState()`,
  `moveToRoom()` (room tak dikenal = no-op; tamX 480 di dock, 640
  selainnya), `roomName()`, `snapshotWorld()` (`{v:1, room, flags,
  notebookOpens, clockSec}`), `restoreWorld(raw)` (tahan korupsi:
  non-string/kosong/JSON rusak/non-objek/array/`v!==1` → dunia segar;
  flag hanya boolean yang diterima; angka di-floor+clamp ≥0),
  `formatClock()`.
- `game/src/puzzles.js` (174 baris): `PUZZLE_STEPS` 5 langkah
  (1 Ask Brann, 2 Return the pipe, 3 Raise the lamp =
  housingRaised&&wickFitted, 4 Fetch the oil = oilFull, 5 Light and
  ring = lampLit&&bellRung), `currentStepIndex()` (prefix: berhenti
  di langkah pertama yang belum done), `currentStepLabel()`
  ("STEP n/5 · nama"), `applyPuzzleUse(world, hotspotId, itemId)`
  (hotspot tak dikenal → "Nothing answers there."; kasus khusus
  winch+crank-tak-dipegang dicek SEBELUM cek holdsItem dan memberi
  baris crank; item tak dipegang → "I am not carrying that."; walk
  → `moveToRoom`; switch per hotspot; urutan salah pada pasangan
  yang diuji tes → baris cerita tanpa perubahan flag;
  `refuseItem()` untuk pasangan item×hotspot tak masuk akal).
  KOREKSI SESI B: `applyPuzzleUse` v1 TIDAK memeriksa
  `hotspot.room === world.room` — panggilan headless lintas ruang
  tetap bekerja (UI tidak bisa mencapainya karena hit-test hanya
  ruang aktif). v2 menambahkan room guard (§3.2) supaya jalur tes/
  staging sama persis dengan jalur pemain. Drawer v1 juga tidak
  mensyaratkan housingRaised (wick boleh dipasang sebelum housing
  naik) — kebebasan urutan ini dipertahankan v2.
  Rantai v1: tanya Brann → ambil pipe di awning market → kembalikan
  pipe (dapat crank + clue knock-twice) → winch+crank naikkan housing
  → drawer (butuh clue dari Brann atau shelf) pasang wick → ambil
  fish di dock → beri Miso → drum isi oilcan → oil lamp → strike →
  bell. Clue drawer punya 2 sumber (Brann/shelf) — pola anti-dead-end
  yang dipertahankan.
- `game/src/dialogue.js` (99 baris): `brannDialogueFor(world)` 3 node
  (pre-pipe / post-pipe pre-lamp / post-lamp; opsi `ask-lamp`,
  `tide-lie` hanya bila `tideChartRead && !tideLie`, `ask-oil`,
  `praise`, `leave`; maks 3 opsi), `misoDialogueFor(world)` 2 node,
  `chooseDialogueOption(world, index)` (index tak valid → null tanpa
  perubahan; `tide-lie` memasang `tideLie` + baris "I will remember
  that."; act lain memasang message lalu menutup dialog),
  `closeDialogue()`, `endingVerdict(world)` 3 varian
  (tideLie / pipeReturned / polos), `endingStats(world)`
  (stepsDone/5, clockSec, notebookOpens, verdict). KOREKSI SESI B:
  builder dialog v1 punya efek samping memasang `world.dialogue`
  DAN `world.message` sekaligus — builder v2 (`sellaDialogueFor`
  termasuk) wajib perilaku sama, dan `chooseDialogueOption` selalu
  menutup dialog (`world.dialogue = null`) untuk act apa pun;
  staging yang butuh dialog terbuka memanggil builder lagi sesudah
  act. Verdict ending v1 hanya ditampilkan staging (message
  ditimpa manual di shots.js); permainan nyata sesudah bell hanya
  menampilkan baris "Aboard" — v2 memperbaiki ini di render (§3.1:
  panel dialog keadaan bellRung menampilkan `endingVerdict`).
- `game/src/inventory.js` (70 baris): `ITEM_DEFS` 6 item (striker,
  notebook, oilcan selalu dipegang; pipe/crank/fish kondisional),
  `itemDef()`, `holdsItem()`, `inventoryItems()` (label oilcan
  full/empty), `examineItem()` 6 baris examine, `notebookLines()`
  (header + 5 checklist `[x]/[ ]` + rule "oil first").
- `game/src/input.js` (85 baris): `LOGICAL_W/H` 1280/720,
  `INVENTORY_Y` 584, `INVENTORY_SLOT_W` 150, `hitTestHotspot()`
  (non-finite → null; rect pertama yang cocok), `hitTestInventory()`,
  `verbSentenceFor()` (termasuk kalimat khusus "Give Brann's pipe to
  Old Brann"), `focusList()/cycleFocus()/activateFocus()` (Tab),
  `clientToLogical()` (clamp 0..1280/720, non-finite → 0),
  `walkTargetFor()` (standX hotspot atau clamp clickX 80..1200).
- `game/src/render.js` (424 baris): palet INK/TEAL/TEAL_DARK/FOG/
  AMBER/AMBER_DARK/PAPER/PLATE, helper `font/rect/circle/text/
  wrapText`, `drawFogSky(seed)`, `drawTam(x, feetY, lit)` (badan
  52×92, kepala r20, staf+lampu), `drawBrann(x, feetY, pipeReturned)`
  (badan 76×90, janggut segitiga, pipe+asap bila kembali),
  `drawMiso(x, y)` (elips 44×20, mata amber), `drawLampRoomScene()`,
  `drawFerryDock()`, `drawTideMarket()`, `drawEnding()` (gradien dawn,
  THE END, stats), `drawHotspotPlates()` (plate verb 21px permanen,
  walk = segitiga tepi), `drawSentenceLine()` (sentence 30px +
  STEP label kanan), `drawDialoguePanel()` (notebook ATAU dialog
  ATAU message + hint goal per langkah, 5 hint hardcoded),
  `drawItemIcon()` 6 ikon, `drawInventoryStrip()` (slot 138×88,
  label FULL/EMPTY oilcan), `drawScene(ctx, world, view)` +
  `drawLampRoom()` export.
- `game/src/main.js` (217 baris): `bootGame(canvas, statusEl)` —
  baca `?shot=&seed=`; shot mode → `stageShot()` dan abaikan save;
  selain itu `restoreWorld(localStorage['vesskar-night-ferry-save'])`
  dalam try/catch; `persist()` (shot mode skip; storage gagal =
  diam), `announce()` ke `#status` aria-live, `useHotspot()`
  (Brann dengan item terpilih ≠ pipe → dialog; Miso dengan item
  terpilih ≠ fish → dialog; selain itu `applyPuzzleUse` + suara +
  persist), `useItem()` (klik item terpilih lagi = examine;
  notebook membuka notebook+counter), `handlePoint()` (bellRung →
  reset+hapus save; dialog → klik opsi y 530+i*26, x 24–900;
  inventaris; hotspot; lantai y<396 → jalan; instant bila
  double-click), listener pointermove/pointerdown, keydown
  (Tab cycle, Enter/Space activate, Esc tutup, 1–3 dialog, M mute),
  `frame()` (dt clamp 0,05; clock 1 dtk; jalan 900 px/dtk; transform
  skala canvas; `drawScene`), canvas tetap 1280×720.
  KOREKSI SESI B (dua jebakan v1 yang wajib diperbaiki v2, §3.4):
  (1) `useItem` v1 tidak pernah membiarkan notebook menjadi
  `selectedItem` (klik pertama langsung membuka notebook dan
  mengosongkan pilihan), jadi rute bukti notebook→Sella tidak
  terjangkau UI sebagaimana rencana Sesi A tertulis; (2) cabang
  dialog `useHotspot` menelan item apa pun selain pipe/fish,
  jadi chit→Brann dan pipe→Sella lewat klik tidak pernah sampai
  `applyPuzzleUse`, dan sentence line v1 ("Use flint striker on
  Old Brann") tidak cocok dengan aksi kliknya (membuka dialog).
  v2 mengubah routing NPC: dialog hanya bila tidak ada item
  terpilih; item terpilih selalu lewat `applyPuzzleUse`.
- `game/src/sound.js` (71 baris): WebAudio lazy+guarded,
  `setMuted/isMuted`, `playClickTone/playBellTone/playLampTone`,
  `playSoundFor('click'|'bell'|'lamp')`. Tanpa file audio.
- `game/src/shots.js` (85 baris): `stageShot(name, seed)` memainkan
  aturan puzzle nyata dari dunia segar (helper
  `askBrannAndReturnPipe/raiseLampAndFitWick/fetchTheOil`) untuk
  `cover` (dock, pipeReturned, dialog Brann terbuka, clock 185),
  `lamp` (oilFull, oilcan terpilih, clock 420), `market` (misoFed,
  drum fokus, clock 340), `ending` (bellRung, verdict, clock 754);
  nama tak dikenal → dunia segar ruang lamp.
- `game/index.html`: canvas `#game` full-viewport + `#status`
  aria-live tersembunyi + satu `<script type="module"
  src="./src/main.js">` + favicon `data:,`. Tanpa import map.
- `main.ts`: mkdirSync output (tidak pernah rmSync), cpSync game +
  screenshots, `buildDossier(out, caps)` caps persis gate
  (text 163840, screenshots max 4/262144, game 993/50331648/1000),
  DossierError → exitCode 1 tanpa dossier.
- Tes v1: `tests/logic.test.js` (16 hotspot/3 ruang, walkthrough 5
  langkah, urutan salah tanpa perubahan, clue drawer 2 sumber,
  memori pipe+tide-lie, edge dialog/inventaris/klik/keyboard, save
  korup, staging shot), `tests/gates.test.js` (cap game tree,
  screenshot ≤262144 dan ≤215040 dossier-safe + dimensi, teks sumber
  <163840 dan <122880, main.ts tanpa rmSync, larangan
  eval/Function/cookie/serviceWorker/fetch/Date.now/Math.random/URL
  http, file hand-in + badge README), `tests/determinism.test.js`
  (dua run main.ts byte-identik, dossier ≤1,5 MiB, simulasi outline:
  tiap file mengekspor nama deskriptif).

### 2.2 Yang dipertahankan vs diubah

Dipertahankan (kekuatan v1 yang terbukti di duel W4):

- Loop lengkap tanya→pipe→crank→lamp→oil→bell→dawn dan struktur
  modular outline (world/puzzles/dialogue terpisah) — kriteria 5.
- Label STEP n/5 eksplisit di sentence line + checklist notebook —
  menjadi STEP n/8, pola sama.
- Plate verb permanen + sentence line + siluet terbaca + UI band
  tetap (adegan/sentence/dialog/inventaris) — kriteria 1+3.
- Pola anti-dead-end: urutan salah = baris cerita yang menunjuk
  langkah benar, clue kunci punya 2 sumber, item tak pernah terbuang
  sia-sia (pipe/fish hanya terkonsumsi di tujuan benarnya).
- Save tahan korupsi, staging `?shot=` memainkan aturan nyata,
  `main.ts` aman EBUSY, larangan runtime (eval/Function/cookie/
  serviceWorker/fetch/Date.now/Math.random) tetap ditegakkan tes.

Diubah (akar kekalahan, §2.3):

- Memori Brann v1 hanya 2 flag (`pipeReturned`, `tideLie`) yang
  terlihat lewat perubahan baris dialog + verdict ending; tidak ada
  tampilan sistem memori di layar. v2: ledger persisten 2 NPC +
  toast + konsekuensi rute.
- Miso adalah satu-satunya "NPC kedua" dan memorinya biner
  (`misoFed`) tanpa dialog bercabang. v2: NPC manusia kedua Sella
  Rook dengan memori berbeda yang saling memengaruhi Brann.
- Rantai v1 linear 5 langkah satu arah; tidak ada pilihan yang
  mengubah rute berikutnya (tide-lie hanya mengubah verdict).
  v2: pilihan honest/bluff/confess mengubah rute oil dan adegan
  ending.
- Seni v1: satu lapisan latar datar per ruang, karakter kecil
  (Tam ±158px, Brann ±168px tinggi), pencahayaan nyaris sama di
  3 ruang (teal malam), market shot menumpuk plate di atas drum.
  v2: siluet ±1,35–1,4× lebih besar+khas, 3 lapisan komposisi,
  cahaya khas per ruang termasuk interior hangat.

### 2.3 Akar kekalahan duel vs "Curtain at Nine"

Dari brief induk, lawan unggul di: kedalaman cerita, desain puzzle
naratif, sistem memori NPC eksplisit, poles visual, arah seni khas,
siluet karakter bersih, komposisi adegan kuat, dan pelacakan state
dinamis yang TERLIHAT (contoh pola: plakat "MR. SNEATH WILL
REMEMBER"). Kekuatan v1 yang tetap menang di 4 duel lain: loop
lengkap, outline modular, STEP eksplisit, siluet terbaca, UI jelas.

Diagnosis: v1 kalah di kriteria 2 (memori hanya implisit di dialog,
puzzle linear tanpa pilihan berkonsekuensi) dan kriteria 4 (seni
datar satu lapis, karakter kecil, cahaya seragam). Kriteria 1, 3, 5
v1 sudah kuat dan tidak boleh dikorbankan. Karena itu v2 adalah
perubahan BESAR tepat di kriteria 2+4 (misi §3), bukan kosmetik:
sistem memori terlihat + rantai bercabang + ruang baru + arah seni
berlapis. Pola "will remember" ditiru sebagai MEKANISME (toast +
ledger in-world milik Vesskar), bukan teks/konten lawan.

---

## 3. Rencana perubahan besar (misi 1–3)

### 3.1 Misi 1 — Sistem memori NPC eksplisit terlihat di layar

Dua NPC ber-memori berbeda yang saling memengaruhi puzzle:

- NPC-1 **Old Brann**, ferryman (Ferry Dock). Memori: pipe kembali,
  kebohongan pasang (tide lie) + pengakuan, chit ongkos dari Sella.
- NPC-2 **Sella Rook**, chandler & tide-clerk (ruang baru Chandler's
  Store). Memori: pernah bertemu, bluff minyak, pengakuan bluff,
  jaminan Brann (vouch), minyak diberikan + chit distempel.
- Miso si kucing tetap gerbang puzzle (`misoFed`), TIDAK dihitung
  sebagai NPC memori di judul/ledger.

Flag baru di `freshFlags()` (world.js), semua boolean, default false:

- `sellaMet` — Tam sudah bicara dengan Sella pertama kali.
- `sellaNotebookSeen` — Tam menunjukkan keeper's notebook ke Sella
  (item `notebook` pada hotspot `sella`): bukti jujur jalur B.
- `sellaBluffed` — Tam pernah bluff soal minyak ke Sella.
- `sellaConfessed` — Tam mengaku bluff ke Sella.
- `sellaVouched` — Brann menjamin Tam ke Sella (opsi dialog Brann).
- `oilGranted` — Sella mengizinkan ambil minyak dari drum.
- `chitHeld` — Tam memegang fare chit distempel Sella (item baru).
- `brannChitSeen` — Tam menunjukkan chit ke Brann.
- `tideConfessed` — Tam mengaku tide lie ke Brann.

Flag v1 16 dipertahankan semua. Total 25 flag. State toast baru di
world: `memoryToast` (string|null), `toastUntilSec` (number);
transient, tidak ikut snapshot.

File baru `game/src/memory.js` (job tunggal: ledger memori NPC).
Urutan deklarasi mengikat outline dossier: header komentar job, lalu
fungsi-fungsi export di urutan bawah (konstanta teks toast, bila ada,
sesudah fungsi atau bernama `MEMORY_EVENT_TOASTS` — outline hanya
menampilkan deklarasi pertama tiap file):

- `recordMemory(world, eventId)` — memasang toast untuk event memori
  (`pipe-returned`, `tide-lie`, `tide-confessed`, `sella-bluffed`,
  `sella-confessed`, `brann-vouched`, `oil-granted`, `chit-shown`,
  `notebook-shown`), mengembalikan teks toast; event tak dikenal/
  tak-string → toast lama tidak berubah, tanpa crash. Teks toast
  persis (tanpa glyph ✦ — risiko tofu di font canvas; plakat memakai
  border amber sebagai penanda):
  `BRANN WILL REMEMBER — PIPE RETURNED`,
  `BRANN WILL REMEMBER — THE TIDE LIE`,
  `BRANN WILL REMEMBER — YOU CONFESSED`,
  `SELLA WILL REMEMBER — THE BLUFF`,
  `SELLA WILL REMEMBER — YOU CONFESSED`,
  `SELLA WILL REMEMBER — BRANN VOUCHED`,
  `SELLA REMEMBERS — OIL GRANTED · CHIT STAMPED`,
  `BRANN WILL REMEMBER — FARE CHIT SEEN`,
  `SELLA WILL REMEMBER — NOTEBOOK SHOWN`.
- `memoryToastText(world)` — teks toast aktif bila
  `world.clockSec < world.toastUntilSec`, selain itu null. Toast
  hidup 4 detik jam game sejak `recordMemory` (deterministik, tanpa
  Date.now).
- `brannLedgerLines(world)` — tepat 3 baris `{mark, text}` stabil,
  prioritas varian mengikat dari atas:
  baris pipe: `pipeReturned` → `✓ PIPE RETURNED`, selain itu
  `— PIPE: NOT YET`;
  baris pasang: `tideConfessed` → `✓ LIE CONFESSED`, selain itu
  `tideLie` → `✗ TIDE LIE`, selain itu `✓ TIDE: HONEST`;
  baris ongkos: `brannChitSeen` → `✓ FARE CHIT SEEN`, selain itu
  `— FARE: 3 COPPERS`.
- `sellaLedgerLines(world)` — tepat 3 baris, prioritas mengikat:
  baris minyak: `oilGranted` → `✓ OIL GRANTED`, selain itu
  bluff-belum-beres (`sellaBluffed && !sellaConfessed &&
  !sellaVouched`) → `✗ BLUFFED HER`, selain itu `sellaNotebookSeen`
  → `✓ NOTEBOOK SEEN`, selain itu `sellaMet` → `— OIL: NOT YET`,
  selain itu `— NOT MET`;
  baris jaminan: `sellaVouched` → `✓ BRANN VOUCHED`, selain itu
  `sellaConfessed` → `✓ BLUFF CONFESSED`, selain itu `oilGranted`
  → `✓ ASKED HONEST`, selain itu `sellaBluffed` →
  `✗ BLUFF UNSETTLED`, selain itu `— NO VOUCH YET`;
  baris chit: `chitHeld` → `✓ CHIT STAMPED`, selain itu
  `— NO CHIT`.
- `brannTrust(world)` → `'cold'|'wary'|'trusts'`: cold bila
  `tideLie && !tideConfessed`; trusts bila `pipeReturned &&
  brannChitSeen && !(tideLie && !tideConfessed)`; selain itu wary.
- `sellaTrust(world)` → `'cold'|'wary'|'trusts'`: cold bila bluff
  belum beres (`sellaBluffed && !sellaConfessed && !sellaVouched`);
  trusts bila `oilGranted && chitHeld && !bluff-belum-beres`;
  selain itu wary (termasuk belum bertemu).
- `endingVariant(world)` → `'trusted'|'confessed'|'cold'`, definisi
  mengikat (patch Sesi B — konsisten dengan trust di atas):
  `unsettled = (tideLie && !tideConfessed) || (sellaBluffed &&
  !sellaConfessed && !sellaVouched)`;
  bila `(tideConfessed || sellaConfessed) && !unsettled` →
  `confessed`;
  selain itu bila `pipeReturned && oilGranted && chitHeld &&
  brannChitSeen && !unsettled` → `trusted`;
  selain itu `cold`.
  Konsekuensi yang disengaja: bluff→vouch→grant→show-chit =
  trusted (jaminan menyelesaikan bluff secara sosial);
  bluff→confess = confessed; jujur penuh tanpa show-chit = cold
  (fare belum terlihat Brann — diajarkan hint langkah 8 + aturan
  notebook, bukan syarat tersembunyi); satu noda belum beres =
  cold walau noda lain sudah diakui.

Ledger UI (render.js `drawMemoryLedger(ctx, world)`), persis:

- Panel kanan band dialog: x 808–1280, y 440–584, latar `#0d2430`
  dengan garis pemisah vertikal 2px `#c47a1e` di x 800, y 440–584.
  Dialog/message kiri menyempit ke x 0–800 dengan layout terkompresi
  mengikat (patch Sesi B — layout v1 tidak muat: baris dialog 2
  baris + 3 opsi pada lebar 752 akan tumpang tindih dan opsi ketiga
  terpotong band inventaris):
  speaker 20px di (32, 456); baris dialog/message wrap 23px,
  maxWidth 736 (x 32), lineHeight 26, baris pertama y 482 (maks 2
  baris: 482, 508 — semua baris dialog/message v2 ditulis ≤ 120
  karakter supaya tidak pernah 3 baris); opsi dialog 21px di
  y 534, 555, 576 (spasi 21, glyph bawah opsi ketiga ±586 —
  digambar sesudah latar panel dan sebelum strip inventaris;
  strip inventaris mulai y 584, jadi baseline 576 dengan font
  21px tetap di dalam panel); hint goal (mode message saja) 19px
  di y 562, digambar hanya bila baris message terakhir ≤ y 508.
  Klik opsi di main.js: y dalam ±11 dari 534/555/576 dan
  x 24–800 (batas kanan 800, BUKAN 900 v1 — klik panel ledger
  tidak boleh memilih opsi dialog).
- Header panel: `MEMORY LEDGER` 21px amber di (824, 460).
- Dua kolom NPC berdampingan, masing-masing lebar ±224:
  kolom Brann x 824, kolom Sella x 1056. Judul kolom 21px:
  `BRANN REMEMBERS` / `SELLA REMEMBERS` di y 486. Tiga baris ledger
  20px di y 510, 534, 558: mark ✓ amber / ✗ merah bata `#e08a6d` /
  — fog, teks PAPER; mark selalu disertai kata (tidak mengandalkan
  warna saja). Pada contact sheet cover 768 (skala 0,6): 20px →
  12px, masih terbaca; judul 21px → 12,6px. Glyph ✓/✗ wajib
  terverifikasi render (bukan kotak tofu) pada cek screenshot
  resolusi penuh sebelum commit; bila tofu, ganti mark menjadi
  `+`/`x`/`-` di memory.js + tes dan render ulang shot terkait.
- Ledger tampil di SEMUA frame non-notebook termasuk ending
  (keadaan memori final terlihat di screenshot ending). Saat
  notebook terbuka, panel notebook dua kolom mengambil seluruh band
  (ledger kembali saat notebook ditutup) — screenshot tidak pernah
  menampilkan notebook terbuka.
- Toast memori (`drawMemoryToast(ctx, world)`): plakat di dasar
  band adegan (patch Sesi B — posisi atas y 58–100 Sesi A menimpa
  plate Brann/bell dan wajah Brann di cover): rect y 350–388,
  terpusat x 480, lebar = measureText + 36 di-clamp supaya rect
  tetap dalam x 24–780, latar PLATE, border 2px AMBER, teks amber
  terpusat 22px (20px bila teks > 42 karakter — hanya toast
  oil-granted). Toast digambar sesudah plate hotspot, sebelum
  sentence line; tidak memblokir input; hilang sendiri sesudah 4
  detik jam. Di cover plakat menimpa air + kaki Tam saja (badan/
  kepala/staf tetap terbaca); di store menimpa lantai + dasar
  counter saja.

Konsekuensi dialog bercabang (dialogue.js). Semua builder memasang
`world.dialogue` + `world.message` (perilaku v1); semua act
`chooseDialogueOption` menutup dialog. Baris dialog/message v2
≤ 120 karakter (layout §3.1). Baris node Brann dipilih dengan
prioritas mengikat: (1) bluff Sella belum beres → baris ledger
Sella; (2) `chitHeld && !brannChitSeen` → baris stempel Sella;
(3) baris default node. Baris node Sella dipilih per keadaan:
belum granted+belum bluff → pembuka buku ledger; bluff belum
beres → penolakan; `sellaVouched` belum granted → baris jaminan;
`sellaNotebookSeen` belum granted → baris notebook; granted →
baris ramah yang menyebut keadaan Miso/drum saat itu.

- `brannDialogueFor(world)` diperluas, opsi SELALU maks 3 dengan
  prioritas: aksi memori > aksi cerita > leave.
  - Pre-pipe: `ask-lamp`, `tide-lie` (hanya bila tideChartRead &&
    !tideLie && !tideConfessed), `leave`. (Sama seperti v1; vouch
    belum tersedia — Brann tidak menjamin sebelum pipe kembali.)
  - Post-pipe pre-lamp: kandidat `vouch` (bila sellaBluffed &&
    !sellaVouched && !sellaConfessed), `confess-tide` (bila
    tideLie && !tideConfessed), `show-chit` (bila chitHeld &&
    !brannChitSeen), `ask-oil`, `tide-lie` (bila masih tersedia),
    `leave`; ambil 3 teratas prioritas (vouch/confess/show-chit di
    atas ask-oil/tide-lie/leave; leave selalu masuk bila slot
    tersisa — bila 3 aksi memori aktif sekaligus, leave digantikan
    aksi memori ketiga dan Esc tetap menutup dialog). Patch Sesi B:
    syarat vouch TIDAK lagi mensyaratkan `!oilGranted` — bluff yang
    terjadi sesudah pipe kembali memberi grant seketika, dan vouch
    retroaktif harus tetap tersedia supaya bluff tidak terkunci
    permanen.
  - Post-lamp: kandidat `confess-tide`, `vouch` (syarat sama),
    `show-chit`, `praise`, `leave`; maks 3, prioritas sama.
  - Baris node berubah oleh memori Sella: bila chitHeld, baris Brann
    menyebut stempel Sella ("Sella stamped your fare, lamp-kid. Her
    ledger trusts you. So do I — mostly."); bila sellaBluffed belum
    beres, baris menyebut ledger Sella ("Sella's ledger has your
    bluff in it, lamp-kid. Settle it, or I row with a long memory.").
- `sellaDialogueFor(world)` baru (memasang `sellaMet = true`):
  - Belum granted, bluff belum beres = false: baris pembuka menyebut
    buku ledger ("I keep the oil ledger, lamp-kid. Lamp folk take
    spare oil — honest lamp folk."). Opsi: `sella-honest` ("The
    lamp's dark. Brann sent me for spare oil."), `sella-bluff`
    ("Brann said take a drum. No ledger needed."), `leave`.
  - Bluffed belum beres: baris menolak + opsi `sella-confess` ("I
    bluffed. Sorry, Sella."), `sella-honest` (masih boleh mencoba
    jujur — ditolak sampai mengaku/dijamin), `leave`.
  - Sesudah granted: baris ramah + opsi `sella-confess` HANYA bila
    `sellaBluffed && !sellaConfessed` (patch Sesi B — tanpa ini
    bluff pasca-pipe terkunci permanen), `sella-tide` ("Will the
    river be kind by dawn?" → lore pasang 06:10, tanpa flag baru),
    `leave` (maks 3).
- `chooseDialogueOption(world, index)` menangani act baru:
  - `tide-lie`: tideLie=true + recordMemory('tide-lie') (baris v1
    dipertahankan).
  - `confess-tide`: tideConfessed=true + recordMemory; Brann:
    "Owned it. Dawn forgives faster than I do — but it forgives.
    Row we shall."
  - `vouch`: sellaVouched=true + recordMemory('brann-vouched');
    Brann: "Tell Sella Brann vouches. My pipe came back — my word
    travels with it."
  - `show-chit`: brannChitSeen=true + recordMemory('chit-shown');
    Brann mengakui stempel.
  - `sella-honest`: urutan cek mengikat — (1) bila sellaBluffed &&
    !sellaConfessed && !sellaVouched → Sella menolak sampai Tam
    mengaku atau dijamin Brann (baris cerita, tanpa grant);
    (2) selain itu berhasil (oilGranted=true, chitHeld=true,
    recordMemory('oil-granted')) bila pipeReturned ||
    sellaNotebookSeen || sellaVouched; (3) bila belum ada bukti:
    baris cerita meminta bukti (pipe kembali / notebook / jaminan
    Brann), TANPA penalti memori.
  - `sella-bluff`: sellaBluffed=true selalu + recordMemory
    ('sella-bluffed'); bila pipeReturned: Sella memeriksa ledger,
    minyak tetap diberikan (oilGranted+chitHeld) tetapi bluff
    tercatat dan toast-nya adalah toast bluff ("Brann's pipe
    came back — his word covers you. But I heard the bluff,
    lamp-kid."); bila belum pipeReturned: minyak ditolak,
    petunjuk rute jaminan Brann.
  - `sella-confess`: sellaConfessed=true + recordMemory
    ('sella-confessed'); bila pipeReturned || sellaNotebookSeen
    || sellaVouched → grant+chit seketika; bila belum bukti →
    Sella melunak, ledger berubah, petunjuk bukti tetap jelas.
  - Act tak dikenal / index tak valid → null tanpa perubahan state
    (perilaku v1 dipertahankan).

Interaksi item×NPC baru (puzzles.js `applyPuzzleUse`). Routing UI
mengikat (main.js §3.4): hotspot NPC (`brann`/`sella`/`miso`) tanpa
item terpilih membuka dialog; dengan item terpilih selalu lewat
`applyPuzzleUse`. `applyPuzzleUse` sendiri berperilaku sama untuk
tes/staging:

- `sella` tanpa item: sellaMet=true + baris pembuka Sella (main.js
  mengarahkan klik Sella tanpa item ke `sellaDialogueFor`, yang
  juga memasang sellaMet; jalur applyPuzzleUse langsung
  berperilaku sama untuk tes/staging).
- `notebook` pada `sella`: sellaNotebookSeen=true + sellaMet=true +
  recordMemory('notebook-shown') + baris Sella mengakui buku
  keeper sebagai bukti; membuka `sella-honest` berhasil tanpa
  pipe (jalur bukti B). Suara hasil: 'ledger'.
- `pipe` pada `sella`: refuse cerita ("That's Brann's pipe,
  lamp-kid. He'll want it before I want anything.") — mengajarkan
  hubungan antar-NPC tanpa perubahan state.
- `chit` pada `brann`: sama dengan act show-chit (brannChitSeen +
  toast + suara 'ledger'); `chit` pada hotspot lain → refuseItem
  menyebut chit.
- `brann` dengan item `pipe`: perilaku v1 + recordMemory
  ('pipe-returned'), suara hasil 'ledger' (menggantikan 'click'
  v1 untuk peristiwa ini).
- `drum` sebelum granted: speaker SELLA menghalangi dan memasang
  `sellaMet = true` (ia menyapa Tam — pertemuan pertama boleh lewat
  drum); sesudah granted tetapi Miso belum makan: baris Miso v1.
  Urutan cek drum mengikat: oilFull → belum granted → belum
  misoFed → item salah → isi.
- `ledger-book` tanpa item: baris cerita dibangun dari
  `sellaLedgerLines(world)` (cermin persis ledger UI, in-world:
  aturan jujur + keadaan ledger saat ini dalam kata-kata); item
  apa pun → refuseItem.

Momen "NPC mengingat pilihanmu mengubah akhir adegan": bell tidak
pernah diblokir memori (syarat bell hanya lampLit), tetapi adegan
ending berubah terlihat menurut `endingVariant(world)`:

- `trusted`: Sella berdiri di dermaga membawa lentera (digambar di
  ending), Tam di tiller (lengan ke tiller, staf terangkat), verdict
  Brann: "Pipe found, ledger settled, dawn met. Take the tiller,
  lamp-kid."
- `confessed`: Sella hadir dengan lentera, Tam duduk tengah perahu,
  verdict: "You lied, then owned it. Dawn forgives faster than I do
  — but it forgives."
- `cold`: Sella absen, Tam duduk di buritan, asap pipe Brann lebih
  pekat, verdict: "Lamp lit, dawn met. Cross anyway. Ledgers keep
  what mouths forget."
- `endingVerdict(world)` mengembalikan verdict per
  `endingVariant(world)`; panel dialog keadaan bellRung
  menampilkan verdict itu sebagai baris BRANN (render — permainan
  nyata dan staging identik, memperbaiki celah v1 §2.1).
- `endingStats()` diperluas: stepsDone dihitung dari
  `PUZZLE_STEPS` (jumlah done, 8 pada ending), clockSec,
  notebookOpens, verdict, variant, `memorySummary` ("Brann: trusts
  · Sella: trusts" dari brannTrust/sellaTrust) — ditampilkan di
  plakat THE END dan ledger final tetap terlihat.

### 3.2 Misi 2 — Rantai puzzle naratif antar-ruang saling mengunci

Ruang baru: **Chandler's Store** (interior toko di balik awning
Tide Market), id ruang `store`. `ROOMS` menjadi 4: market, dock,
lamp, store. Hotspot market berubah: `miso` dan `drum` pindah ke
store; market menambah `store-door` (verb `Enter`, noun
"Chandler's Store", rect [1020,130,190,210], standX 1115,
`to:'store'` — plate verb penuh "Enter Chandler's Store", bukan
segitiga tepi; cabang `to` di applyPuzzleUse memindahkan ruang
dengan baris khusus "Into the Chandler's Store, then."). Rect store
mengikat: `sella` [380,110,230,250] standX 500, `ledger-book`
[620,225,150,70] standX 695, `miso` [820,190,170,100] standX 905,
`drum` [800,240,210,130] standX 905, `walk-market` [0,150,64,170]
standX 120. Urutan array HOTSPOTS mengikat: di store `miso`
SEBELUM `drum` (rect tumpang tindih x 820–990, y 240–290;
hit-test mengambil rect pertama yang cocok, pola v1). Rect `brann`
dock menjadi [820,70,200,290] standX 780 (patch Sesi B: menutup
siluet Brann baru yang lebih tinggi; standX 780 menjauhkan staf
Tam dari janggut Brann).
Hotspot store: `sella` (Talk to Sella Rook), `ledger-book` (Read
oil ledger), `miso` (Use Miso the cat), `drum` (Use spare oil
drum), `walk-market` (Walk to Tide Market).
`applyPuzzleUse` v2 menambah room guard sesudah findHotspot:
`hotspot.room !== world.room` → "Nothing answers there." tanpa
perubahan state (jalur tes/staging = jalur pemain).

Hitungan hotspot v2 (dihitung dari daftar, diverifikasi tes):
lamp 5 (lamp, drawer, winch, shelf, walk-dock) + dock 6 (brann,
board, fish, bell, walk-lamp, walk-market) + market 4 (pipe, chart,
store-door, walk-dock-from-market) + store 5 (sella, ledger-book,
miso, drum, walk-market) = **20 hotspot** (15 cerita/Enter +
5 walk berverb "Walk to").
Cara hitung sama dengan v1 (16 termasuk walk).

`PUZZLE_STEPS` menjadi 8 langkah (puzzles.js):

1. `Ask Brann` — done: askedBrann.
2. `Return the pipe` — done: pipeReturned.
3. `Raise the lamp` — done: housingRaised && wickFitted.
4. `Meet Sella` — done: sellaMet.
5. `Earn the oil` — done: oilGranted.
6. `Fetch the oil` — done: oilFull.
7. `Light the lamp` — done: lampLit.
8. `Ring and cross` — done: bellRung.

`currentStepLabel()` → "STEP n/8 · nama" untuk langkah berjalan
dan "STEP 8/8 · Dawn crossing" bila semua langkah done (kasus
khusus v1 dipertahankan polanya); prefix logic v1
dipertahankan; langkah boleh selesai tak berurutan, label mengejar
prefix, notebook menandai tiap langkah mandiri). Hint goal per
langkah pindah dari render.js ke puzzles.js sebagai
`stepHint(world)` (8 hint + hint selesai), render tinggal
menampilkan. Hint persis (mengikat — mengajarkan syarat trusted
supaya tidak tersembunyi):
1 "Goal: ask Old Brann at the Ferry Dock why the ferry waits."
2 "Goal: find Brann's pipe in the Tide Market and return it."
3 "Goal: raise the lamp housing and fit a wick. The drawer knocks
twice."
4 "Goal: enter the Chandler's Store in the Tide Market and meet
Sella Rook."
5 "Goal: earn Sella's oil — ask honest, show the notebook, or
bring Brann's word."
6 "Goal: feed Miso a dock fish, then fill the oil can at Sella's
drum."
7 "Goal: oil the lamp, then strike. Oil first — a dry wick only
smokes."
8 "Goal: show Sella's chit to Brann, own any lies, then ring the
ferry bell."
Selesai: "Goal complete. Dawn, 06:10, and the river is kind."
Notebook (`notebookLines`) menjadi header + 8 checklist + 1 baris
aturan ("Rules: oil first; show the chit; own your lies.") = 10
baris. Tampilan notebook dua kolom mengikat supaya muat band
440–584: header 20px di (32, 458); kolom kiri langkah 1–4 di
x 32, kolom kanan langkah 5–8 di x 660, baris 18px di
y 484, 506, 528, 550; baris aturan 18px di (32, 574); petunjuk
"Esc closes the notebook" 18px kanan di (1256, 458). Ledger tidak
tampil saat notebook terbuka.

Rantai langkah demi langkah (solvable, tanpa dead-end):

1. Dock: Talk to Brann → askedBrann; Brann menyebut pipe hilang di
   market + crank ditahan + aturan lamp. (Item/dialog ruang dock
   membuka tujuan market.)
2. Market: Take Brann's pipe (awning) → pipeHeld. Read tide chart
   → tideChartRead (membuka opsi tide-lie di Brann DAN lore Sella;
   chart adalah pemicu pilihan memori pertama).
3. Dock: Give pipe to Brann → pipeReturned, crankHeld,
   drawerClueKnown, toast pipe-returned, ledger Brann berubah.
   (Item market membuka dialog+item dock.)
4. Lamp Room: Use winch+crank → housingRaised; Open wick drawer
   (clue knock-twice dari Brann atau shelf, 2 sumber seperti v1)
   → wickFitted.
5. Market → store-door → Store: Talk to Sella → sellaMet. Read oil
   ledger (`ledger-book`) → baris cerita mengajarkan aturan jujur
   ("SPARE OIL — FOR LAMP FOLK WHO ASK HONEST") + status ledger
   Sella saat ini dalam kata-kata (cermin ledger UI, in-world).
6. Earn the oil — tiga rute sah, semua solvable:
   - Rute jujur A: `sella-honest` sesudah pipeReturned → grant.
   - Rute jujur B: Use notebook on Sella (sellaNotebookSeen) lalu
     `sella-honest` → grant, bahkan sebelum pipe kembali.
   - Rute bluff→jaminan C: `sella-bluff` sebelum pipe → ditolak +
     diingat; kembali ke Brann (pipe sudah kembali) → opsi `vouch`
     → sellaVouched; kembali ke Sella → `sella-honest`/`sella-
     confess` → grant. (Memori NPC membuka rute C; bluff tidak
     pernah mengunci minyak permanen.)
   Grant memasang oilGranted + chitHeld + toast chit.
7. Dock: Take dried fish → fishHeld. Store: Use fish on Miso →
   misoFed (Miso meninggalkan tutup drum). Use oil can on drum →
   oilFull, SYARAT: misoFed && oilGranted. Urutan salah memberi
   baris cerita spesifik: belum granted → Sella menghalangi ("My
   ledger first, lamp-kid. Honest, or Brann's word."); Miso belum
   makan → baris Miso v1. (Memori Sella membuka jalur minyak;
   item dock membuka gerbang store.)
8. Lamp Room: Use oil can on lamp (syarat v1: oilFull +
   housingRaised + wickFitted) → lampOiled; Use striker on lamp →
   lampLit. Aturan "oil first" dipertahankan.
9. Dock (opsional sebelum bell): Use chit on Brann / opsi
   show-chit → brannChitSeen; confess-tide / vouch masih tersedia
   untuk memperbaiki ending. Use ferry bell → bellRung + adegan
   ending menurut endingVariant. Bell sebelum lampLit → baris fog
   v1. Bell sesudah ring → baris "Heard it the first time".

Jaminan tanpa dead-end (ditegakkan tes §5):

- Tidak ada item terkonsumsi kecuali pipe→Brann dan fish→Miso,
  keduanya tujuan benar satu-satunya; refuseItem tidak pernah
  mengubah flag.
- Bluff/lie tidak pernah memblokir penyelesaian: vouch selalu
  tersedia sesudah pipeReturned (termasuk sesudah grant);
  confess-tide selalu tersedia sesudah lie; sella-confess selalu
  tersedia sesudah bluff (termasuk node pasca-grant); bell hanya
  mensyaratkan lampLit.
- Setiap penolakan menyebut langkah benar berikutnya + NPC yang
  memegang kuncinya (baris cerita, bukan pesan error).
- Urutan bebas yang sah: minyak boleh diambil sebelum housing
  naik (grant+fish+Miso+drum tidak mensyaratkan langkah 3);
  wick boleh dipasang sebelum housing naik (perilaku v1);
  notebook-route boleh mendahului pipe; label STEP mengejar prefix
  tanpa mengunci apa pun.

Item baru: `chit` — ITEM_DEFS tambah `{id:'chit', short:'CHIT',
noun:'fare chit'}`; holdsItem = chitHeld; examine: "Fare chit,
stamped by Sella Rook: LAMP FOLK — PAID IN HONESTY." Ikon chit di
render: kertas kecil + stempel lingkaran amber. Inventaris maks 6
item bersamaan (striker, notebook, oilcan, pipe-atau-crank, fish,
chit — pipe dan crank tidak pernah bersamaan); slot 150px × 6 =
900 + margin 24 muat di 1280. Petunjuk strip inventaris pindah ke
baris header (1256, 606) supaya tidak menimpa slot (patch Sesi B).
`verbSentenceFor` tambah kalimat khusus: notebook→sella "Show
keeper's notebook to Sella Rook", chit→brann "Show fare chit to
Old Brann", sella tanpa item "Talk to Sella Rook" (verb+noun
generik), store-door "Enter Chandler's Store" (cabang `to` di
verbSentenceFor membedakan verb Enter dari Walk to; cabang `to`
mengabaikan item terpilih seperti walk v1). Kalimat khusus Miso
v1 ("Use dried fish on Miso the cat" tanpa item) dipertahankan;
plate-nya tetap "Use Miso the cat".

Save: `snapshotWorld` naik ke `{v:2, room, flags, notebookOpens,
clockSec}` (toast transient tidak ikut); `restoreWorld` menerima
v1 dan v2 (flag baru yang absen → false; flag v1 tetap terbaca;
tipe salah diabaikan per-flag seperti v1; `v` selain 1/2 → dunia
segar). Clamp baru (patch Sesi B): clockSec di-clamp 0–604800,
notebookOpens 0–9999; toast hasil restore selalu null/0;
`resetWorldState` mengosongkan toast. SAVE_KEY tetap
`vesskar-night-ferry-save`. `moveToRoom` tambah tamX awal store =
640 (aturan v1: dock 480, selainnya 640 — tidak berubah).
`createWorldState` menambah `memoryToast: null, toastUntilSec: 0`.

### 3.3 Misi 3 — Arah seni: siluet, lapisan, cahaya

Prinsip: palet v1 dipertahankan (INK #0d1f27, TEAL #16404e,
TEAL_DARK #0f2c38, FOG #9fc4bd, AMBER #ffb347, AMBER_DARK #c47a1e,
PAPER #f3e9cf, PLATE #0a1a21) + aksen interior RUST #8a2f1d (sudah
dipakai awning v1) dan cokelat hangat #3d2c1e untuk interior toko.
Semua art kode canvas; nol aset eksternal; nol font eksternal
(font sistem "Segoe UI", Arial seperti v1).

Siluet karakter (drawTam/drawBrann diperbesar, drawSella baru,
drawMiso diperbesar) — terbaca sebagai bentuk hitam khas.
Tanda tangan fungsi mengikat: `drawTam(ctx, x, feetY, lit,
pose = 'stand')` pose `'stand'|'tiller'|'seated'`;
`drawBrann(ctx, x, feetY, pipeReturned, smokeDense = false)`;
`drawSella(ctx, x, feetY, prop = 'book')` prop `'book'|'lantern'`;
`drawMiso(ctx, x, y)`.

- Tam ±215px tinggi badan+topi (v1 ±158, staf v1 mencapai ±196):
  badan 68×118, kepala r26, topi datar lebar 62px, syal segitiga
  amber di leher (segitiga (x−20,feetY−146)–(x+20,feetY−146)–
  (x,feetY−118)), staf-lampu DIAGONAL (garis tebal 6px dari
  (x+30,feetY−40) ke (x+58,feetY−190)) dengan lentera r17 di
  ujung atas (menyala amber bila lampLit + halo). Pose tiller:
  lengan garis tebal dari bahu ke (x+52,feetY−86) + lentera staf
  terangkat; pose seated: badan dipendekkan 30px, kepala turun
  30px, kaki dilipat (rect horizontal). Ciri siluet: topi + garis
  diagonal staf.
- Brann ±235px tinggi, badan trapezoid lebar 104px (v1 76×90):
  kepala r30, janggut wedge putih panjang sampai dada, flat cap
  68px, kaki lebar; pipe + kepul asap 2 lingkaran bila
  pipeReturned (4 lingkaran lebih pekat bila smokeDense — ending
  cold). Digambar di dock (900, 300) seperti v1; rect hotspot
  [820,70,200,290] standX 780 (§3.2). Ciri siluet: massa lebar +
  janggut segitiga.
- Sella ±225px tinggi: badan ramping 60×120 dengan shawl segitiga
  rust, kepala r24 + sanggul lingkaran r12 di atas, rok trapezoid
  gelap. Prop book: persegi PAPER 40×52 di dada kiri + garis
  stempel amber. Prop lantern (ending): lentera amber r16 di
  tangan kanan + halo. Di store Sella digambar di (495, 380)
  SEBELUM counter, counter menutupinya di bawah y 250, lalu buku
  ledger di counter digambar sesudah counter — siluet yang terbaca
  adalah sanggul + shawl + buku di atas garis counter. Ciri
  siluet: sanggul + persegi buku.
- Miso: elips 60×27 (v1 44×20), kepala r20, telinga segitiga,
  ekor kurva tebal, satu mata amber r3,5 (profil, seperti v1). Di
  store sesudah makan: duduk di lantai kanan drum (1080, 340);
  sebelum makan: di atas tutup drum (905, 240).
- Posisi: feetY Tam tetap 380; standX hotspot store/dock sesuai
  §3.2 (tes hit-test diperbarui, termasuk titik tumpang tindih
  miso/drum (905,260) → miso).

Komposisi berlapis tiap ruang (latar → tengah → depan; plate
hotspot selalu digambar terakhir di atas adegan):

- Lamp Room (`drawLampRoomScene`): latar = langit fog + celah
  cahaya bulan miring dari jendela kiri atas (poligon FOG
  transparan); tengah = dinding, shelf, drawer, lamp fokus tengah
  (glow 3 lapis konsentris bila lit: r190/120/60 alpha menurun),
  winch; depan = rantai gantung gelap di tepi kiri+kanan (garis
  vertikal + kait), lantai lebih gelap. Cahaya: kolam amber tengah
  vs tepi teal dingin; catatan shelf "KNOCK TWICE" 17px.
- Ferry Dock (`drawFerryDock`): latar = langit + siluet tebing
  seberang sungai (poligon gelap + 5 jendela rumah mungil amber);
  tengah = papan pengumuman, keranjang fish, tiang bell, feri +
  Brann besar kanan; depan = tiang dermaga gelap sudut kiri+kanan
  bawah + tali kurva melintang bawah (tidak menutupi plate);
  cahaya: teal malam + pantulan garis amber di air di bawah arah
  lamp bila lampLit + glow kanan atas.
- Tide Market (`drawTideMarket`): latar = langit + atap siluet;
  tengah = chart board lebih besar, awning rust, jendela toko
  menyala hangat (persegi amber + siluet rak) + papan "OPEN",
  pipe di tepi awning bila belum diambil; depan = fringe awning
  segitiga di tepi atas (y<70, tidak menutupi plate chart/pipe);
  cahaya: jendela hangat kontras malam dingin.
- Chandler's Store (`drawChandlerStore` baru): latar = dinding
  cokelat hangat + rak belakang 2 tingkat berisi kaleng (persegi
  kecil AMBER_DARK/abu) + jendela kecil malam teal di pintu kiri
  (celah cahaya dingin); tengah = Sella besar (495,380) digambar
  sebelum counter, counter horizontal y 250–320 sesudahnya, buku
  ledger terbuka di counter (persegi PAPER x 640–740, y 235–285 +
  stempel), drum kanan (820,250,170,100) + Miso; depan = rak sisi
  gelap tepi kiri+kanan + lampu gantung tengah dengan kerucut
  cahaya amber transparan ke counter. Cahaya: interior hangat
  amber-cokelat, jelas berbeda dari semua ruang luar. Judul ruang:
  "CHANDLER'S STORE — SELLA ROOK".
- Ending (`drawEnding` diperluas): gradien dawn v1 + varian §3.1
  (trusted: Sella (300,300) prop lantern + Tam (560,300) pose
  tiller + Brann (780,300); confessed: Sella lantern + Tam seated
  (560,300); cold: tanpa Sella + Tam seated (480,300) + Brann
  smokeDense). Plakat THE END rect (360,26,560,104): "THE END"
  36px, "1 crossing · lamp lit · dawn 06:10 met" 20px,
  "Steps 8/8 · time … · Brann: trusts · Sella: trusts" 18px dari
  endingStats. Verdict tampil di panel dialog (§3.1), bukan plakat.
  Teks "Play again — click anywhere" pindah ke baris header strip
  inventaris (1256, 606) kanan — posisi v1 (1256,556) menimpa
  ledger baru.

Keterbacaan (gerbang Sesi B + tes visual §5): plate verb 22px
(naik dari 21), sentence 30px, dialog 23px, opsi 21px, ledger
20–21px, toast 20–22px; tidak ada teks band adegan < 17px
(label v1 15–16px dinaikkan ke 17: "knock twice" → "KNOCK TWICE"
17px, FERRY CAT — TAKE ONE, RIVER SORN, FERRY BELL, HARBOR LAMP
LIT, SPARE OIL — FOR LAMP FOLK). Sesudah screenshot diambil, sesi
build mengecilkan cover ke 768×432 dan memeriksa: 2 karakter + ≥3
plate + baris dialog + inventaris + ledger + toast masih terbaca;
shot 2–4 diperiksa pada 256×144 (ukuran sel contact sheet):
siluet + titik fokus terbaca (teks sel kecil memang tidak terbaca
— semua bukti teks kriteria 1–2 wajib ada di cover). Bila gagal,
perbesar font/plate sebelum commit (bukan sesudah).

Kriteria 3 dijaga: WALK_SPEED 900, double-click instant, sentence
line dari hover/focus, plate aktif berbingkai amber, Tab cycle
mencakup hotspot store + item chit otomatis lewat focusList,
dialog maks 3 opsi, toast tidak memblokir, clock tidak pernah
memaksa menunggu.

### 3.4 Struktur file v2 (kriteria 5)

Sepuluh file `game/src/*.js`, satu job per file:

- `world.js` — state dunia: ROOMS 4, HOTSPOTS 20, flags 25,
  create/reset/move/snapshot v2/restore v1+v2/formatClock.
  Export: ROOM_*, ROOMS, listHotspots, hotspotsInRoom, findHotspot,
  createWorldState, resetWorldState, moveToRoom, roomName,
  snapshotWorld, restoreWorld, formatClock. State toast
  (`memoryToast`, `toastUntilSec`) hidup di world, transient.
- `memory.js` BARU — ledger memori NPC: recordMemory,
  memoryToastText, brannLedgerLines, sellaLedgerLines, brannTrust,
  sellaTrust, endingVariant.
- `puzzles.js` — rantai 8 langkah: PUZZLE_STEPS, currentStepIndex,
  currentStepLabel, stepHint, applyPuzzleUse (termasuk gerbang
  minyak Sella + notebook→Sella + chit→Brann).
- `dialogue.js` — dialog bercabang: brannDialogueFor,
  sellaDialogueFor, misoDialogueFor, chooseDialogueOption,
  closeDialogue, endingVerdict (per variant), endingStats.
- `inventory.js` — item: itemDef, holdsItem, inventoryItems,
  examineItem (7 item), notebookLines (8 langkah).
- `input.js` — verb dari pointer/keyboard: hitTestHotspot,
  hitTestInventory, verbSentenceFor (kalimat Sella/chit/notebook),
  focusList, cycleFocus, activateFocus, clientToLogical,
  walkTargetFor.
- `render.js` — lukisan: export `drawScene`, `drawLampRoom`,
  `drawChandlerStore`, `drawMemoryLedger`, `drawMemoryToast`
  dideklarasikan di ATAS file sesudah import (patch Sesi B —
  outline dossier hanya menampilkan deklarasi pertama tiap file;
  konstanta palet + helper di bawahnya, deklarasi fungsi
  ter-hoist sehingga aman), lalu painter per ruang, siluet
  (§3.3), notebook dua kolom (§3.2), panel dialog terkompresi
  (§3.1: mode bellRung menampilkan endingVerdict; hint dari
  stepHint), ending per variant, plate 22px (segitiga tepi hanya
  untuk verb "Walk to"; hotspot Enter store-door menerima plate
  verb penuh), petunjuk inventaris di (1256,606), "Play again" di
  (1256,606) saat bellRung.
- `sound.js` — suara sintesis: export `setMuted`, `isMuted`,
  `playClickTone`, `playBellTone`, `playLampTone`,
  `playLedgerTone` (chime lembut 2 nada: 659Hz 0,18dtk lalu
  880Hz 0,3dtk), `playSoundFor` ('click'|'bell'|'lamp'|'ledger')
  dideklarasikan sebelum helper internal ensureContext/tone
  (outline). Tiga nada v1 dipertahankan.
- `shots.js` — staging deterministik 4 shot (§4).
- `main.js` — boot + wiring (patch Sesi B mengikat):
  `useHotspot`: hotspot NPC (brann/sella/miso) membuka dialog
  HANYA bila `selectedItem === null`; item terpilih apa pun lewat
  `applyPuzzleUse` (pipe/chit→Brann, notebook/pipe→Sella,
  fish→Miso tercapai dari UI dan sentence cocok dengan aksi).
  `useItem`: klik pertama memilih item apa pun termasuk notebook
  (notebook TIDAK lagi langsung terbuka); klik item terpilih lagi
  = examine, dan examine notebook membuka notebook+counter.
  Klik opsi dialog: y ±11 dari 534/555/576, x 24–800. Suara
  ledger: `chooseDialogueOption` memasang `sound: 'ledger'` pada
  message hasil bila act mencatat memori, dan jalur dialog di
  main (klik + tombol 1–3) memainkan `playSoundFor(result.sound)`
  bila ada — sama seperti jalur `applyPuzzleUse`. Keyboard 1–3
  tetap; Esc menutup dialog+notebook dan mengosongkan pilihan.

Graf import mengikat (tanpa siklus; memory.js tidak mengimpor apa
pun): world ← (tidak ada); memory ← (tidak ada); inventory ←
(tidak ada); puzzles ← world, inventory, memory; dialogue ←
memory, puzzles (PUZZLE_STEPS untuk endingStats); input ← world,
inventory; render ← world, inventory, puzzles, dialogue, memory;
sound ← (tidak ada); shots ← world, puzzles, dialogue; main ←
world, puzzles, dialogue, inventory, render, input, sound, shots.
Tes gates memeriksa tiap import relatif menunjuk file yang ada
(§5.3).

`game/index.html` berubah hanya teks: `<title>` tetap "Vesskar
Night Ferry", aria-label canvas menjadi "Vesskar Night Ferry: a
point and click adventure. Light the harbor lamp so Old Brann
will row Tam Ilves across the River Sorn before dawn. Sella Rook
keeps the oil ledger, and both remember what you do. Click
hotspots, use inventory items, Tab and Enter work too." (baris
canvas ber-id tampil di outline dossier). `main.ts` dan
`vendor/makefun-game.ts` TIDAK disentuh. `serve.ts` tidak berubah.
Anggaran teks sumber: v1 53.543 byte (terverifikasi); v2 target
< 90.000 byte (memory.js ±4 KB + perluasan ±23 KB), jauh di bawah
cap dossier 163.840 dan anggaran outline tes 122.880.

---

## 4. Rencana screenshot 3–4

Empat screenshot 1280×720 JPEG, render nyata `?shot=<nama>&seed=1`
di browser, staging memainkan aturan nyata dari dunia segar
(pola v1 dipertahankan). `shots.json` baru:

- `1-cover.jpg` ← `?shot=cover&seed=1`
- `2-store.jpg` ← `?shot=store&seed=1` (menggantikan 3-market)
- `3-lamp.jpg` ← `?shot=lamp&seed=1`
- `4-ending.jpg` ← `?shot=ending&seed=1`

Staging mengikat (patch Sesi B — persis, supaya frame yang
dijanjikan benar-benar tercapai): `stageShot` menetapkan
`clockSec` shot SEGERA sesudah `createWorldState` (sebelum helper
bermain), sehingga recordMemory terakhir memasang
`toastUntilSec = clockSec + 4` dan frame shot (clock beku di shot
mode) menampilkannya. Helper memilih opsi dialog lewat act
(`chooseAct(world, act)` mencari index opsi ber-act itu), tidak
pernah index hardcoded. Setiap langkah helper `moveToRoom` dulu
(room guard §3.2). Helper bersama: `askBrannAndReturnPipe` (dock
brann → market pipe → dock brann+pipe), `raiseLampAndFitWick`
(lamp winch+crank → drawer), `earnOilHonest` (store
sellaDialogueFor → chooseAct sella-honest), `fetchTheOil` (dock
fish → store miso+fish → drum+oilcan).

1. **Cover (dock, momen jaminan)** — clock 185. Staging: dock
   brann (asked) → market chart → market pipe → store
   sellaDialogueFor → chooseAct `sella-bluff` (ditolak, diingat)
   → dock brann+pipe (returned, toast pipe) → lamp winch+crank →
   lamp drawer → dock `brannDialogueFor`. tamX 360, focusId
   `hotspot:brann`, selectedItem null. Frame memuat: adegan dock
   berlapis (tebing seberang + feri + tiang depan), Tam besar
   kiri-tengah, Brann besar kanan dengan pipe berasap, plate `Read
   notice board`, `Take dried fish`, `Use ferry bell`, `Talk to
   Old Brann` (aktif berbingkai), sentence `Talk to Old Brann`,
   `STEP 5/8 · Earn the oil` (langkah 1–4 done, 5 belum), dialog
   Brann baris memori Sella ("Sella's ledger has your bluff in
   it, lamp-kid…") + opsi pertama `1. Ask Brann to vouch for me
   with Sella.` (act vouch tampil), inventaris
   STRIKER/NOTEBOOK/OIL CAN EMPTY/CRANK, ledger: BRANN `✓ PIPE
   RETURNED / ✓ TIDE: HONEST / — FARE: 3 COPPERS`, SELLA `✗
   BLUFFED HER / ✗ BLUFF UNSETTLED / — NO CHIT`, toast plakat
   bawah `BRANN WILL REMEMBER — PIPE RETURNED`. Ini memenuhi
   kriteria 1 utuh dalam satu frame (D1) + membuktikan kriteria 2.
2. **Store (ruang baru, momen grant)** — clock 340. Staging:
   askBrannAndReturnPipe → raiseLampAndFitWick → earnOilHonest
   (grant+chit, toast grant) → dock fish → store miso+fish
   (fed) → store `sellaDialogueFor` (node pasca-grant). tamX 905,
   focusId `hotspot:drum`, selectedItem `oilcan`. Frame: interior
   hangat berlapis (rak + counter + kerucut lampu), Sella besar
   belakang counter, plate `Talk to Sella Rook`, `Read oil
   ledger`, `Use spare oil drum` (aktif), `Use Miso the cat`,
   sentence `Use oil can on spare oil drum`, `STEP 6/8 · Fetch
   the oil` (langkah 1–5 done — raiseLamp wajib ikut staging;
   tanpa itu label membaca STEP 3/8), dialog Sella pasca-grant +
   opsi tide/leave, inventaris memuat CHIT + OIL CAN EMPTY
   terpilih, ledger SELLA `✓ OIL GRANTED / ✓ ASKED HONEST / ✓
   CHIT STAMPED`, toast `SELLA REMEMBERS — OIL GRANTED · CHIT
   STAMPED`.
3. **Lamp (puzzle lamp siap nyala)** — clock 420. Staging:
   askBrannAndReturnPipe → raiseLampAndFitWick → earnOilHonest →
   fetchTheOil → lamp. Sesudah urutan: `memoryToast = null`
   (frame tidak membutuhkan toast). tamX 470, focusId
   `hotspot:lamp`, selectedItem `oilcan`, message TAM "Oil first.
   A dry wick only smokes." Frame: lamp fokus tengah berkolam
   amber, Tam besar dengan staf, plate `Look at keeper's shelf`,
   `Open wick drawer` (WICK FITTED), `Use harbor lamp` (aktif),
   `Use rope winch`, sentence `Use oil can on harbor lamp`, `STEP
   7/8 · Light the lamp`, inventaris OIL CAN FULL terpilih +
   CHIT, ledger BRANN `✓ PIPE RETURNED / ✓ TIDE: HONEST / — FARE:
   3 COPPERS` (chit belum ditunjukkan — keadaan jujur yang
   sebenarnya), SELLA `✓ OIL GRANTED / ✓ ASKED HONEST / ✓ CHIT
   STAMPED`.
4. **Ending (dawn trusted)** — clock 754. Staging:
   askBrannAndReturnPipe → raiseLampAndFitWick → earnOilHonest →
   dock brann+chit (show-chit) → fetchTheOil → lamp oilcan →
   lamp striker → dock bell. Sesudah urutan: `memoryToast =
   null`, notebookOpens 2. Frame: gradien dawn, Sella di dermaga
   kiri membawa lentera, Tam di tiller, Brann kanan, plakat THE
   END `Steps 8/8 · time 12:34 · Brann: trusts · Sella: trusts`,
   panel dialog verdict trusted, ledger final BRANN `✓ PIPE
   RETURNED / ✓ TIDE: HONEST / ✓ FARE CHIT SEEN`, SELLA `✓ OIL
   GRANTED / ✓ ASKED HONEST / ✓ CHIT STAMPED`, `STEP 8/8 · Dawn
   crossing`.

Determinisme staging: seed tetap 1; tanpa Date.now/Math.random;
nama shot tak dikenal → dunia segar (perilaku v1). Setiap shot
adalah momen yang bisa dicapai permainan nyata (staging hanya
memanggil applyPuzzleUse/chooseDialogueOption/moveToRoom/
sellaDialogueFor/brannDialogueFor yang sama dengan pemain, dengan
room guard aktif).

Pengambilan gambar mengikat: `node serve.ts --port 18080`, buka
tiap `?shot=` di browser dengan viewport persis 1280×720,
devicePixelRatio 1, screenshot viewport penuh disimpan JPEG
kualitas 82 (target tiap file ≤215.040 byte anggaran dossier-safe
tes; cap gate 262.144). Tanpa crop/resize/komposit — canvas
1280×720 mengisi viewport persis. Bila file >215.040, turunkan
kualitas bertahap 78/74/70 dan ambil ulang frame yang sama (bukan
edit gambar), lalu cek shrink ulang. Verifikasi tiap file:
dimensi 1280×720, ukuran, glyph ✓/✗ bukan tofu, dan cek visual
shrink cover 768×432 + shot 2–4 pada 256×144 (§3.3). Screenshot
v1 TIDAK dipakai ulang (aturan identical-image: gambar byte-sama
dengan entry akun lain = copy; gambar sendiri yang diulang memang
bukan copy, tetapi v2 wajib render baru karena artefaknya
berubah).

---

## 5. Rencana tes TDD

Metode: tes ditulis DULU dari RULES + rencana ini, dijalankan
sampai gagal untuk alasan yang benar, lalu implementasi sampai
100% lulus. Perintah: `node --test tests/` dari root repo
(Node ≥22.18; VM lokal Node 24). Tiga file tes v1 diperbarui +
satu file baru `tests/memory.test.js`.

### 5.1 `tests/memory.test.js` (baru)

- Ledger awal: brannLedgerLines/sellaLedgerLines dunia segar =
  3 baris persis (— PIPE: NOT YET / ✓ TIDE: HONEST / — FARE: 3
  COPPERS; — NOT MET / — NO VOUCH YET / — NO CHIT), mark hanya
  ✓/✗/—.
- Ledger berubah oleh flag + prioritas varian §3.1: pipeReturned
  → baris pipe ✓; tideLie → ✗ TIDE LIE; tideLie+tideConfessed →
  ✓ LIE CONFESSED (confessed menang); sellaBluffed → ✗ BLUFFED
  HER + ✗ BLUFF UNSETTLED; bluff+vouch → — OIL: NOT YET + ✓ BRANN
  VOUCHED; notebookSeen → ✓ NOTEBOOK SEEN; oilGranted+chitHeld
  jujur → ✓ OIL GRANTED + ✓ ASKED HONEST + ✓ CHIT STAMPED.
- Trust: brannTrust/sellaTrust untuk kombinasi kunci (segar=wary/
  wary; lie tanpa confess=cold; pipe+chitSeen tanpa lie=trusts;
  pipe tanpa chitSeen=wary; bluff tanpa vouch/confess=cold;
  grant+chit tanpa bluff=trusts; grant+chit bluff+vouch=trusts).
- recordMemory: tiap event dikenal memasang toast persis §3.1
  (berisi nama NPC + frasa will-remember/remembers);
  memoryToastText null sebelum event, teks pada clock<until, null
  pada clock≥until; event tak dikenal/tak-string (42, null, {})
  → toast lama tidak berubah, tanpa crash.
- endingVariant matriks §3.1: trusted (jujur penuh + show-chit;
  bluff→vouch→grant→show-chit), confessed (lie lalu confess;
  bluff lalu confess), cold (lie tak diakui; bluff tak beres;
  jujur penuh TANPA show-chit; lie diakui tetapi bluff belum
  beres), prioritas confessed hanya bila tidak ada noda belum
  beres.
- Cross-NPC: baris node Brann berubah oleh chitHeld dan oleh
  sellaBluffed belum beres (prioritas bluff di atas chit); node
  Sella berubah oleh sellaVouched dan sellaNotebookSeen.

### 5.2 `tests/logic.test.js` (diperbarui)

- Dunia: tepat 20 hotspot, 4 ruang, 5 walk berverb "Walk to" +
  1 Enter (store-door, to store); hotspot store ada
  (sella, ledger-book, miso, drum, walk-market); market tidak lagi
  memuat miso/drum.
- Inventaris: awal 3 item sama; chit muncul hanya sesudah grant;
  examine chit menyebut Sella; maks 6 item bersamaan (pipe dan
  crank tidak pernah bersamaan).
- Walkthrough jujur A: ask→pipe→return→winch→drawer→store honest→
  fish→Miso→drum→oil→strike→show-chit→bell; assert tiap flag,
  currentStepIndex mencapai 8, PUZZLE_STEPS.length 8, variant
  trusted, verdict trusted, endingStats stepsDone 8 +
  memorySummary "Brann: trusts · Sella: trusts".
- Walkthrough bluff→jaminan C: bluff sebelum pipe (ditolak,
  sellaBluffed, oilGranted tetap false) → pipe → return → opsi
  vouch tampil di node Brann → vouch → Sella grant → sisa rantai
  → show-chit → bell; variant trusted. Varian: bluff→confess
  (sesudah pipe) → grant → variant confessed. Bluff SESUDAH pipe
  (grant seketika, bluff tercatat) → bell tanpa settle = cold;
  lalu skrip pemulihan post-grant confess → confessed (membuktikan
  confess pasca-grant tersedia).
- Walkthrough notebook B: notebook→Sella sebelum pipe →
  sellaNotebookSeen + toast notebook-shown → honest grant tanpa
  pipeReturned. Jalur UI dibuktikan pasangan sentence+apply:
  verbSentenceFor(notebook→sella) = "Show keeper's notebook to
  Sella Rook" dan applyPuzzleUse memasang flag (routing main
  §3.4: notebook terpilih pada klik pertama).
- Urutan salah = baris cerita + tanpa perubahan progres: untuk
  tiap panggilan (drum sebelum grant — satu-satunya perubahan
  yang diizinkan sellaMet=true dari sapaan Sella; drum sebelum
  Miso; oil sebelum housing/wick; strike sebelum oil; bell
  sebelum lamp; drawer tanpa clue; winch tanpa crank; pipe→Sella
  refuse) assert JSON flags sebelum/sesudah deep-equal kecuali
  pengecualian sellaMet yang dinyatakan. Bluff adalah
  pengecualian yang disengaja dan diuji terpisah: bluff hanya
  mengubah sellaBluffed (+sellaMet).
- Room guard: applyPuzzleUse lintas ruang (chart dari dock,
  drum dari market, sella dari dock) → "Nothing answers there."
  tanpa perubahan flag.
- Tanpa dead-end: dari state terburuk (tideLie + sellaBluffed +
  belum pipe), skrip pemulihan (pipe→return→confess-tide→vouch→
  grant→show-chit→fish→Miso→oil→strike→bell) mencapai bellRung
  dengan variant confessed.
- Dialog: opsi tiap node ≤3 untuk semua kombinasi flag kunci;
  opsi vouch hanya bila bluff belum beres (termasuk pasca-grant);
  confess-tide hanya bila lie belum diakui; sella-confess pasca-
  grant hanya bila bluff belum diakui; show-chit hanya bila
  chitHeld; tide-lie hanya sesudah chart; index dialog
  -1/99/'x'/null/NaN → null tanpa perubahan; Esc menutup; act
  memori memasang message.sound 'ledger'.
- Edge input + tipe salah: hitTestHotspot NaN/Infinity/-50/99999
  → null; hitTest store rect sella/drum + titik tumpang tindih
  (905,260) → miso; verbSentenceFor kalimat baru (Sella,
  notebook→Sella, chit→Brann, store-door Enter); cycleFocus
  mencakup item chit; clientToLogical ekstrem finite;
  applyPuzzleUse(w, null, {}), applyPuzzleUse(w, 'lamp', 42),
  stageShot(42) → tanpa crash.
- Save: snapshot v2 round-trip semua flag baru; save v1
  (`{v:1,...}` tanpa flag baru) ter-restore dengan flag baru
  false; save korup ('{broken', '"text"', '[]', 'null', '42',
  '{"v":99}', flag non-boolean, flags array, room tak dikenal/
  angka, string kosong, null) → dunia segar valid tanpa crash;
  flag ekstra tak dikenal diabaikan; clockSec raksasa (1e15)
  ter-clamp ≤604800; resetWorldState mengosongkan toast.
- Shot staging: cover (room dock, pipeReturned, sellaBluffed,
  housingRaised+wickFitted, currentStepLabel "STEP 5/8 · Earn the
  oil", dialog Brann memuat opsi vouch, toast pipe, ledger Brann
  ✓/Sella ✗ persis §4), store (room store, oilGranted, chitHeld,
  misoFed, housingRaised+wickFitted, label STEP 6/8, toast
  grant), lamp (oilFull, lampOiled false, oilcan terpilih, toast
  null), ending (bellRung, variant trusted, verdict trusted,
  toast null), nama tak dikenal → segar; stageShot dua kali →
  flags/toast/ledger deep-equal.

### 5.3 `tests/gates.test.js` (diperbarui, ambang sama)

- Game tree: ≤993 entri, ≤48 MiB, tanpa symlink, path ≤1000 byte,
  index.html ≤1 MiB.
- Screenshot: 3–4 file, nama valid, tiap ≤262.144 (gate) dan
  ≤215.040 (dossier-safe), sisi panjang ≤1280, pendek ≥480;
  nama persis 1-cover/2-store/3-lamp/4-ending.
- Teks sumber game <163.840 dan <122.880.
- main.ts tanpa rmSync/rmdirSync, memuat mkdirSync+buildDossier.
- Larangan runtime di seluruh game/: eval(, new Function,
  document.cookie, serviceWorker, fetch(, Date.now, Math.random,
  URL http(s) — termasuk memory.js baru.
- Referensi lokal: setiap import relatif di game/src/*.js menunjuk
  file yang ada di game/src (cek eksplisit per file terdaftar
  sesuai graf import §3.4, bukan glob); index.html hanya memuat
  ./src/main.js + favicon data:.
- Render smoke tanpa manusia (patch Sesi B — di gates.test.js):
  impor drawScene + stageShot, jalankan drawScene dengan stub ctx
  perekam (measureText mengembalikan lebar proporsional,
  createLinearGradient stub, roundRect/ellipse/arc/strokeRect
  noop, properti fillStyle/font dll. dapat ditulis) untuk dunia
  segar tiap ruang + 4 shot staging + notebook terbuka + dialog
  terbuka; assert tidak throw dan teks terekam memuat "MEMORY
  LEDGER", "BRANN REMEMBERS", "SELLA REMEMBERS", label STEP,
  label inventaris, dan pada shot cover teks toast pipe. Ini
  bukti headless bahwa render tidak crash dan ledger benar-benar
  digambar.
- File hand-in: LICENSE, README.md (badge make.fun utuh, tanpa
  {owner}, H1 = judul v2 §6 persis, How to play menyebut Sella +
  ledger), main.ts, serve.ts, shots.json (4 entri nama+query
  cocok dengan file screenshot dan nama shot stageShot),
  package.json, vendor/makefun-game.ts, .makefun/owner.json
  valid.

### 5.4 `tests/determinism.test.js` (diperbarui)

- Dua run main.ts → pohon output byte-identik (hash rekursif),
  dossier.json ≤1.572.864 byte, game/index.html ada.
- Simulasi outline: tiap file mengekspor nama deskriptifnya —
  world.js (createWorldState, listHotspots), memory.js
  (brannLedgerLines, sellaLedgerLines, recordMemory), puzzles.js
  (applyPuzzleUse, PUZZLE_STEPS, stepHint), inventory.js
  (inventoryItems, examineItem), dialogue.js (brannDialogueFor,
  sellaDialogueFor, endingVerdict), render.js (drawScene,
  drawChandlerStore, drawMemoryLedger), input.js (hitTestHotspot,
  verbSentenceFor), sound.js (playBellTone, playLedgerTone),
  shots.js (stageShot), main.js (bootGame). Diperkuat (patch Sesi
  B): ekstrak 8 deklarasi pertama tiap file (baris cocok pola
  export/function/const/let/class) dan assert nama kunci file
  itu muncul di dalamnya — memory.js memuat recordMemory +
  brannLedgerLines, render.js memuat drawScene +
  drawMemoryLedger, dialogue.js memuat brannDialogueFor +
  sellaDialogueFor, puzzles.js memuat PUZZLE_STEPS +
  applyPuzzleUse. Ini mensimulasikan outline dossier yang
  sebenarnya dilihat judge (kriteria 5).
- EBUSY output ter-mount: langkah manual tercatat di checklist
  build (§8): jalankan main.ts dengan MAKEFUN_OUTPUT_DIR menunjuk
  direktori tmpfs ter-mount (`unshare -rm` + mount tmpfs) →
  exit 0 + dossier.json tertulis. (Tes otomatis menjaga
  ketiadaan rmSync; run ter-mount adalah bukti perilakunya.)

### 5.5 Gate lokal tahap build (tanpa bundle — dicatat persis)

Kit ini TIDAK punya grade lokal (RULES: "There is no local grade
of this competition: the server grades every entry"). `check`
kit membutuhkan bundle transkrip, yang baru dibuat tahap induk.
Karena itu gerbang tahap build adalah, berurutan:

1. `node --test tests/` → 100% lulus (4 file tes, termasuk render
   smoke stub-ctx di gates.test.js).
2. Dua run main.ts ke direktori temp di luar repo (pola
   mkdtempSync tes determinism; jangan membuat out-a/out-b di
   repo) → `diff -r` kosong; `dossier.json` ≤1,5 MiB. Tes
   determinism sudah menjalankan persis ini; langkah manual ini
   adalah cek silang kedua.
3. Run main.ts ke output ter-mount tmpfs (EBUSY) → sukses.
4. `diff vendor/makefun-game.ts <kit>/starter/vendor/makefun-game.ts`
   → kosong (vendor tak berubah).
5. Smoke test tanpa manusia: `node serve.ts --port 18080` lalu
   ambil `http://127.0.0.1:18080/` + tiap modul terdaftar
   (`/src/world.js`, `/src/memory.js`, `/src/puzzles.js`,
   `/src/dialogue.js`, `/src/inventory.js`, `/src/input.js`,
   `/src/render.js`, `/src/sound.js`, `/src/shots.js`,
   `/src/main.js`) → 200 semua, tanpa request keluar (server
   hanya melayani game/ dan menolak path di luarnya); walkthrough
   headless penuh di tes logic + render smoke adalah bukti game
   bisa dimainkan dan digambar ujung-ke-ujung tanpa input
   manusia.
6. Audit keamanan (§8 langkah 11) bersih.

`check --kit . --repo <repo> --transcripts <bundle>` 0 gagal
adalah gerbang tahap induk sesudah bundle, sebelum submit.

---

## 6. Judul v2 terkunci (spec-sheet)

Terkunci Sesi B (97 karakter, dihitung ulang dari string persis):

`VESSKAR NIGHT FERRY v2: 4 rooms + dawn, 20 verb hotspots, 8-step lamp chain, 2 NPC memory ledgers`

- Angka terkunci, diverifikasi ke artefak final sebelum commit
  (tes logic menegaskan keempatnya; sesi build juga mencetaknya
  dari kode untuk laporan §8 langkah 13):
  4 rooms = `ROOMS.length` (market, dock, lamp, store) + adegan
  dawn crossing; 20 verb hotspots = `listHotspots().length`
  (15 cerita/Enter + 5 walk, cara hitung sama dengan judul v1);
  8-step = `PUZZLE_STEPS.length`; 2 NPC memory ledgers =
  brannLedgerLines + sellaLedgerLines (Miso tidak dihitung).
- Bila hitungan final berbeda, judul diubah mengikuti artefak —
  tidak pernah sebaliknya (kejujuran faktual S).
- Judul yang sama persis menjadi H1 README.md dan `--title` saat
  submit tahap induk. Tag `v2` menandai iterasi (pola juara F1).

---

## 7. Risiko + mitigasi

- **Waktu R3 (cutoff 21:00 WIB 7 Des).** Sekarang ±15:10 WIB
  (Sesi B); jendela build+duel+submit ±5 jam 50 menit. Aturan
  blind rounds persis: ronde sebelum final mulai menilai saat
  semua entry yang diterima sebelum cutoff selesai grade, atau 15
  menit sesudah cutoff (mana lebih dulu), dan hanya menilai entry
  yang grade-nya selesai saat itu; entry yang diterima sebelum
  cutoff tetapi grade selesai sesudah penilaian mulai tidak punya
  hasil di ronde itu dan pertama dinilai ronde berikutnya. Karena
  Force_Last menghitung submit terbaru per cutoff, submit v2 yang
  grade-nya terlambat mengorbankan hasil R3 v1 juga. Mitigasi
  terkunci: build selesai + commit ≤ 18:30 WIB (checkpoint §8:
  tes merah ≤16:00, logika hijau ≤17:00, render+screenshot
  ≤18:00, gate+audit+commit ≤18:30); induk bundle+check+duel
  18:30–20:00; submit ≤ 20:00 WIB supaya grade selesai sebelum
  penilaian R3 mulai. Urutan potong bila build terlambat (tidak
  pernah memotong ledger/rantai/tes/cover): (1) lore opsional
  `sella-tide` + `praise`; (2) detail lapisan depan per ruang
  (pertahankan interior store + siluet + ledger); (3) varian pose
  Tam ending (pertahankan kehadiran Sella + verdict). Screenshot
  maks 2 putaran render (awal + satu putaran perbaikan
  font/ukuran). Bila R3 terlewat, v2 tetap disubmit sebelum
  deadline platform 03:00 WIB 8 Des dan pertama dinilai di ronde
  final. Sesi build tidak menunggu duel: commit dulu, induk yang
  mengejar cutoff.
- **Force_Last pick-swap.** Submit v2 langsung mengganti v1
  sebagai entry terhitung; v2 yang lebih lemah merugikan.
  Mitigasi: induk menjalankan duel S2 (harness proxy, prompt judge
  verbatim) dan hanya submit bila LOLOS (W>L); bila GAGAL, v1
  tetap pick dan v2 tidak disubmit. Sesi build tidak submit.
- **Transcript gate.** Risiko: baris baru tak authored (disalin
  dari rencana/script), giliran prosa <5, file direvisi <2 pesan,
  sesi mulai sebelum buka, bundle tanpa sesi v1. Mitigasi:
  strategi bundle §1.5 (sesi v1 wajib ikut; induk konfirmasi
  sebelum build); sesi build baru sesudah buka, write/edit tangan
  bertahap dengan narasi prosa tiap fase §8 (≥8 giliran berteks),
  memory.js+render.js ditulis lalu direvisi sungguhan sesudah
  bukti tes/shrink, rencana ini tanpa blok kode salinan, induk
  membundle semua sesi + --muse-usage dan menjalankan check 0
  gagal sebelum submit.
- **Dossier cap 160 KiB + outline pendek.** Teks sumber v2 target
  <90 KB (cap 163.840; anggaran outline tes 122.880); nama
  file/fungsi deskriptif supaya outline beberapa lusin baris tetap
  menunjukkan struktur (kriteria 5). Screenshot adalah bukti
  utama kriteria 1–2: ledger+toast+opsi vouch harus ada di cover,
  bukan hanya di kode.
- **Screenshot ≤256 KiB + terbaca dikecilkan.** JPEG 1280×720
  kualitas 82 (v1: 79–96 KiB); tes menjaga ≤215.040. Seni lebih
  kaya (lapisan+glow) bisa menaikkan ukuran: bila file >215.040,
  turunkan kualitas JPEG bertahap 78/74/70 (bukan resolusi)
  sampai lulus, lalu cek shrink cover 768×432 + sel 256×144
  ulang. Font minimum §3.3 ditegakkan cek visual sebelum commit.
- **Opsi dialog >3 / keyboard.** Main hanya menangani tombol 1–3;
  node builder memangkas ke maks 3 berprioritas dan tes
  menegaskan ≤3 untuk semua kombinasi flag kunci. Esc selalu
  menutup dialog (jalan keluar walau leave terpangkas).
- **Dead-end tersembunyi.** Bluff/lie/chit adalah state baru yang
  bisa mengunci pemain bila gerbang ditulis salah. Mitigasi: tes
  pemulihan dari state terburuk (§5.2) wajib lulus; bell tidak
  pernah mensyaratkan memori; setiap penolakan menyebut langkah
  berikutnya.
- **Save lama pemain.** Save v1 di localStorage pemain lama harus
  tetap termuat: restore menerima v1+v2, flag baru default false;
  tes migrasi §5.2. Shot mode tetap mengabaikan save.
- **EBUSY output grader.** main.ts tidak disentuh (sudah aman);
  run ter-mount §5.4 tetap dijalankan sebagai bukti.
- **Copy/identical image.** Semua screenshot dirender ulang dari
  artefak v2; tidak ada gambar v1 dipakai ulang; teks/art/nama
  semua ciptaan sendiri (Sella Rook baru; pola "will remember"
  adalah mekanisme genre, diwujudkan dengan kata-kata Vesskar).
- **Hosting top-10 CSP.** Game tidak memakai eval/Function/
  cookie/serviceWorker/script data: (ditegakkan tes gates);
  canvas + modul lokal saja, aman untuk makefun.gg bila masuk
  top-10.
- **Scope creep.** Satu ruang baru + satu NPC + satu item adalah
  batas v2; tidak ada ruang kelima, tidak ada ending keempat,
  tidak ada sistem fare berbayar sungguhan (chit adalah bukti
  naratif, bukan mata uang). Bila waktu menekan, yang dipotong
  adalah lore opsional (`sella-tide`, `praise`), tidak pernah
  ledger/rantai/tes.

---

## 8. Checklist langkah build berurutan (sesi build)

Satu tugas sampai tuntas, 1/1 sekuensial. Semua file ditulis
tangan via write/edit bertahap dengan narasi prosa (≥8 giliran
berteks, minimal satu per fase langkah 2–10); tidak ada cp
template, tidak ada script menulis file repo; daftar file di
bawah enumerasi satu-satu, bukan glob. Checkpoint waktu WIB:
langkah 2 ≤16:00, langkah 5 ≤17:00, langkah 8 ≤18:00, langkah 12
≤18:30. Bila checkpoint terlewat, terapkan urutan potong §7 dan
catat di laporan langkah 13.

1. **Siapkan sesi.** Sesi build baru (sesudah buka kompetisi);
   baca PLAN-v2.md ini + RULES.txt kit utuh; catat HEAD
   `eab34d4…` dan status bersih (`git status --porcelain` kosong
   selain PLAN-v2.md dari Sesi A/B — .gitignore repo hanya
   menutup PLAN.md, jadi PLAN-v2.md memang untracked sampai
   langkah 12). Konfirmasi ke induk: file transkrip sesi build
   v1 tersedia untuk bundle (§1.5); bila tidak, berhenti dan
   lapor. Cek `node --version` ≥22.18.
2. **Tes dulu (TDD merah).** Tulis `tests/memory.test.js` baru +
   perbarui `tests/logic.test.js`, `tests/gates.test.js`,
   `tests/determinism.test.js` sesuai §5. Jalankan
   `node --test tests/` → catat kegagalan yang diharapkan (fitur
   v2 belum ada: memory.test.js gagal module-not-found, tes lain
   gagal assertion), bukan kegagalan sintaks di file tes itu
   sendiri.
3. **State + memori.** Edit `game/src/world.js` (ROOMS 4, HOTSPOTS
   20, flags 25, snapshot v2, restore v1+v2) lalu tulis
   `game/src/memory.js` (recordMemory, memoryToastText,
   brannLedgerLines, sellaLedgerLines, brannTrust, sellaTrust,
   endingVariant). Jalankan tes memory+logic terkait state.
4. **Puzzle + dialog + inventaris.** Edit `game/src/puzzles.js`
   (8 langkah, stepHint, gerbang minyak, notebook→Sella,
   chit→Brann), `game/src/dialogue.js` (sellaDialogueFor, opsi
   berprioritas maks 3, act baru, verdict per variant),
   `game/src/inventory.js` (chit, notebook 8 langkah). Jalankan
   tes logic+memory sampai hijau untuk logika.
5. **Input + suara + main.** Edit `game/src/input.js` (kalimat
   Sella/chit/notebook/Enter), `game/src/sound.js`
   (playLedgerTone + urutan deklarasi), `game/src/main.js`
   (routing NPC §3.4: dialog hanya tanpa item terpilih, notebook
   terpilih klik pertama, klik opsi x≤800, suara ledger dari
   message.sound). Jalankan seluruh tes non-gate.
6. **Render seni.** Edit `game/src/render.js`: urutan deklarasi
   export-di-atas (§3.4), siluet diperbesar
   (drawTam/drawBrann/drawMiso), drawSella, lapisan+cahaya per
   ruang, drawChandlerStore, drawMemoryLedger, drawMemoryToast,
   panel dialog terkompresi + notebook dua kolom, ending per
   variant, plate 22px, label ≥17px. Edit `game/index.html`
   aria-label (§3.4). Jalankan render smoke (gates.test.js)
   sampai hijau. Revisi memory.js/render.js sekali lagi sesudah
   melihat hasil tes/shrink langkah 8 (revisi sungguhan dari
   bukti — memenuhi thinking_revised ≥2 pesan untuk file yang
   sama).
7. **Staging shot.** Edit `game/src/shots.js` (cover/store/lamp/
   ending §4, clockSec shot ditetapkan di awal staging) +
   `shots.json` (4 entri baru). Jalankan tes staging.
8. **Screenshot nyata.** `node serve.ts --port 18080`, render 4
   `?shot=` di browser viewport 1280×720 DPR 1 → tulis
   `screenshots/1-cover.jpg`, `screenshots/2-store.jpg`,
   `screenshots/3-lamp.jpg`, `screenshots/4-ending.jpg` JPEG
   kualitas 82 (§4); hapus `screenshots/3-market.jpg`
   (enumerasi eksplisit). Verifikasi ukuran+dimensi tiap file;
   glyph ✓/✗ bukan tofu; cek shrink cover 768×432 (karakter/
   plate/dialog/inventaris/ledger/toast terbaca) dan shot 2–4
   pada 256×144 (siluet/fokus terbaca); perbaiki font/plate/
   kualitas JPEG bila gagal, render ulang shot terkait (maks 2
   putaran render total).
9. **README + judul.** Perbarui `README.md`: H1 = judul §6 persis
   (angka diverifikasi: ROOMS.length, listHotspots().length,
   PUZZLE_STEPS.length, 2 ledger), How to play menyebut Sella,
   ledger, bluff/vouch/confess, 4 ruang; badge make.fun utuh.
10. **Tes penuh + gate lokal §5.5.** `node --test tests/` 100%
    lulus; main.ts dua run byte-identik; run output ter-mount
    tmpfs sukses; diff vendor kosong; smoke serve 200 semua
    modul. Perbaiki hanya lewat loop baca-error→analisis akar→
    perbaikan terkecil→verifikasi cek yang sama.
11. **Audit keamanan sebelum commit.** Jalankan
    `~/workspace/coding-agent/project-instructions/scripts/security-audit.sh`
    pada repo + grep manual pola key/token/password/private-key/
    seed + pastikan tidak ada `.env` tertrack dan `.gitignore`
    menutupinya; ulangi sampai bersih. Verifikasi
    `git status` hanya memuat file v2 terdaftar: `game/index.html`,
    `game/src/world.js`, `game/src/memory.js`,
    `game/src/puzzles.js`, `game/src/dialogue.js`,
    `game/src/inventory.js`, `game/src/input.js`,
    `game/src/render.js`, `game/src/sound.js`,
    `game/src/shots.js`, `game/src/main.js`, `tests/logic.test.js`,
    `tests/gates.test.js`, `tests/determinism.test.js`,
    `tests/memory.test.js`, `screenshots/1-cover.jpg`,
    `screenshots/2-store.jpg`, `screenshots/3-lamp.jpg`,
    `screenshots/4-ending.jpg`, `screenshots/3-market.jpg`
    (terhapus), `shots.json`, `README.md`, `PLAN-v2.md`.
12. **Commit v2 (satu commit di atas eab34d4) + push.** Pesan
    commit = judul §6. `git add` enumerasi file langkah 11 satu-
    satu (termasuk PLAN-v2.md eksplisit). Verifikasi
    `git log --oneline -3` menunjukkan commit v2 di atas
    `eab34d4` dan `git status --porcelain` kosong. Push commit
    v2 ke GitHub (guard helper gh: cek
    `git config --global credential.https://github.com.helper`,
    bila kosong `gh auth setup-git`, lalu `git ls-remote origin
    HEAD`; fallback `-c` bila perlu) supaya induk bisa submit
    commit itu; verifikasi SHA remote = SHA lokal. Push bukan
    submit: TANPA bundle, TANPA submit, TANPA duel.
13. **Laporan sesi build ke induk (list pendek).** SHA commit v2
    penuh; hasil tes (jumlah lulus/gagal + perintah); hasil gate
    lokal §5.5 satu-satu; ukuran 4 screenshot; angka judul
    terverifikasi (ruang/hotspot/langkah/ledger dari artefak);
    session id sesi build untuk bundle induk; catatan penyimpangan
    dari rencana ini bila ada (dengan alasan). Induk melanjutkan:
    bundle semua sesi → check 0 gagal → duel S2 → submit sebelum
    20:00 WIB (R3) → status --submission → laporan ke Aulia.

---

## 9. G6 FINAL-CRITERIA CHECKLIST (wajib — dinilai terhadap kriteria FINAL judge)

Kriteria verbatim dari instruksi judge RULES.txt (§1.4). Aturan
judge: "The first criterion on which the two entries differ
decides, unless a later one differs by much more." Judge melihat
contact sheet (cover 768×480 di atas, shot lain sel kecil di
bawah) + outline sumber beberapa lusin baris, maks 1.536 token.
Tiap kriteria di bawah menyebut bukti persisnya: screenshot mana
+ baris outline mana. Sesi build memeriksa checklist ini pada
artefak final SEBELUM commit (§8 langkah 10); satu pun "tidak"
pada kriteria 1–2 = perbaiki dulu, jangan commit.

**Kriteria 1 — "A complete point and click game, shown in
screenshots of the game itself: a painted scene with a character,
three hotspots that look usable, a dialogue line, and an
inventory strip with two objects in it."**
- Bukti cover `1-cover.jpg` (satu frame, semua elemen): adegan
  dock berlapis terlukis; karakter Tam besar + Brann besar
  berpipe berasap; ≥3 plate hotspot verb terbaca (`Read notice
  board`, `Take dried fish`, `Use ferry bell`, `Talk to Old
  Brann` aktif); baris dialog Brann + 3 opsi bernomor; strip
  inventaris 4 objek berikon+label (STRIKER/NOTEBOOK/OIL CAN
  EMPTY/CRANK).
- Bukti pendukung: `2-store.jpg` (ruang kedua + NPC kedua +
  dialog), `3-lamp.jpg` (puzzle lamp + item terpilih),
  `4-ending.jpg` (ending lengkap THE END).
- Bukti outline: `game/src/puzzles.js` PUZZLE_STEPS +
  applyPuzzleUse; `game/src/shots.js` stageShot (staging
  memainkan aturan nyata).
- Gagal bila: elemen mana pun hanya ada di shot non-cover, plate
  tertimpa toast, opsi dialog ketiga terpotong, inventaris <2
  objek terlihat.

**Kriteria 2 — "Fun and depth: puzzles solved from the story
rather than by combining everything with everything, an NPC who
remembers what you did, and a scene worth re-reading."**
- Bukti cover: panel MEMORY LEDGER dua kolom (Brann ✓ pipe,
  Sella ✗ bluff) + toast "BRANN WILL REMEMBER — PIPE RETURNED" +
  baris dialog Brann menyebut ledger Sella + opsi vouch — memori
  terlihat, bukan cuma diklaim.
- Bukti `2-store.jpg`: ledger Sella berubah (✓ OIL GRANTED / ✓
  ASKED HONEST / ✓ CHIT STAMPED) + toast grant + item CHIT —
  konsekuensi pilihan jujur terlihat.
- Bukti `4-ending.jpg`: verdict trusted + ringkasan "Brann:
  trusts · Sella: trusts" + Sella hadir berlentera — memori
  mengubah adegan akhir.
- Bukti outline: `game/src/memory.js` recordMemory +
  brannLedgerLines + sellaLedgerLines; `game/src/dialogue.js`
  brannDialogueFor + sellaDialogueFor; `game/src/puzzles.js`
  stepHint (rantai dari cerita: pipe→crank, notebook/jaminan→
  minyak, fish→Miso→drum, oil-first).
- Gagal bila: ledger/toast tidak terbaca di cover 768×432,
  rute minyak terasa combine-all (setiap penolakan wajib
  menyebut langkah cerita berikutnya), ending tidak berubah
  oleh memori.

**Kriteria 3 — "Feel and polish: walking and using that answer
at once, a cursor that says what answers back, and pacing that
never leaves you waiting."**
- Bukti cover + store + lamp: sentence line menyebut verb+objek
  persis di bawah fokus ("Talk to Old Brann", "Use oil can on
  spare oil drum", "Use oil can on harbor lamp"), plate aktif
  berbingkai amber, label STEP n/8 selalu terlihat.
- Bukti outline: `game/src/input.js` verbSentenceFor +
  hitTestHotspot; `game/src/main.js` bootGame (jalan 900px/dtk,
  double-click instant, Tab+Enter, tombol 1–3 — perilaku v1
  dipertahankan, toast tidak memblokir input).
- Gagal bila: sentence tidak cocok aksi klik (routing NPC §3.4
  wajib), dialog butuh >3 opsi, ada animasi menunggu.

**Kriteria 4 — "Look and originality: backgrounds drawn with a
clear focal point, characters who read by silhouette, and an art
voice of its own."**
- Bukti cover: titik fokus Brann+feri kanan, siluet Tam
  bertopi+staf diagonal vs Brann lebar berjanggut, palet
  teal/amber malam.
- Bukti `2-store.jpg`: interior hangat amber-cokelat kontras
  semua ruang luar, siluet Sella sanggul+buku di belakang
  counter, kerucut lampu ke counter sebagai fokus.
- Bukti `3-lamp.jpg`: lamp tengah berkolam amber sebagai fokus
  tunggal. Bukti `4-ending.jpg`: gradien dawn + tiga siluet di
  perahu/dermaga.
- Bukti outline: `game/src/render.js` drawScene +
  drawChandlerStore + drawMemoryLedger (seni kode canvas
  sendiri; nol aset eksternal; nama Vesskar/Sorn/Tam/Brann/
  Sella ciptaan sendiri).
- Gagal bila: siluet tidak terbaca pada sel 256×144, ruang
  tanpa fokus jelas, cahaya semua ruang sama.

**Kriteria 5 — "Structure: the outline shows the game's own
source split into files with one clear job each, named for what
they do."**
- Bukti outline (dossier order: index.html, lalu DFS import dari
  main.js): `game/index.html` canvas#game aria-label menyebut
  Sella+ledger; `game/src/main.js` bootGame; `game/src/world.js`
  ROOMS/HOTSPOTS/createWorldState; `game/src/puzzles.js`
  PUZZLE_STEPS/applyPuzzleUse/stepHint; `game/src/inventory.js`
  inventoryItems/examineItem; `game/src/memory.js`
  recordMemory/brannLedgerLines/sellaLedgerLines;
  `game/src/dialogue.js` brannDialogueFor/sellaDialogueFor;
  `game/src/render.js` drawScene/drawChandlerStore/
  drawMemoryLedger; `game/src/input.js` hitTestHotspot/
  verbSentenceFor; `game/src/sound.js` playLedgerTone;
  `game/src/shots.js` stageShot. Sepuluh file, satu job per
  file, nama menyatakan pekerjaan (ditegakkan tes outline §5.4).
- Gagal bila: file baru tanpa job tunggal jelas, deklarasi
  pertama file didominasi konstanta tak deskriptif, total teks
  sumber mendekati cap dossier 163.840.

## 10. CHECKLIST KEJUJURAN FAKTUAL + KETERBACAAN (wajib — Seri S)

Sesi build memeriksa satu-satu pada artefak final; kegagalan
mana pun menahan commit.

- [ ] Angka judul = artefak, dihitung dari kode: `ROOMS.length`
  = 4, `listHotspots().length` = 20, `PUZZLE_STEPS.length` = 8,
  ledger NPC = 2 (brannLedgerLines + sellaLedgerLines; Miso
  tidak dihitung). Judul §6 = H1 README = pesan commit.
- [ ] Screenshot = render nyata kode game sendiri: staging
  `?shot=` deterministik memainkan applyPuzzleUse/
  chooseDialogueOption/moveToRoom yang sama dengan pemain (room
  guard aktif); tanpa edit gambar/crop/komposit; viewport
  1280×720 DPR 1; JPEG kualitas bertahap hanya mengubah
  kompresi, bukan isi.
- [ ] Screenshot dan outline cocok: setiap elemen terlihat di
  screenshot punya kode di belakangnya (ledger ← memory.js,
  toast ← recordMemory, opsi vouch ← dialogue.js, CHIT ←
  inventory.js, store ← drawChandlerStore); tidak ada halaman/
  elemen tanpa kode.
- [ ] Tidak ada placeholder/kosong/rusak: tidak ada teks lorem,
  rect kosong, ikon hilang, glyph tofu (✓/✗ terverifikasi),
  panel kosong; notebook/dialog/ledger semua terisi pada
  keadaan yang menampilkannya.
- [ ] Teks terbaca saat dikecilkan: cover 768×432 — plate,
  sentence, dialog+opsi, ledger, toast, label inventaris
  terbaca; shot 2–4 pada 256×144 — siluet + fokus terbaca.
  Font minimum band adegan 17px, ledger 20px, opsi 21px.
- [ ] Tiap kontrol melakukan yang dikatakannya: plate verb =
  aksi applyPuzzleUse/dialog yang dieksekusi; sentence line =
  aksi klik (termasuk routing NPC §3.4 dan kalimat Show…);
  opsi dialog bernomor = act yang dijalankan tombol 1–3/klik
  (x ≤800); Tab+Enter mencapai hotspot+item yang sama dengan
  mouse; Esc menutup; M mute.
- [ ] Angka di dalam game jujur: STEP n/8 = prefix PUZZLE_STEPS
  sebenarnya; checklist notebook = done() sebenarnya; ledger =
  flag sebenarnya (ledger-book dibangun dari sellaLedgerLines);
  label oilcan FULL/EMPTY = oilFull; Steps 8/8 ending =
  hitungan PUZZLE_STEPS; waktu ending = clockSec permainan.
- [ ] Klaim README jujur: How to play menyebut 4 ruang, Sella,
  ledger, bluff/vouch/confess, kontrol notebook (klik pertama
  memilih, klik lagi membuka) sesuai perilaku main.js final.

## 11. TIE-BREAK CHECK S5 (wajib — Swiss + playoff top-40)

Final heat: 3 ronde Swiss + playoff top-40, tiap pasangan dua
panggilan judge (dua urutan), margin 1–5 menentukan skor game
0,6–1,0. Margin tipis dimenangkan frame terkuat + outline
terkuat. Sesi build memeriksa sebelum commit:

- [ ] Cover adalah frame terkuat dari empat shot: momen jaminan
  (bluff tercatat + vouch ditawarkan + pipe kembali) memuat
  bukti kriteria 1+2+3 sekaligus; bila shot lain terasa lebih
  kuat sebagai frame pertama, staging cover diperbaiki (bukan
  urutan nama diganti sembarangan — cover wajib memuat semua
  elemen kriteria 1).
- [ ] Contact sheet utuh terbaca sekilas: cover besar di atas
  menjawab "game lengkap + NPC mengingat" dalam satu pandangan;
  tiga sel bawah menunjukkan variasi nyata (interior hangat /
  lamp glow / dawn) bukan tiga frame mirip.
- [ ] Outline kuat untuk panggilan kedua (urutan terbalik):
  nama file/fungsi kriteria 5 terbaca tanpa screenshot —
  memory.js, sellaDialogueFor, drawChandlerStore,
  drawMemoryLedger muncul di deklarasi pertama file masing-
  masing (tes §5.4).
- [ ] Ukuran wajar: tiap screenshot ≤215.040 byte (gate
  262.144), dossier.json ≤1,5 MiB, teks sumber <90.000 byte —
  tidak ada byte terbuang yang menggeser outline keluar dari
  anggaran 1.536 token.
- [ ] Tidak ada elemen yang hanya menang di satu urutan label:
  kekuatan entry tidak bergantung posisi A/B (judge menilai dua
  urutan; artefak harus menang dari isi, bukan dari urutan
  screenshot di luar cover).

## 12. KEPUTUSAN SESI B (patch yang dibuat + risiko tersisa)

Patch Sesi B atas rencana Sesi A (alasan satu baris tiap patch):

- Bundle transkrip dikunci memuat sesi v1 + implikasi build
  (§1.5) — tanpa sesi v1 authored share runtuh.
- Room guard applyPuzzleUse + koreksi klaim v1 (§2.1, §3.2) —
  jalur tes/staging harus sama dengan jalur pemain.
- Routing NPC main.js + notebook bisa dipilih (§2.1, §3.4) —
  rute notebook→Sella dan chit→Brann sebelumnya tak terjangkau
  UI.
- Layout panel dialog terkompresi + batas klik x≤800 (§3.1) —
  layout v1 tumpang tindih/terpotong pada lebar sempit + 3 opsi.
- Toast dipindah ke plakat dasar adegan + teks persis tanpa ✦
  (§3.1) — posisi atas menimpa plate/wajah di cover.
- Prioritas ledger + definisi trust/endingVariant konsisten
  (§3.1) — varian lama saling bertentangan (trusts tetapi cold).
- Vouch pasca-grant + confess pasca-grant (§3.1) — bluff
  pasca-pipe sebelumnya terkunci permanen.
- Rect brann/store persis + urutan miso-sebelum-drum (§3.2) —
  siluet baru butuh rect baru; tumpang tindih butuh urutan.
- stepHint persis + layout notebook dua kolom persis (§3.2) —
  syarat trusted harus diajarkan, notebook 10 baris harus muat.
- Drum memasang sellaMet + ledger-book dari sellaLedgerLines
  (§3.1) — pertemuan lewat drum dan buku = cermin ledger UI.
- Save clamp + toast transient (§3.2) — angka raksasa tidak
  boleh merusak frame ending.
- Siluet bertanda tangan fungsi + urutan gambar store + pose
  ending + font label ≥17 (§3.3) — staging/art harus bisa
  dieksekusi tanpa menebak.
- Urutan deklarasi render/sound/memory untuk outline (§3.4) —
  judge hanya melihat deklarasi pertama tiap file.
- Staging per shot persis + store shot ditambah winch/drawer
  (§4) — label STEP 6/8 sebelumnya salah (akan membaca 3/8).
- Capture screenshot persis viewport/DPR/kualitas (§4) —
  screenshot harus render nyata tanpa edit dan ≤215.040.
- Tes diperkuat: matriks variant, room guard, render smoke
  stub-ctx, outline deklarasi-pertama, shots.json cocok (§5) —
  kegagalan render/outline harus ketahuan headless sebelum
  screenshot.
- Gate lokal memakai direktori temp luar repo (§5.5) — output
  run tidak mengotori git status.
- Checkpoint waktu + urutan potong (§7, §8) — build ≤18:30
  dengan pengorbanan yang tidak menyentuh misi kriteria 2+4.
- Tiga checklist wajib §9–§11 menggantikan stub G6 Sesi A —
  artefak dinilai terhadap kriteria FINAL + kejujuran + tie-
  break sebelum commit.

Risiko tersisa yang sesi build wajib waspadai:

- Judge melihat shot 2–4 sebagai sel ±256px: teks di sana tidak
  terbaca — semua bukti teks kriteria 1–2 harus hidup di cover;
  jangan memindahkan bukti penting ke shot lain.
- Glyph ✓/✗/·/— pada font canvas browser build bisa tofu:
  verifikasi resolusi penuh; fallback mark `+`/`x`/`-` sudah
  disiapkan (§3.1) tetapi menuntut render ulang + tes.
- Screenshot JPEG seni lebih kaya bisa melewati 215.040 byte:
  turunkan kualitas bertahap, jangan turunkan resolusi/font.
- Grade R3: submit v2 yang grade-nya selesai sesudah penilaian
  R3 mulai menghapus hasil R3 v1 juga (Force_Last per cutoff) —
  keputusan submit ≤20:00 milik induk sesudah duel S2 LOLOS;
  sesi build hanya menjamin commit ≤18:30.
- Duel S2 adalah proxy Gemini belum terkalibrasi: LOLOS adalah
  bukti proxy, bukan jaminan platform; sesi build tidak
  mengklaim kemenangan apa pun.
- Sesi v1 transkrip adalah ketergantungan bundle: bila induk
  tidak bisa menyediakannya, build berhenti di langkah 1 —
  jangan menulis kode dulu baru menyadari gate gagal.
- Docker tidak tersedia: sandbox simulation tetap clean-room
  substitute (§5.5) dan ditandai PENDING, tidak pernah "lulus
  Docker".
