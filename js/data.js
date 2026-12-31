/* =====================================================================
   e-BimBa — Curriculum Data (Pre-Sekolah / PAUD Indonesia)
   5 Metode Pembelajaran x 4 Level + Bank Pujian + Lencana Prestasi
   ===================================================================== */

window.BIMBA_DATA = {
  AVATARS: ['🐣', '🐰', '🐻', '🐱', '🦊', '🐼', '🦁', '🐸', '🦄', '🐝', '🐬', '🐵'],

  MODULES: [
    {
      id: 'membaca',
      num: 1,
      title: 'Membaca',
      subtitle: 'Aktifkan Voice Google',
      icon: '📖',
      hasVoiceBadge: true,
      colorClass: 'mod-membaca',
      accent: '#E11D48',
      levels: [
        { id: 1, title: 'Huruf A – Z', desc: 'Kenali huruf besar & kecil dengan suara', count: 8 },
        { id: 2, title: 'Suku Kata BA-BI-BU', desc: 'Latihan mengeja suku kata terbuka', count: 8 },
        { id: 3, title: 'Kata 2 Suku Kata', desc: 'Membaca kata benda sehari-hari', count: 8 },
        { id: 4, title: 'Kalimat Pendek Ceria', desc: 'Membaca kalimat utuh penuh semangat', count: 6 }
      ]
    },
    {
      id: 'menulis',
      num: 2,
      title: 'Menulis',
      subtitle: 'Tebalkan garis & huruf',
      icon: '✏️',
      colorClass: 'mod-menulis',
      accent: '#D97706',
      levels: [
        { id: 1, title: 'Garis & Bentuk Dasar', desc: 'Melatih motorik halus tangan anak', count: 5 },
        { id: 2, title: 'Huruf Vokal & Abjad', desc: 'Menebalkan huruf A, B, C, sampai O', count: 6 },
        { id: 3, title: 'Angka 1 – 10', desc: 'Menebalkan angka dengan rapi', count: 6 },
        { id: 4, title: 'Kata Pendek', desc: 'Menebalkan kata seperti IBU & BOLA', count: 5 }
      ]
    },
    {
      id: 'berhitung',
      num: 3,
      title: 'Berhitung',
      subtitle: 'Hitung benda & angka',
      icon: '🔢',
      colorClass: 'mod-berhitung',
      accent: '#059669',
      levels: [
        { id: 1, title: 'Hitung Benda 1 – 10', desc: 'Tap benda sambil menghitung bersuara', count: 6 },
        { id: 2, title: 'Penjumlahan Mudah', desc: 'Tambah-tambahan bergambar (1 – 10)', count: 6 },
        { id: 3, title: 'Pengurangan Ceria', desc: 'Belajar mengurang dengan visual seru', count: 6 },
        { id: 4, title: 'Bandingkan & Angka 20', desc: 'Lebih banyak, sedikit, dan urutan angka', count: 6 }
      ]
    },
    {
      id: 'mencocokan',
      num: 4,
      title: 'Mencocokan',
      subtitle: 'Gambar, baca & hitung',
      icon: '🧩',
      colorClass: 'mod-mencocokan',
      accent: '#7C3AED',
      levels: [
        { id: 1, title: 'Gambar & Kata', desc: 'Cocokkan benda dengan tulisannya', count: 3 },
        { id: 2, title: 'Gambar & Suku Kata', desc: 'Temukan awalan suku kata yang pas', count: 3 },
        { id: 3, title: 'Gambar & Hitungan', desc: 'Cocokkan jumlah gambar dengan angka', count: 3 },
        { id: 4, title: 'Tantangan Campuran', desc: 'Gabungan bacaan dan berhitung!', count: 3 }
      ]
    },
    {
      id: 'merangkai',
      num: 5,
      title: 'Merangkai Kata',
      subtitle: 'Susun balok huruf seru',
      icon: '🔤',
      colorClass: 'mod-merangkai',
      accent: '#EA580C',
      fullSpan: true,
      levels: [
        { id: 1, title: 'Lengkapi 1 Huruf', desc: 'Isi satu huruf yang hilang pada kata', count: 6 },
        { id: 2, title: 'Susun Suku Kata', desc: 'Rangkai 2 suku kata menjadi kata utuh', count: 6 },
        { id: 3, title: 'Rangkai Kata 3–4 Huruf', desc: 'Susun balok huruf acak dengan benar', count: 6 },
        { id: 4, title: 'Kata Panjang 5–7 Huruf', desc: 'Tantangan menyusun kata lebih panjang', count: 5 }
      ]
    }
  ],

  /* ---------- Level Recommendation by Age ---------- */
  recommendedLevel(age) {
    const a = Number(age) || 4;
    if (a <= 3) return 1;
    if (a === 4) return 2;
    if (a === 5) return 3;
    return 4;
  },

  dailyTargetMinutes(age) {
    const a = Number(age) || 4;
    if (a <= 3) return 10;
    if (a === 4) return 15;
    if (a === 5) return 20;
    return 25;
  },

  /* ---------- Praise Phrases (personalized with {name}) ---------- */
  PRAISE_CORRECT: [
    'Wah, hebat sekali {name}! Jawabanmu benar!',
    'Keren banget {name}! Pintar sekali!',
    'Hore! Betul sekali {name}, lanjut ya!',
    'Luar biasa {name}! Kamu makin jago!',
    'Mantap {name}! Bintang untuk kamu!',
    'Pintar sekali anak hebat {name}! Yuk lanjut!'
  ],

  PRAISE_RETRY: [
    'Hampir tepat {name}, yuk coba sekali lagi ya!',
    'Tidak apa-apa {name}, kamu pasti bisa! Coba lagi yuk!',
    'Semangat {name}! Dengarkan petunjuknya lalu coba lagi!'
  ],

  PRAISE_COMPLETE: [
    'Selamat {name}! Kamu berhasil menyelesaikan level ini dengan sangat hebat!',
    'Hore! Tepuk tangan untuk {name}! Kamu anak yang rajin dan pintar!',
    'Wah, keren sekali {name}! Semakin semangat belajar bermain di e-BimBa ya!'
  ],

  /* ---------- Module 1: Membaca Data ---------- */
  LETTERS: [
    { ch: 'A', word: 'APEL', emoji: '🍎', phonetic: 'a' },
    { ch: 'B', word: 'BOLA', emoji: '⚽', phonetic: 'be' },
    { ch: 'C', word: 'CERI', emoji: '🍒', phonetic: 'ce' },
    { ch: 'D', word: 'DOMBA', emoji: '🐑', phonetic: 'de' },
    { ch: 'E', word: 'ELANG', emoji: '🦅', phonetic: 'e' },
    { ch: 'F', word: 'FOTO', emoji: '📷', phonetic: 'ef' },
    { ch: 'G', word: 'GAJAH', emoji: '🐘', phonetic: 'ge' },
    { ch: 'H', word: 'HUJAN', emoji: '🌧️', phonetic: 'ha' },
    { ch: 'I', word: 'IKAN', emoji: '🐟', phonetic: 'i' },
    { ch: 'J', word: 'JERUK', emoji: '🍊', phonetic: 'je' },
    { ch: 'K', word: 'KUCING', emoji: '🐱', phonetic: 'ka' },
    { ch: 'L', word: 'LEBAH', emoji: '🐝', phonetic: 'el' },
    { ch: 'M', word: 'MOBIL', emoji: '🚗', phonetic: 'em' },
    { ch: 'N', word: 'NANAS', emoji: '🍍', phonetic: 'en' },
    { ch: 'O', word: 'OBAT', emoji: '💊', phonetic: 'o' },
    { ch: 'P', word: 'PISANG', emoji: '🍌', phonetic: 'pe' },
    { ch: 'Q', word: 'QURAN', emoji: '📖', phonetic: 'ki' },
    { ch: 'R', word: 'ROTI', emoji: '🍞', phonetic: 'er' },
    { ch: 'S', word: 'SUSU', emoji: '🥛', phonetic: 'es' },
    { ch: 'T', word: 'TOPI', emoji: '🧢', phonetic: 'te' },
    { ch: 'U', word: 'ULAR', emoji: '🐍', phonetic: 'u' },
    { ch: 'V', word: 'VAS', emoji: '🏺', phonetic: 've' },
    { ch: 'W', word: 'WORTEL', emoji: '🥕', phonetic: 'we' },
    { ch: 'X', word: 'XILOFON', emoji: '🎼', phonetic: 'eks' },
    { ch: 'Y', word: 'YOYO', emoji: '🪀', phonetic: 'ye' },
    { ch: 'Z', word: 'ZEBRA', emoji: '🦓', phonetic: 'zet' }
  ],

  SYLLABLES: [
    { text: 'BA', parts: ['B', 'A'], spell: 'be a, ba', emoji: '🎈', sample: 'BALON' },
    { text: 'BI', parts: ['B', 'I'], spell: 'be i, bi', emoji: '⭐', sample: 'BINTANG' },
    { text: 'BU', parts: ['B', 'U'], spell: 'be u, bu', emoji: '📚', sample: 'BUKU' },
    { text: 'BE', parts: ['B', 'E'], spell: 'be e, be', emoji: '🦆', sample: 'BEBEK' },
    { text: 'BO', parts: ['B', 'O'], spell: 'be o, bo', emoji: '⚽', sample: 'BOLA' },
    { text: 'CA', parts: ['C', 'A'], spell: 'ce a, ca', emoji: '🌶️', sample: 'CABAI' },
    { text: 'CU', parts: ['C', 'U'], spell: 'ce u, cu', emoji: '🦑', sample: 'CUMI' },
    { text: 'DA', parts: ['D', 'A'], spell: 'de a, da', emoji: '🎲', sample: 'DADU' },
    { text: 'DO', parts: ['D', 'O'], spell: 'de o, do', emoji: '🍩', sample: 'DONAT' },
    { text: 'GA', parts: ['G', 'A'], spell: 'ge a, ga', emoji: '🐘', sample: 'GAJAH' },
    { text: 'KU', parts: ['K', 'U'], spell: 'ka u, ku', emoji: '🐴', sample: 'KUDA' },
    { text: 'MA', parts: ['M', 'A'], spell: 'em a, ma', emoji: '👀', sample: 'MATA' },
    { text: 'PA', parts: ['P', 'A'], spell: 'pe a, pa', emoji: '☂️', sample: 'PAYUNG' },
    { text: 'PI', parts: ['P', 'I'], spell: 'pe i, pi', emoji: '🍌', sample: 'PISANG' },
    { text: 'RO', parts: ['R', 'O'], spell: 'er o, ro', emoji: '🍞', sample: 'ROTI' },
    { text: 'SU', parts: ['S', 'U'], spell: 'es u, su', emoji: '🥛', sample: 'SUSU' },
    { text: 'TO', parts: ['T', 'O'], spell: 'te o, to', emoji: '🧢', sample: 'TOPI' }
  ],

  SIMPLE_WORDS: [
    { word: 'BUKU', syllables: ['BU', 'KU'], emoji: '📘' },
    { word: 'BOLA', syllables: ['BO', 'LA'], emoji: '⚽' },
    { word: 'MATA', syllables: ['MA', 'TA'], emoji: '👀' },
    { word: 'ROTI', syllables: ['RO', 'TI'], emoji: '🍞' },
    { word: 'SUSU', syllables: ['SU', 'SU'], emoji: '🥛' },
    { word: 'TOPI', syllables: ['TO', 'PI'], emoji: '🧢' },
    { word: 'KUDA', syllables: ['KU', 'DA'], emoji: '🐴' },
    { word: 'SAPI', syllables: ['SA', 'PI'], emoji: '🐄' },
    { word: 'IKAN', syllables: ['I', 'KAN'], emoji: '🐟' },
    { word: 'APEL', syllables: ['A', 'PEL'], emoji: '🍎' },
    { word: 'GIGI', syllables: ['GI', 'GI'], emoji: '😁' },
    { word: 'MEJA', syllables: ['ME', 'JA'], emoji: '🪑' },
    { word: 'RUSA', syllables: ['RU', 'SA'], emoji: '🦌' },
    { word: 'PAKU', syllables: ['PA', 'KU'], emoji: '🔩' }
  ],

  SENTENCES: [
    { text: 'INI BUKU BUDI', emoji: '📘👦' },
    { text: 'SAYA SUKA APEL', emoji: '😊🍎' },
    { text: 'BOLA RINA BARU', emoji: '⚽👧' },
    { text: 'IBU BELI ROTI', emoji: '👩🍞' },
    { text: 'ADIK MINUM SUSU', emoji: '👶🥛' },
    { text: 'KUCING LUCU TIDUR', emoji: '🐱💤' },
    { text: 'AYAH BACA KORAN', emoji: '👨📰' },
    { text: 'BURUNG TERBANG TINGGI', emoji: '🐦☁️' }
  ],

  /* ---------- Module 2: Menulis Guides ---------- */
  TRACE_SHAPES: [
    { id: 'line-h', label: 'Garis Lurus', spoken: 'Tarik garis lurus dari kiri ke kanan', emoji: '➡️', type: 'shape', path: 'M 18 50 L 82 50' },
    { id: 'line-v', label: 'Garis Tegak', spoken: 'Tarik garis tegak dari atas ke bawah', emoji: '⬇️', type: 'shape', path: 'M 50 16 L 50 84' },
    { id: 'zigzag', label: 'Garis Zig-Zag', spoken: 'Ikuti garis zig-zag seperti gunung', emoji: '⛰️', type: 'shape', path: 'M 14 70 L 32 30 L 50 70 L 68 30 L 86 70' },
    { id: 'wave', label: 'Garis Ombak', spoken: 'Ikuti garis ombak yang bergelombang', emoji: '🌊', type: 'shape', path: 'M 12 52 Q 25 22 38 52 T 64 52 T 88 52' },
    { id: 'circle', label: 'Lingkaran', spoken: 'Buat bentuk lingkaran bulat', emoji: '⭕', type: 'shape', path: 'M 50 18 A 32 32 0 1 1 49.9 18 Z' },
    { id: 'triangle', label: 'Segitiga', spoken: 'Tebalkan bentuk segitiga', emoji: '🔺', type: 'shape', path: 'M 50 18 L 82 78 L 18 78 Z' }
  ],

  TRACE_LETTERS: [
    { text: 'A', emoji: '🍎', label: 'Huruf A', spoken: 'Ayo tebalkan huruf A untuk Apel' },
    { text: 'B', emoji: '⚽', label: 'Huruf B', spoken: 'Ayo tebalkan huruf B untuk Bola' },
    { text: 'C', emoji: '🍒', label: 'Huruf C', spoken: 'Ayo tebalkan huruf C untuk Ceri' },
    { text: 'D', emoji: '🐑', label: 'Huruf D', spoken: 'Ayo tebalkan huruf D untuk Domba' },
    { text: 'E', emoji: '🦅', label: 'Huruf E', spoken: 'Ayo tebalkan huruf E untuk Elang' },
    { text: 'I', emoji: '🐟', label: 'Huruf I', spoken: 'Ayo tebalkan huruf I untuk Ikan' },
    { text: 'U', emoji: '🐍', label: 'Huruf U', spoken: 'Ayo tebalkan huruf U untuk Ular' },
    { text: 'O', emoji: '🍊', label: 'Huruf O', spoken: 'Ayo tebalkan huruf O bulat' },
    { text: 'M', emoji: '🚗', label: 'Huruf M', spoken: 'Ayo tebalkan huruf M untuk Mobil' },
    { text: 'S', emoji: '🥛', label: 'Huruf S', spoken: 'Ayo tebalkan huruf S untuk Susu' }
  ],

  TRACE_NUMBERS: [
    { text: '1', emoji: '☝️', label: 'Angka 1', spoken: 'Ayo tebalkan angka satu' },
    { text: '2', emoji: '✌️', label: 'Angka 2', spoken: 'Ayo tebalkan angka dua' },
    { text: '3', emoji: '3️⃣', label: 'Angka 3', spoken: 'Ayo tebalkan angka tiga' },
    { text: '4', emoji: '🍀', label: 'Angka 4', spoken: 'Ayo tebalkan angka empat' },
    { text: '5', emoji: '✋', label: 'Angka 5', spoken: 'Ayo tebalkan angka lima' },
    { text: '6', emoji: '🎲', label: 'Angka 6', spoken: 'Ayo tebalkan angka enam' },
    { text: '7', emoji: '🌈', label: 'Angka 7', spoken: 'Ayo tebalkan angka tujuh' },
    { text: '8', emoji: '🎱', label: 'Angka 8', spoken: 'Ayo tebalkan angka delapan' },
    { text: '9', emoji: '🎈', label: 'Angka 9', spoken: 'Ayo tebalkan angka sembilan' },
    { text: '10', emoji: '🙌', label: 'Angka 10', spoken: 'Ayo tebalkan angka sepuluh' }
  ],

  TRACE_WORDS: [
    { text: 'IBU', emoji: '👩', label: 'Kata IBU', spoken: 'Ayo tebalkan kata Ibu' },
    { text: 'AYAH', emoji: '👨', label: 'Kata AYAH', spoken: 'Ayo tebalkan kata Ayah' },
    { text: 'BOLA', emoji: '⚽', label: 'Kata BOLA', spoken: 'Ayo tebalkan kata Bola' },
    { text: 'APEL', emoji: '🍎', label: 'Kata APEL', spoken: 'Ayo tebalkan kata Apel' },
    { text: 'BUKU', emoji: '📘', label: 'Kata BUKU', spoken: 'Ayo tebalkan kata Buku' }
  ],

  /* ---------- Module 3: Counting Objects ---------- */
  COUNT_OBJECTS: [
    { emoji: '🍎', name: 'apel' },
    { emoji: '⭐', name: 'bintang' },
    { emoji: '🦆', name: 'bebek' },
    { emoji: '🎈', name: 'balon' },
    { emoji: '🐟', name: 'ikan' },
    { emoji: '🍓', name: 'stroberi' },
    { emoji: '🌸', name: 'bunga' },
    { emoji: '🍪', name: 'kue' },
    { emoji: '🚗', name: 'mobil' },
    { emoji: '🦋', name: 'kupu-kupu' }
  ],

  /* ---------- Module 4: Matching Items ---------- */
  MATCH_READ: [
    { id: 'apel', emoji: '🍎', word: 'APEL', syl: 'A -', label: 'Apel' },
    { id: 'bola', emoji: '⚽', word: 'BOLA', syl: 'BO -', label: 'Bola' },
    { id: 'kucing', emoji: '🐱', word: 'KUCING', syl: 'KU -', label: 'Kucing' },
    { id: 'ikan', emoji: '🐟', word: 'IKAN', syl: 'I -', label: 'Ikan' },
    { id: 'pisang', emoji: '🍌', word: 'PISANG', syl: 'PI -', label: 'Pisang' },
    { id: 'mobil', emoji: '🚗', word: 'MOBIL', syl: 'MO -', label: 'Mobil' },
    { id: 'roti', emoji: '🍞', word: 'ROTI', syl: 'RO -', label: 'Roti' },
    { id: 'susu', emoji: '🥛', word: 'SUSU', syl: 'SU -', label: 'Susu' },
    { id: 'topi', emoji: '🧢', word: 'TOPI', syl: 'TO -', label: 'Topi' },
    { id: 'gajah', emoji: '🐘', word: 'GAJAH', syl: 'GA -', label: 'Gajah' },
    { id: 'jeruk', emoji: '🍊', word: 'JERUK', syl: 'JE -', label: 'Jeruk' },
    { id: 'bebek', emoji: '🦆', word: 'BEBEK', syl: 'BE -', label: 'Bebek' },
    { id: 'bunga', emoji: '🌸', word: 'BUNGA', syl: 'BU -', label: 'Bunga' },
    { id: 'donat', emoji: '🍩', word: 'DONAT', syl: 'DO -', label: 'Donat' }
  ],

  /* ---------- Module 5: Merangkai Huruf / Kata ---------- */
  WORD_BUILD: {
    1: [ // Fill 1 missing letter
      { word: 'APEL', emoji: '🍎', missingIdx: 0 },
      { word: 'BOLA', emoji: '⚽', missingIdx: 2 },
      { word: 'IKAN', emoji: '🐟', missingIdx: 0 },
      { word: 'MATA', emoji: '👀', missingIdx: 1 },
      { word: 'ROTI', emoji: '🍞', missingIdx: 3 },
      { word: 'SUSU', emoji: '🥛', missingIdx: 0 },
      { word: 'TOPI', emoji: '🧢', missingIdx: 1 },
      { word: 'BUKU', emoji: '📘', missingIdx: 2 }
    ],
    2: [ // Arrange 2 syllables
      { word: 'BOLA', parts: ['BO', 'LA'], emoji: '⚽' },
      { word: 'BUKU', parts: ['BU', 'KU'], emoji: '📘' },
      { word: 'MATA', parts: ['MA', 'TA'], emoji: '👀' },
      { word: 'KUDA', parts: ['KU', 'DA'], emoji: '🐴' },
      { word: 'ROTI', parts: ['RO', 'TI'], emoji: '🍞' },
      { word: 'SAPI', parts: ['SA', 'PI'], emoji: '🐄' },
      { word: 'TOPI', parts: ['TO', 'PI'], emoji: '🧢' },
      { word: 'SUSU', parts: ['SU', 'SU'], emoji: '🥛' },
      { word: 'APEL', parts: ['A', 'PEL'], emoji: '🍎' },
      { word: 'IKAN', parts: ['I', 'KAN'], emoji: '🐟' }
    ],
    3: [ // Scramble 3-4 letter words
      { word: 'IBU', emoji: '👩' },
      { word: 'KUE', emoji: '🍰' },
      { word: 'TAS', emoji: '🎒' },
      { word: 'KUDA', emoji: '🐴' },
      { word: 'BOLA', emoji: '⚽' },
      { word: 'ROTI', emoji: '🍞' },
      { word: 'IKAN', emoji: '🐟' },
      { word: 'APEL', emoji: '🍎' },
      { word: 'SAPI', emoji: '🐄' },
      { word: 'RUSA', emoji: '🦌' }
    ],
    4: [ // Longer words 5-7 letters
      { word: 'GAJAH', emoji: '🐘' },
      { word: 'BUNGA', emoji: '🌸' },
      { word: 'MOBIL', emoji: '🚗' },
      { word: 'DONAT', emoji: '🍩' },
      { word: 'JERUK', emoji: '🍊' },
      { word: 'BEBEK', emoji: '🦆' },
      { word: 'PISANG', emoji: '🍌' },
      { word: 'KUCING', emoji: '🐱' },
      { word: 'WORTEL', emoji: '🥕' },
      { word: 'PELANGI', emoji: '🌈' }
    ]
  },

  /* ---------- Achievement Badges ---------- */
  BADGES: [
    { id: 'first_star', icon: '🌟', name: 'Langkah Pertama', desc: 'Selesaikan 1 sesi', check: (s) => s.totalSessions >= 1 },
    { id: 'reader', icon: '📖', name: 'Jago Membaca', desc: 'Selesai level Membaca', check: (s) => s.modSessions.membaca >= 1 },
    { id: 'writer', icon: '✏️', name: 'Seniman Cilik', desc: 'Selesai level Menulis', check: (s) => s.modSessions.menulis >= 1 },
    { id: 'counter', icon: '🔢', name: 'Ahli Hitung', desc: 'Selesai level Berhitung', check: (s) => s.modSessions.berhitung >= 1 },
    { id: 'matcher', icon: '🧩', name: 'Detektif Gambar', desc: 'Selesai Mencocokan', check: (s) => s.modSessions.mencocokan >= 1 },
    { id: 'builder', icon: '🔤', name: 'Perangkai Kata', desc: 'Selesai Merangkai', check: (s) => s.modSessions.merangkai >= 1 },
    { id: 'streak_3', icon: '🔥', name: 'Rajin 3 Hari', desc: 'Belajar 3 hari beruntun', check: (s) => s.streak >= 3 },
    { id: 'stars_20', icon: '🏆', name: 'Kolektor Bintang', desc: 'Kumpulkan 20 bintang', check: (s) => s.totalStars >= 20 },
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
        <!-- Ears -->
        <polygon points="52,72 44,30 82,56" fill="#F59E0B" stroke="#D97706" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="148,72 156,30 118,56" fill="#F59E0B" stroke="#D97706" stroke-width="5" stroke-linejoin="round"/>
        <!-- Body -->
        <circle cx="100" cy="106" r="66" fill="url(#bimbiBody)" stroke="#D97706" stroke-width="5"/>
        <!-- Belly -->
        <ellipse cx="100" cy="134" rx="40" ry="32" fill="#FFFBEB"/>
        <!-- Wings -->
        <ellipse cx="36" cy="122" rx="14" ry="26" transform="rotate(-18 36 122)" fill="#F59E0B" stroke="#D97706" stroke-width="4"/>
        <ellipse cx="164" cy="122" rx="14" ry="26" transform="rotate(18 164 122)" fill="#F59E0B" stroke="#D97706" stroke-width="4"/>
        <!-- Eyes -->
        <circle cx="76" cy="94" r="22" fill="#FFFFFF" stroke="#D97706" stroke-width="4"/>
        <circle cx="124" cy="94" r="22" fill="#FFFFFF" stroke="#D97706" stroke-width="4"/>
        <circle cx="78" cy="96" r="11" fill="#1E293B"/>
        <circle cx="122" cy="96" r="11" fill="#1E293B"/>
        <circle cx="73" cy="91" r="4" fill="#FFFFFF"/>
        <circle cx="117" cy="91" r="4" fill="#FFFFFF"/>
        <!-- Cheeks -->
        <ellipse cx="56" cy="116" rx="10" ry="6" fill="#FB7185" opacity="0.7"/>
        <ellipse cx="144" cy="116" rx="10" ry="6" fill="#FB7185" opacity="0.7"/>
        <!-- Beak -->
        <polygon points="90,104 110,104 100,120" fill="#EA580C" stroke="#C2410C" stroke-width="2" stroke-linejoin="round"/>
        <!-- Graduation / Star Sparkle -->
        <path d="M100 18 L104 30 L116 34 L104 38 L100 50 L96 38 L84 34 L96 30 Z" fill="#FEF08A" stroke="#F59E0B" stroke-width="2"/>
        <!-- Book -->
        <path d="M62 150 Q100 138 100 144 L100 176 Q80 172 62 180 Z" fill="#FFFFFF" stroke="#F43F5E" stroke-width="4" stroke-linejoin="round"/>
        <path d="M138 150 Q100 138 100 144 L100 176 Q120 172 138 180 Z" fill="#FFFFFF" stroke="#10B981" stroke-width="4" stroke-linejoin="round"/>
        <!-- Feet -->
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
