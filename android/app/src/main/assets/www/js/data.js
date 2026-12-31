/* =====================================================================
   e-BimBa — Kurikulum Lengkap biMBA AIUEO (Pre-Sekolah / PAUD)
   Disusun mengacu pada struktur Kurikulum Baca, Tulis, & Matematika biMBA:
   HV-AIUEO, HV-BDG KMPSY, HV-JLN TRC, 4HVK, 4HVS, 5HVS, D-4HVK, D-4HVS,
   D-5HVS, 4HKS, HS-AIUEO, B-1A..B-2, T-1A..T-4, MB-123, MTK-1A..MTK-4A.
   Copyright (c) 2026 Dicky Rachmadi, S.Kom.
   ===================================================================== */

window.BIMBA_DATA = {
  AVATARS: ['🐣', '🐰', '🐻', '🐱', '🦊', '🐼', '🦁', '🐸', '🦄', '🐝', '🐬', '🐵'],

  MODULES: [
    {
      id: 'membaca',
      num: 1,
      title: 'Membaca',
      subtitle: 'HV-AIUEO, 4HVK, B-1A s/d B-2',
      icon: '📖',
      hasVoiceBadge: true,
      colorClass: 'mod-membaca',
      accent: '#E11D48',
      levels: [
        { id: 1, code: 'HV-AIUEO', title: 'Huruf Verbal AIUEO', desc: 'Kenali bunyi vokal A - I - U - E - O secara ceria', count: 5 },
        { id: 2, code: 'HV-BDG', title: 'HV-BDG KMPSY', desc: 'Huruf verbal konsonan B, D, G, K, M, P, S, Y', count: 8 },
        { id: 3, code: 'HV-JLN', title: 'HV-JLN TRC', desc: 'Huruf verbal konsonan J, L, N, T, R, C', count: 6 },
        { id: 4, code: '4HVK', title: '4 Huruf Kembar (4HVK)', desc: 'MA-MA, PA-PA, BO-BO, PI-PI, GI-GI, SU-SU', count: 8 },
        { id: 5, code: '4HVS', title: '4 Huruf Sederhana (4HVS)', desc: 'BO-LA, KU-DA, RO-TI, TO-PI, MA-TA, SA-PI', count: 8 },
        { id: 6, code: '5HVS', title: '5 Huruf Sederhana (5HVS)', desc: 'M-O-B-I-L, B-U-N-G-A, G-A-J-A-H, M-I-N-U-M', count: 8 },
        { id: 7, code: 'B-1A/B/C', title: 'Modul Baca 1A–1C (Suku Kata)', desc: 'Lembar simbol BA-BI-BU, CA-CI-CU, MA-MI-MU', count: 8 },
        { id: 8, code: 'B-2/4HKS', title: 'Modul Baca 2 & Kalimat (4HKS)', desc: 'Membaca kalimat utuh seperti MAMA BELI ROTI', count: 6 }
      ]
    },
    {
      id: 'menulis',
      num: 2,
      title: 'Menulis',
      subtitle: 'Mewarnai, T-1A, T-1B, T-2, T-4',
      icon: '✏️',
      colorClass: 'mod-menulis',
      accent: '#D97706',
      levels: [
        { id: 1, code: 'WARNA', title: 'Mewarnai & Mencoret Bebas', desc: 'Latihan motorik awal bebas dengan krayon pelangi', count: 4 },
        { id: 2, code: 'T-1A', title: 'Modul Tulis 1A (Garis & Pola)', desc: 'Garis lurus, tegak, miring, zig-zag, ombak', count: 6 },
        { id: 3, code: 'T-1B', title: 'Modul Tulis 1B (AIUEO & 1–5)', desc: 'Menebalkan huruf vokal AIUEO dan angka 1–5', count: 6 },
        { id: 4, code: 'T-2', title: 'Modul Tulis 2 (Konsonan & 6–10)', desc: 'Menebalkan BDG KMPSY, JLN TRC & angka 6–10', count: 8 },
        { id: 5, code: 'T-4', title: 'Modul Tulis 4 (Kata 4HVK/4HVS)', desc: 'Menebalkan kata MAMA, BOLA, BUKU, ROTI, KUDA', count: 6 }
      ]
    },
    {
      id: 'berhitung',
      num: 3,
      title: 'Berhitung',
      subtitle: 'MB-123, MTK-1A s/d MTK-4A',
      icon: '🔢',
      colorClass: 'mod-berhitung',
      accent: '#059669',
      levels: [
        { id: 1, code: 'MB-123', title: 'Membilang Angka 1 – 3', desc: 'Tahap persiapan mengenal & membilang 1, 2, 3', count: 6 },
        { id: 2, code: 'MTK-1A', title: 'Matematika 1A (Simbol 1–5)', desc: 'Membilang benda & mengenal simbol angka 1–5', count: 6 },
        { id: 3, code: 'MTK-1B', title: 'Matematika 1B (Simbol 1–10)', desc: 'Membilang benda & simbol angka 1–10', count: 6 },
        { id: 4, code: 'MTK-2A', title: 'Matematika 2A (Urutan 1–10)', desc: 'Melengkapi urutan angka yang hilang 1–10', count: 6 },
        { id: 5, code: 'MTK-2B', title: 'Matematika 2B (Bandingkan)', desc: 'Lebih kecil (<), sama (=), lebih besar (>)', count: 6 },
        { id: 6, code: 'MTK-3A', title: 'Matematika 3A (Lembar +1 s/d +3)', desc: 'Lembar kerja 6 baris penjumlahan mudah gaya biMBA', count: 2 },
        { id: 7, code: 'MTK-3B', title: 'Matematika 3B (Lembar 1–10)', desc: 'Lembar kerja 6 baris tambah-tambahan sampai 10', count: 2 },
        { id: 8, code: 'MTK-4A', title: 'Matematika 4A (Lembar Kerja + Pengurangan)', desc: 'Persis gaya MATEMATIKA 4A: 6 kotak soal + paraf!', count: 3 }
      ]
    },
    {
      id: 'mencocokan',
      num: 4,
      title: 'Mencocokan',
      subtitle: 'HS-AIUEO, B-1A/1B, MTK-1A..4A',
      icon: '🧩',
      colorClass: 'mod-mencocokan',
      accent: '#7C3AED',
      levels: [
        { id: 1, code: 'HS-AIUEO', title: 'Simbol Vokal AIUEO ↔ Gambar', desc: 'Tarik garis huruf vokal ke benda awalannya', count: 3 },
        { id: 2, code: 'B-1A', title: 'Modul Baca 1A (4HVK ↔ Gambar)', desc: 'Cocokkan PI-PI, GI-GI, SU-SU, BO-BO ke gambar', count: 3 },
        { id: 3, code: 'B-1B', title: 'Modul Baca 1B (4HVS ↔ Gambar)', desc: 'Cocokkan BO-LA, KU-DA, RO-TI, TO-PI ke gambar', count: 3 },
        { id: 4, code: 'MTK-1A/1B', title: 'Jumlah Benda ↔ Angka 1–10', desc: 'Tarik garis banyak gambar ke simbol angka', count: 3 },
        { id: 5, code: 'MTK-4A', title: 'Soal Hitungan ↔ Hasil Angka', desc: 'Cocokkan 1 + 2, 2 + 3, 3 + 1 dengan hasilnya', count: 3 },
        { id: 6, code: 'EVALUASI', title: 'Tantangan Campuran', desc: 'Gabungan bacaan & hitungan 4 pasang seru!', count: 3 }
      ]
    },
    {
      id: 'merangkai',
      num: 5,
      title: 'Merangkai & Dikte',
      subtitle: '4HVK, 4HVS, 5HVS, Dikte, 4HKS',
      icon: '🔤',
      colorClass: 'mod-merangkai',
      accent: '#EA580C',
      fullSpan: true,
      levels: [
        { id: 1, code: '4HVK', title: 'Susun 4HVK (Kata Kembar)', desc: 'Rangkai MA-MA, PA-PA, BO-BO, PI-PI, SU-SU', count: 6 },
        { id: 2, code: '4HVS', title: 'Susun 4HVS (2 Suku Kata)', desc: 'Rangkai BO-LA, BU-KU, KU-DA, RO-TI, TO-PI', count: 6 },
        { id: 3, code: '5HVS', title: 'Susun 5HVS (5 Huruf)', desc: 'Rangkai M-O-B-I-L, G-A-J-A-H, B-U-N-G-A', count: 6 },
        { id: 4, code: 'D-4HVK', title: 'Dikte Suara 4HVK', desc: 'Dengar suara Google & susun huruf kembar!', count: 6 },
        { id: 5, code: 'D-4HVS', title: 'Dikte Suara 4HVS', desc: 'Dengar suara Google & susun kata 4 huruf!', count: 6 },
        { id: 6, code: 'D-5HVS', title: 'Dikte Suara 5HVS', desc: 'Dengar suara Google & susun kata 5 huruf!', count: 5 },
        { id: 7, code: '4HKS', title: 'Kalimat Sederhana (4HKS)', desc: 'Rangkai kepingan kata jadi kalimat pendek!', count: 5 }
      ]
    }
  ],

  /* ---------- Level Recommendation by Age ---------- */
  recommendedLevel(age, moduleId) {
    const a = Number(age) || 4;
    if (a <= 3) return 1;
    if (a === 4) return 2;
    if (a === 5) return moduleId === 'berhitung' || moduleId === 'membaca' ? 4 : 3;
    return moduleId === 'berhitung' || moduleId === 'membaca' ? 6 : 4;
  },

  dailyTargetMinutes(age) {
    const a = Number(age) || 4;
    if (a <= 3) return 10;
    if (a === 4) return 15;
    if (a === 5) return 20;
    return 25;
  },

  /* ---------- Praise & Retry Phrases (personalized with {name}) ---------- */
  PRAISE_CORRECT: [
    'Wah, hebat sekali {name}! Jawabanmu benar!',
    'Keren banget {name}! Pintar sekali!',
    'Hore! Betul sekali {name}, lanjut ya!',
    'Luar biasa {name}! Kamu makin jago!',
    'Mantap {name}! Bintang untuk kamu!',
    'Pintar sekali anak hebat {name}! Tepuk tangan!'
  ],

  PRAISE_RETRY: [
    'Hampir tepat {name}, yuk coba sekali lagi ya!',
    'Tidak apa-apa {name}, kamu pasti bisa! Coba lagi yuk!',
    'Semangat {name}! Dengarkan baik-baik lalu coba lagi!'
  ],

  PRAISE_COMPLETE: [
    'Selamat {name}! Kamu berhasil menyelesaikan modul ini dengan sangat hebat!',
    'Hore! Tepuk tangan untuk {name}! Kamu anak rajin dan pintar!',
    'Luar biasa {name}! Bintang dan paraf spesial untuk kamu!'
  ],

  /* ---------- Kurikulum Baca Data ---------- */
  HV_AIUEO: [
    { ch: 'A', word: 'APEL', emoji: '🍎', phonetic: 'a', song: 'A, a, a, aku suka apel!' },
    { ch: 'I', word: 'IKAN', emoji: '🐟', phonetic: 'i', song: 'I, i, i, ikan berenang!' },
    { ch: 'U', word: 'ULAR', emoji: '🐍', phonetic: 'u', song: 'U, u, u, ular meliuk!' },
    { ch: 'E', word: 'ELANG', emoji: '🦅', phonetic: 'e', song: 'E, e, e, elang terbang tinggi!' },
    { ch: 'O', word: 'OBAT', emoji: '🍊', phonetic: 'o', song: 'O, o, o, ore bulat seperti O!' }
  ],

  HV_BDG: [
    { ch: 'B', word: 'BOLA', emoji: '⚽', phonetic: 'be' },
    { ch: 'D', word: 'DOMBA', emoji: '🐑', phonetic: 'de' },
    { ch: 'G', word: 'GAJAH', emoji: '🐘', phonetic: 'ge' },
    { ch: 'K', word: 'KUDA', emoji: '🐴', phonetic: 'ka' },
    { ch: 'M', word: 'MATA', emoji: '👀', phonetic: 'em' },
    { ch: 'P', word: 'PISANG', emoji: '🍌', phonetic: 'pe' },
    { ch: 'S', word: 'SUSU', emoji: '🥛', phonetic: 'es' },
    { ch: 'Y', word: 'YOYO', emoji: '🪀', phonetic: 'ye' }
  ],

  HV_JLN: [
    { ch: 'J', word: 'JERUK', emoji: '🍊', phonetic: 'je' },
    { ch: 'L', word: 'LEBAH', emoji: '🐝', phonetic: 'el' },
    { ch: 'N', word: 'NANAS', emoji: '🍍', phonetic: 'en' },
    { ch: 'T', word: 'TOPI', emoji: '🧢', phonetic: 'te' },
    { ch: 'R', word: 'ROTI', emoji: '🍞', phonetic: 'er' },
    { ch: 'C', word: 'CERI', emoji: '🍒', phonetic: 'ce' }
  ],

  WORDS_4HVK: [
    { word: 'MAMA', syllables: ['MA', 'MA'], spell: 'em a, ma. em a, ma. dibaca mama', emoji: '👩' },
    { word: 'PAPA', syllables: ['PA', 'PA'], spell: 'pe a, pa. pe a, pa. dibaca papa', emoji: '👨' },
    { word: 'BOBO', syllables: ['BO', 'BO'], spell: 'be o, bo. be o, bo. dibaca bobo', emoji: '😴' },
    { word: 'PIPI', syllables: ['PI', 'PI'], spell: 'pe i, pi. pe i, pi. dibaca pipi', emoji: '😊' },
    { word: 'GIGI', syllables: ['GI', 'GI'], spell: 'ge i, gi. ge i, gi. dibaca gigi', emoji: '😁' },
    { word: 'SUSU', syllables: ['SU', 'SU'], spell: 'es u, su. es u, su. dibaca susu', emoji: '🥛' },
    { word: 'KUKU', syllables: ['KU', 'KU'], spell: 'ka u, ku. ka u, ku. dibaca kuku', emoji: '💅' },
    { word: 'DADA', syllables: ['DA', 'DA'], spell: 'de a, da. de a, da. dibaca dada', emoji: '👋' }
  ],

  WORDS_4HVS: [
    { word: 'BOLA', syllables: ['BO', 'LA'], spell: 'be o, bo. el a, la. bola', emoji: '⚽' },
    { word: 'BUKU', syllables: ['BU', 'KU'], spell: 'be u, bu. ka u, ku. buku', emoji: '📘' },
    { word: 'KUDA', syllables: ['KU', 'DA'], spell: 'ka u, ku. de a, da. kuda', emoji: '🐴' },
    { word: 'ROTI', syllables: ['RO', 'TI'], spell: 'er o, ro. te i, ti. roti', emoji: '🍞' },
    { word: 'TOPI', syllables: ['TO', 'PI'], spell: 'te o, to. pe i, pi. topi', emoji: '🧢' },
    { word: 'MATA', syllables: ['MA', 'TA'], spell: 'em a, ma. te a, ta. mata', emoji: '👀' },
    { word: 'SAPI', syllables: ['SA', 'PI'], spell: 'es a, sa. pe i, pi. sapi', emoji: '🐄' },
    { word: 'BAJU', syllables: ['BA', 'JU'], spell: 'be a, ba. je u, ju. baju', emoji: '👕' },
    { word: 'MEJA', syllables: ['ME', 'JA'], spell: 'em e, me. je a, ja. meja', emoji: '🪑' },
    { word: 'RUSA', syllables: ['RU', 'SA'], spell: 'er u, ru. es a, sa. rusa', emoji: '🦌' }
  ],

  WORDS_5HVS: [
    { word: 'MOBIL', syllables: ['MO', 'BIL'], spell: 'em o, mo. be i el, bil. mobil', emoji: '🚗' },
    { word: 'GAJAH', syllables: ['GA', 'JAH'], spell: 'ge a, ga. je a ha, jah. gajah', emoji: '🐘' },
    { word: 'BUNGA', syllables: ['BU', 'NGA'], spell: 'be u, bu. eng a, nga. bunga', emoji: '🌸' },
    { word: 'BEBEK', syllables: ['BE', 'BEK'], spell: 'be e, be. be e ka, bek. bebek', emoji: '🦆' },
    { word: 'JERUK', syllables: ['JE', 'RUK'], spell: 'je e, je. er u ka, ruk. jeruk', emoji: '🍊' },
    { word: 'DONAT', syllables: ['DO', 'NAT'], spell: 'de o, do. en a te, nat. donat', emoji: '🍩' },
    { word: 'MINUM', syllables: ['MI', 'NUM'], spell: 'em i, mi. en u em, num. minum', emoji: '🥤' },
    { word: 'MAKAN', syllables: ['MA', 'KAN'], spell: 'em a, ma. ka a en, kan. makan', emoji: '🍽️' },
    { word: 'BALON', syllables: ['BA', 'LON'], spell: 'be a, ba. el o en, lon. balon', emoji: '🎈' },
    { word: 'IKAN', syllables: ['I', 'KAN'], spell: 'i. ka a en, kan. ikan', emoji: '🐟' }
  ],

  SYLLABLES: [
    { text: 'BA', parts: ['B', 'A'], spell: 'be a, ba', emoji: '🎈', sample: 'BALON' },
    { text: 'BI', parts: ['B', 'I'], spell: 'be i, bi', emoji: '⭐', sample: 'BINTANG' },
    { text: 'BU', parts: ['B', 'U'], spell: 'be u, bu', emoji: '📘', sample: 'BUKU' },
    { text: 'BO', parts: ['B', 'O'], spell: 'be o, bo', emoji: '⚽', sample: 'BOLA' },
    { text: 'CA', parts: ['C', 'A'], spell: 'ce a, ca', emoji: '🌶️', sample: 'CABAI' },
    { text: 'DA', parts: ['D', 'A'], spell: 'de a, da', emoji: '🎲', sample: 'DADU' },
    { text: 'KU', parts: ['K', 'U'], spell: 'ka u, ku', emoji: '🐴', sample: 'KUDA' },
    { text: 'MA', parts: ['M', 'A'], spell: 'em a, ma', emoji: '👩', sample: 'MAMA' },
    { text: 'PA', parts: ['P', 'A'], spell: 'pe a, pa', emoji: '👨', sample: 'PAPA' },
    { text: 'PI', parts: ['P', 'I'], spell: 'pe i, pi', emoji: '🍌', sample: 'PISANG' },
    { text: 'RO', parts: ['R', 'O'], spell: 'er o, ro', emoji: '🍞', sample: 'ROTI' },
    { text: 'SU', parts: ['S', 'U'], spell: 'es u, su', emoji: '🥛', sample: 'SUSU' },
    { text: 'TO', parts: ['T', 'O'], spell: 'te o, to', emoji: '🧢', sample: 'TOPI' }
  ],

  SENTENCES_4HKS: [
    { text: 'MAMA BELI ROTI', words: ['MAMA', 'BELI', 'ROTI'], emoji: '👩🍞' },
    { text: 'PAPA BACA BUKU', words: ['PAPA', 'BACA', 'BUKU'], emoji: '👨📘' },
    { text: 'RINA SUKA BOLA', words: ['RINA', 'SUKA', 'BOLA'], emoji: '👧⚽' },
    { text: 'BUDI BELI BAJU', words: ['BUDI', 'BELI', 'BAJU'], emoji: '👦👕' },
    { text: 'ADIK MINUM SUSU', words: ['ADIK', 'MINUM', 'SUSU'], emoji: '👶🥛' },
    { text: 'SAYA SUKA SAPI', words: ['SAYA', 'SUKA', 'SAPI'], emoji: '😊🐄' }
  ],

  /* ---------- Kurikulum Tulis biMBA Data ---------- */
  COLORING_TEMPLATES: [
    { id: 'sun', label: 'Matahari Ceria', emoji: '☀️', spoken: 'Warnai gambar matahari ceria sesukamu!', path: 'M50,24 A26,26 0 1,1 49.9,24 Z' },
    { id: 'house', label: 'Rumahku', emoji: '🏠', spoken: 'Warnai gambar rumahku dengan warna kesukaanmu!', path: 'M20,46 L50,18 L80,46 L80,82 L20,82 Z' },
    { id: 'heart', label: 'Hati Sayang', emoji: '❤️', spoken: 'Warnai bentuk hati dengan penuh cinta!', path: 'M50,82 C20,62 14,38 30,26 C40,18 50,28 50,34 C50,28 60,18 70,26 C86,38 80,62 50,82 Z' },
    { id: 'star', label: 'Bintang Juara', emoji: '⭐', spoken: 'Warnai bintang juara warna kuning atau pelangi!', path: 'M50,12 L61,38 L89,40 L67,58 L74,86 L50,71 L26,86 L33,58 L11,40 L39,38 Z' }
  ],

  TRACE_SHAPES: [
    { id: 'line-h', label: 'T-1A: Garis Tidur', spoken: 'Tarik garis lurus dari kiri ke kanan', emoji: '➡️', type: 'shape', path: 'M 16 50 L 84 50' },
    { id: 'line-v', label: 'T-1A: Garis Tegak', spoken: 'Tarik garis tegak dari atas ke bawah', emoji: '⬇️', type: 'shape', path: 'M 50 15 L 50 85' },
    { id: 'slant', label: 'T-1A: Garis Miring', spoken: 'Tarik garis miring seperti perosotan', emoji: '🛝', type: 'shape', path: 'M 20 20 L 80 80' },
    { id: 'zigzag', label: 'T-1A: Garis Zig-Zag', spoken: 'Ikuti garis zig-zag seperti gunung', emoji: '⛰️', type: 'shape', path: 'M 14 70 L 32 30 L 50 70 L 68 30 L 86 70' },
    { id: 'wave', label: 'T-1A: Garis Ombak', spoken: 'Ikuti garis ombak bergelombang', emoji: '🌊', type: 'shape', path: 'M 12 52 Q 25 22 38 52 T 64 52 T 88 52' },
    { id: 'circle', label: 'T-1A: Lingkaran', spoken: 'Buat bentuk lingkaran bulat', emoji: '⭕', type: 'shape', path: 'M 50 18 A 32 32 0 1 1 49.9 18 Z' }
  ],

  TRACE_T1B: [
    { text: 'A', emoji: '🍎', label: 'T-1B: Huruf A', spoken: 'Tebalkan huruf A untuk Apel' },
    { text: 'I', emoji: '🐟', label: 'T-1B: Huruf I', spoken: 'Tebalkan huruf I untuk Ikan' },
    { text: 'U', emoji: '🐍', label: 'T-1B: Huruf U', spoken: 'Tebalkan huruf U untuk Ular' },
    { text: 'E', emoji: '🦅', label: 'T-1B: Huruf E', spoken: 'Tebalkan huruf E untuk Elang' },
    { text: 'O', emoji: '🍊', label: 'T-1B: Huruf O', spoken: 'Tebalkan huruf O bulat' },
    { text: '1', emoji: '☝️', label: 'T-1B: Angka 1', spoken: 'Tebalkan angka satu' },
    { text: '2', emoji: '✌️', label: 'T-1B: Angka 2', spoken: 'Tebalkan angka dua' },
    { text: '3', emoji: '3️⃣', label: 'T-1B: Angka 3', spoken: 'Tebalkan angka tiga' },
    { text: '4', emoji: '🍀', label: 'T-1B: Angka 4', spoken: 'Tebalkan angka empat' },
    { text: '5', emoji: '✋', label: 'T-1B: Angka 5', spoken: 'Tebalkan angka lima' }
  ],

  TRACE_T2: [
    { text: 'B', emoji: '⚽', label: 'T-2: Huruf B', spoken: 'Tebalkan huruf B untuk Bola' },
    { text: 'D', emoji: '🐑', label: 'T-2: Huruf D', spoken: 'Tebalkan huruf D untuk Domba' },
    { text: 'G', emoji: '🐘', label: 'T-2: Huruf G', spoken: 'Tebalkan huruf G untuk Gajah' },
    { text: 'K', emoji: '🐴', label: 'T-2: Huruf K', spoken: 'Tebalkan huruf K untuk Kuda' },
    { text: 'M', emoji: '👩', label: 'T-2: Huruf M', spoken: 'Tebalkan huruf M untuk Mama' },
    { text: 'S', emoji: '🥛', label: 'T-2: Huruf S', spoken: 'Tebalkan huruf S untuk Susu' },
    { text: '6', emoji: '🎲', label: 'T-2: Angka 6', spoken: 'Tebalkan angka enam' },
    { text: '7', emoji: '🌈', label: 'T-2: Angka 7', spoken: 'Tebalkan angka tujuh' },
    { text: '8', emoji: '🎱', label: 'T-2: Angka 8', spoken: 'Tebalkan angka delapan' },
    { text: '9', emoji: '🎈', label: 'T-2: Angka 9', spoken: 'Tebalkan angka sembilan' },
    { text: '10', emoji: '🙌', label: 'T-2: Angka 10', spoken: 'Tebalkan angka sepuluh' }
  ],

  TRACE_T4: [
    { text: 'MAMA', emoji: '👩', label: 'T-4: Kata MAMA', spoken: 'Tebalkan kata Mama' },
    { text: 'PAPA', emoji: '👨', label: 'T-4: Kata PAPA', spoken: 'Tebalkan kata Papa' },
    { text: 'BOLA', emoji: '⚽', label: 'T-4: Kata BOLA', spoken: 'Tebalkan kata Bola' },
    { text: 'BUKU', emoji: '📘', label: 'T-4: Kata BUKU', spoken: 'Tebalkan kata Buku' },
    { text: 'ROTI', emoji: '🍞', label: 'T-4: Kata ROTI', spoken: 'Tebalkan kata Roti' },
    { text: 'KUDA', emoji: '🐴', label: 'T-4: Kata KUDA', spoken: 'Tebalkan kata Kuda' }
  ],

  /* ---------- Matematika Counting Objects ---------- */
  COUNT_OBJECTS: [
    { emoji: '🍎', name: 'apel' },
    { emoji: '🥒', name: 'timun' },
    { emoji: '⭐', name: 'bintang' },
    { emoji: '🦆', name: 'bebek' },
    { emoji: '🎈', name: 'balon' },
    { emoji: '🐟', name: 'ikan' },
    { emoji: '🍓', name: 'stroberi' },
    { emoji: '🌸', name: 'bunga' },
    { emoji: '🍪', name: 'kue' },
    { emoji: '🍌', name: 'pisang' }
  ],

  /* ---------- Badges ---------- */
  BADGES: [
    { id: 'first_star', icon: '🌟', name: 'Langkah Pertama', desc: 'Selesaikan 1 sesi', check: (s) => s.totalSessions >= 1 },
    { id: 'reader', icon: '📖', name: 'Jago Membaca', desc: 'Selesai modul Membaca', check: (s) => s.modSessions.membaca >= 1 },
    { id: 'writer', icon: '✏️', name: 'Seniman Cilik', desc: 'Selesai modul Menulis', check: (s) => s.modSessions.menulis >= 1 },
    { id: 'counter', icon: '🔢', name: 'Ahli Hitung', desc: 'Selesai Matematika', check: (s) => s.modSessions.berhitung >= 1 },
    { id: 'matcher', icon: '🧩', name: 'Detektif Gambar', desc: 'Selesai Mencocokan', check: (s) => s.modSessions.mencocokan >= 1 },
    { id: 'builder', icon: '🔤', name: 'Perangkai Kata', desc: 'Selesai Merangkai', check: (s) => s.modSessions.merangkai >= 1 },
    { id: 'streak_3', icon: '🔥', name: 'Rajin 3 Hari', desc: 'Belajar 3 hari beruntun', check: (s) => s.streak >= 3 },
    { id: 'stars_25', icon: '🏆', name: 'Kolektor Bintang', desc: 'Kumpulkan 25 bintang', check: (s) => s.totalStars >= 25 },
    { id: 'all_round', icon: '👑', name: 'Juara e-BimBa', desc: 'Coba semua 5 modul', check: (s) => Object.values(s.modSessions).every((v) => v >= 1) }
  ],

  /* ---------- Cute SVG Mascot "Bimbi" ---------- */
  mascotSVG(cls = 'mascot-svg') {
    return `
      <svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-label="Bimbi sahabat belajar">
        <defs>
          <linearGradient id="bimbiBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FCD34D"/>
            <stop offset="100%" stop-color="#F59E0B"/>
          </linearGradient>
        </defs>
        <polygon points="52,72 44,30 82,56" fill="#F59E0B" stroke="#D97706" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="148,72 156,30 118,56" fill="#F59E0B" stroke="#D97706" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="100" cy="106" r="66" fill="url(#bimbiBody)" stroke="#D97706" stroke-width="5"/>
        <ellipse cx="100" cy="134" rx="40" ry="32" fill="#FFFBEB"/>
        <ellipse cx="36" cy="122" rx="14" ry="26" transform="rotate(-18 36 122)" fill="#F59E0B" stroke="#D97706" stroke-width="4"/>
        <ellipse cx="164" cy="122" rx="14" ry="26" transform="rotate(18 164 122)" fill="#F59E0B" stroke="#D97706" stroke-width="4"/>
        <circle cx="76" cy="94" r="22" fill="#FFFFFF" stroke="#D97706" stroke-width="4"/>
        <circle cx="124" cy="94" r="22" fill="#FFFFFF" stroke="#D97706" stroke-width="4"/>
        <circle cx="78" cy="96" r="11" fill="#1E293B"/>
        <circle cx="122" cy="96" r="11" fill="#1E293B"/>
        <circle cx="73" cy="91" r="4" fill="#FFFFFF"/>
        <circle cx="117" cy="91" r="4" fill="#FFFFFF"/>
        <ellipse cx="56" cy="116" rx="10" ry="6" fill="#FB7185" opacity="0.7"/>
        <ellipse cx="144" cy="116" rx="10" ry="6" fill="#FB7185" opacity="0.7"/>
        <polygon points="90,104 110,104 100,120" fill="#EA580C" stroke="#C2410C" stroke-width="2" stroke-linejoin="round"/>
        <path d="M100 18 L104 30 L116 34 L104 38 L100 50 L96 38 L84 34 L96 30 Z" fill="#FEF08A" stroke="#F59E0B" stroke-width="2"/>
        <path d="M62 150 Q100 138 100 144 L100 176 Q80 172 62 180 Z" fill="#FFFFFF" stroke="#F43F5E" stroke-width="4" stroke-linejoin="round"/>
        <path d="M138 150 Q100 138 100 144 L100 176 Q120 172 138 180 Z" fill="#FFFFFF" stroke="#10B981" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="82" cy="178" rx="12" ry="6" fill="#EA580C"/>
        <ellipse cx="118" cy="178" rx="12" ry="6" fill="#EA580C"/>
      </svg>
    `;
  },

  pickRandom(arr, n = 1) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return n === 1 ? copy[0] : copy.slice(0, n);
  },

  shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
};
