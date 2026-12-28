export type FactStatus = 'untested' | 'lancar' | 'lambat' | 'salah';

export interface GradeInfo {
  grade: number;
  label: string;
  badge: string;
  recommended: boolean;
  demoAllowed: boolean;
  message: string;
  schoolRelevance: string;
}

export const GRADES: GradeInfo[] = [
  {
    grade: 1,
    label: 'Kelas 1',
    badge: 'Belum disarankan',
    recommended: false,
    demoAllowed: false,
    message:
      'Kelas 1 sebaiknya menguatkan penjumlahan dan pengurangan dulu. Program penjumlahan KidStack sedang disiapkan.',
    schoolRelevance: 'Fokus kelas 1 adalah mengenal bilangan, penjumlahan, dan pengurangan dasar.',
  },
  {
    grade: 2,
    label: 'Kelas 2',
    badge: 'Dengan pendampingan',
    recommended: false,
    demoAllowed: true,
    message:
      'Kelas 2 yang baru mengenal perkalian dasar tetap bisa mencoba dengan pendampingan langsung orang tua.',
    schoolRelevance: 'Fokus kelas 2 adalah kelancaran tambah-kurang sebelum masuk perkalian penuh.',
  },
  {
    grade: 3,
    label: 'Kelas 3',
    badge: 'Disarankan',
    recommended: true,
    demoAllowed: true,
    message:
      'Di kelas 3, perkalian 1–10 sedang dipelajari di sekolah. Ini waktu terbaik membangun refleks hitung cepat.',
    schoolRelevance:
      'Di kelas 3, perkalian 1–10 adalah fondasi utama yang langsung dipakai setiap hari di kelas.',
  },
  {
    grade: 4,
    label: 'Kelas 4',
    badge: 'Disarankan',
    recommended: true,
    demoAllowed: true,
    message:
      'Di kelas 4, perkalian dipakai untuk pembagian bersusun, faktor, kelipatan, dan perkalian 2 digit.',
    schoolRelevance:
      'Di kelas 4, perkalian dipakai untuk pembagian, faktor, dan perkalian bersusun.',
  },
  {
    grade: 5,
    label: 'Kelas 5',
    badge: 'Disarankan',
    recommended: true,
    demoAllowed: true,
    message:
      'Di kelas 5, perkalian jadi kunci utama menyederhanakan pecahan, mencari KPK, dan FPB tanpa tersendat.',
    schoolRelevance:
      'Di kelas 5, perkalian jadi kunci pecahan, KPK, dan FPB.',
  },
  {
    grade: 6,
    label: 'Kelas 6',
    badge: 'Penguatan',
    recommended: true,
    demoAllowed: true,
    message:
      'Di kelas 6, kelancaran perkalian menentukan kecepatan dan ketenangan anak saat mengerjakan soal TKA & ujian akhir.',
    schoolRelevance:
      'Di kelas 6, kelancaran perkalian menentukan kecepatan mengerjakan soal TKA.',
  },
];

// The exact 15 core multiplication facts after eliminating x1, x10, x2, x5, x9 and commutative duplicates
export const CORE_15_FACTS: Array<[number, number]> = [
  [3, 3],
  [3, 4],
  [3, 6],
  [3, 7],
  [3, 8],
  [4, 4],
  [4, 6],
  [4, 7],
  [4, 8],
  [6, 6],
  [6, 7],
  [6, 8],
  [7, 7],
  [7, 8],
  [8, 8],
];

export const CORE_15_SET = new Set(CORE_15_FACTS.map(([a, b]) => `${a}x${b}`));

export function getFactKey(a: number, b: number): string {
  return `${a}x${b}`;
}

export function getCanonicalKey(a: number, b: number): string {
  return a <= b ? `${a}x${b}` : `${b}x${a}`;
}

export function isCoreFact(a: number, b: number): boolean {
  return CORE_15_SET.has(getCanonicalKey(a, b));
}

export type EliminationStage = 'x1_x10' | 'x2_x5' | 'x9' | 'tukar_posisi' | 'core';

export function getEliminationStage(a: number, b: number): EliminationStage {
  if (a === 1 || b === 1 || a === 10 || b === 10) return 'x1_x10';
  if (a === 2 || b === 2 || a === 5 || b === 5) return 'x2_x5';
  if (a === 9 || b === 9) return 'x9';
  if (a > b) return 'tukar_posisi';
  return 'core';
}

export interface IslandModule {
  id: string;
  dayStart: number;
  dayEnd: number;
  daysLabel: string;
  name: string;
  subtitle: string;
  tricks: string[];
  targetFacts: Array<[number, number]>;
  bossFact: [number, number];
  bossName: string;
  bossTrickTitle: string;
  bossTrickBody: string;
  progressLabel: string;
  accentColor: string;
}

export const ISLAND_MODULES: IslandModule[] = [
  {
    id: 'basecamp-awal',
    dayStart: 1,
    dayEnd: 1,
    daysLabel: 'Hari 1',
    name: 'Basecamp Awal',
    subtitle: 'Pemetaan awal 10×10 + trik ×10, ×1 & Bos Angka pertama 7 × 8',
    tricks: ['×10 (tambah nol)', '×1 (angka cermin)', 'Trik 5-6-7-8 untuk 7 × 8'],
    targetFacts: [
      [1, 6], [1, 9], [10, 4], [10, 7], [10, 8], [1, 7], [7, 8],
    ],
    bossFact: [7, 8],
    bossName: 'Kapten 56',
    bossTrickTitle: 'Trik Berurutan 5-6-7-8',
    bossTrickBody: 'Tulis angka berurutan 5, 6, 7, 8 → 56 = 7 × 8. Sekali paham polanya, langsung nempel di kepala!',
    progressLabel: '36/100 kotak tuntas',
    accentColor: '#2563EB',
  },
  {
    id: 'zona-roket',
    dayStart: 2,
    dayEnd: 7,
    daysLabel: 'Hari 2–7',
    name: 'Zona Roket Kilat',
    subtitle: 'Kuasai ×2, ×5, Trik Tukar Posisi, dan Trik Pola ×9',
    tricks: ['×2 (lipat dua)', '×5 (setengah dari ×10)', 'Tukar Posisi (a×b = b×a)', '×9 (pola kurang 1)'],
    targetFacts: [
      [2, 6], [2, 8], [5, 6], [5, 7], [5, 8], [9, 4], [9, 7], [9, 8],
    ],
    bossFact: [9, 7],
    bossName: 'Robot 63',
    bossTrickTitle: 'Trik ×9 (Kurang 1, Pasangan 9)',
    bossTrickBody: '7 − 1 = 6 (puluhan). Berapa + 6 = 9? Jawabannya 3 (satuan). Jadi 9 × 7 = 63!',
    progressLabel: '75/100 kotak tuntas',
    accentColor: '#0EA5E9',
  },
  {
    id: 'arena-3-4',
    dayStart: 8,
    dayEnd: 14,
    daysLabel: 'Hari 8–14',
    name: 'Arena ×3 & ×4',
    subtitle: 'Selesaikan 9 dari 15 fakta inti dengan strategi lipat & tambah',
    tricks: ['×3 = (×2) + 1 kelompok', '×4 = lipat dua lalu lipat lagi', 'Kuadrat 3×3 & 4×4'],
    targetFacts: [
      [3, 3], [3, 4], [3, 6], [3, 7], [3, 8], [4, 4], [4, 6], [4, 7], [4, 8],
    ],
    bossFact: [4, 7],
    bossName: 'Komandan 28',
    bossTrickTitle: 'Trik Lipat Dua Kali',
    bossTrickBody: '4 × 7 = (2 × 7) dilipat lagi → 14 + 14 = 28. Cepat tanpa hitung jari!',
    progressLabel: '9/15 fakta inti lancar',
    accentColor: '#10B981',
  },
  {
    id: 'arena-6-8',
    dayStart: 15,
    dayEnd: 21,
    daysLabel: 'Hari 15–21',
    name: 'Arena ×6 & ×8',
    subtitle: 'Taklukkan perkalian besar yang paling sering bikin anak ragu',
    tricks: ['×6 = (×5) + 1 kelompok', '×8 = lipat tiga kali', 'Ulangi 7 × 8 sampai refleks'],
    targetFacts: [
      [6, 6], [6, 7], [6, 8], [7, 8], [8, 8],
    ],
    bossFact: [6, 7],
    bossName: 'Komet 42',
    bossTrickTitle: 'Trik Lima-Plus-Satu',
    bossTrickBody: '6 × 7 = (5 × 7) + 7 = 35 + 7 = 42. Langsung ketemu dalam 2 detik!',
    progressLabel: '14/15 fakta inti lancar',
    accentColor: '#F59E0B',
  },
  {
    id: 'markas-bos',
    dayStart: 22,
    dayEnd: 28,
    daysLabel: 'Hari 22–28',
    name: 'Markas Bos Angka',
    subtitle: 'Fokus 7 × 7, 8 × 8, dan fakta terlambat milik anak secara adaptif',
    tricks: ['Patokan 7 × 7 = 49', 'Kuadrat 8 × 8 = 64', 'Latihan adaptif fakta terlambat'],
    targetFacts: [
      [7, 7], [7, 8], [8, 8], [6, 8], [6, 7], [4, 8], [3, 8],
    ],
    bossFact: [7, 7],
    bossName: 'Raja 49',
    bossTrickTitle: 'Trik Patokan 7 × 7',
    bossTrickBody: '7 × 7 tepat satu angka di bawah 50 → 49! Ingat patokan: 7 × 7 = 49.',
    progressLabel: '15/15 fakta inti lancar',
    accentColor: '#F43F5E',
  },
  {
    id: 'piala-juara',
    dayStart: 29,
    dayEnd: 30,
    daysLabel: 'Hari 29–30',
    name: 'Piala Juara',
    subtitle: 'Ujian campur 100 fakta + perbandingan Hari ke-0 vs ke-30 + Sertifikat',
    tricks: ['Campuran refleks ≤ 3 detik', 'Verifikasi 3 hari lancar', 'Terbitkan Sertifikat Juara'],
    targetFacts: [
      [3, 7], [4, 8], [6, 7], [6, 8], [7, 7], [7, 8], [8, 8], [9, 6], [4, 7], [3, 8],
    ],
    bossFact: [8, 8],
    bossName: 'Penjaga 64',
    bossTrickTitle: 'Ujian Akhir Otomatisasi',
    bossTrickBody: '8 × 8 = 64. Jawab di bawah 3 detik untuk membuktikan seluruh Peta 10×10 sudah hijau!',
    progressLabel: '100/100 + Sertifikat',
    accentColor: '#6366F1',
  },
];

export interface TrickCard {
  id: string;
  number: number;
  title: string;
  tag: string;
  formula: string;
  example: string;
  steps: string[];
  color: string;
}

export const TRICK_CARDS: TrickCard[] = [
  {
    id: 't1',
    number: 1,
    title: 'Trik ×1 (Cermin)',
    tag: 'Hari 1',
    formula: 'n × 1 = n',
    example: '7 × 1 = 7',
    steps: ['Angka apa pun dikali 1 hasilnya tetap angka itu sendiri.', 'Langsung bereskan 19 kotak dari peta!'],
    color: 'blue',
  },
  {
    id: 't2',
    number: 2,
    title: 'Trik ×10 (Tambah Nol)',
    tag: 'Hari 1',
    formula: 'n × 10 = n0',
    example: '8 × 10 = 80',
    steps: ['Cukup tempelkan angka 0 di belakang bilangan.', 'Misal 6 × 10 → tulis 6 lalu 0 = 60.'],
    color: 'blue',
  },
  {
    id: 't3',
    number: 3,
    title: 'Trik Tukar Posisi',
    tag: 'Hari 2',
    formula: 'a × b = b × a',
    example: '8 × 7 = 7 × 8 = 56',
    steps: ['Urutan perkalian boleh ditukar tanpa mengubah hasil.', 'Hafal satu arah saja, separuh tabel langsung beres!'],
    color: 'indigo',
  },
  {
    id: 't4',
    number: 4,
    title: 'Trik ×2 (Lipat Dua)',
    tag: 'Hari 3',
    formula: 'n × 2 = n + n',
    example: '7 × 2 = 7 + 7 = 14',
    steps: ['Kali 2 artinya menjumlahkan angka dengan dirinya sendiri.', 'Cepat karena anak sudah lancar penjumlahan kembar.'],
    color: 'sky',
  },
  {
    id: 't5',
    number: 5,
    title: 'Trik ×5 (Setengah ×10)',
    tag: 'Hari 4',
    formula: 'n × 5 = (n × 10) ÷ 2',
    example: '6 × 5 = 60 ÷ 2 = 30',
    steps: ['Angka genap: bagi 2 lalu tambah 0 (8×5 → 40).', 'Angka ganjil: hasil selalu berakhiran 5 (7×5 → 35).'],
    color: 'teal',
  },
  {
    id: 't6',
    number: 6,
    title: 'Trik ×9 (Pola Kurang 1)',
    tag: 'Hari 5–7',
    formula: 'Puluhan = n−1, Satuan = 9−Puluhan',
    example: '9 × 7 = 63 (6 + 3 = 9)',
    steps: ['Turunkan angka pengali 1 tingkat (7 → 6).', 'Cari pasangan supaya jumlah digitnya 9 (6 + 3 = 9) → 63.'],
    color: 'emerald',
  },
  {
    id: 't7',
    number: 7,
    title: 'Trik ×3 (Lipat + 1)',
    tag: 'Hari 8–10',
    formula: 'n × 3 = (n × 2) + n',
    example: '7 × 3 = 14 + 7 = 21',
    steps: ['Lipat dua dulu angkanya (7 × 2 = 14).', 'Lalu tambahkan satu kali lagi (+ 7 = 21).'],
    color: 'emerald',
  },
  {
    id: 't8',
    number: 8,
    title: 'Trik ×4 (Lipat Dua Kali)',
    tag: 'Hari 11–14',
    formula: 'n × 4 = (n × 2) × 2',
    example: '6 × 4 = 12 → 24',
    steps: ['Lipat dua sekali (6 → 12).', 'Lipat dua sekali lagi (12 → 24). Selesai!'],
    color: 'amber',
  },
  {
    id: 't9',
    number: 9,
    title: 'Trik ×6 (Lima + Satu)',
    tag: 'Hari 15–17',
    formula: 'n × 6 = (n × 5) + n',
    example: '6 × 7 = 35 + 7 = 42',
    steps: ['Mulai dari ×5 yang sudah lancar (5 × 7 = 35).', 'Tambahkan satu kelompok lagi (+ 7 = 42).'],
    color: 'amber',
  },
  {
    id: 't10',
    number: 10,
    title: 'Trik ×8 (Lipat 3 Kali)',
    tag: 'Hari 18–21',
    formula: 'n × 8 = ((n × 2) × 2) × 2',
    example: '6 × 8 = 12 → 24 → 48',
    steps: ['Lompat 3 kali lipat dua: 6 → 12 → 24 → 48.', 'Untuk 8 × 8: 8 → 16 → 32 → 64.'],
    color: 'rose',
  },
  {
    id: 't11',
    number: 11,
    title: 'Trik 5-6-7-8 (Bos 7 × 8)',
    tag: 'Fakta Tersulit',
    formula: '56 = 7 × 8',
    example: '5, 6, 7, 8 → 56 = 7 × 8',
    steps: ['Ucapkan berurutan: lima, enam, tujuh, delapan.', 'Dua angka pertama (56) adalah hasil dari dua angka terakhir (7 × 8).'],
    color: 'rose',
  },
  {
    id: 't12',
    number: 12,
    title: 'Trik Patokan Kuadrat',
    tag: 'Hari 22–28',
    formula: '6×6=36 · 7×7=49 · 8×8=64',
    example: '7 × 7 = 49 (tepat di bawah 50)',
    steps: ['Ingat 3 patokan kuadrat: 36, 49, 64.', 'Gunakan sebagai jangkar untuk soal di sekitarnya.'],
    color: 'indigo',
  },
];

export interface WordProblem {
  id: string;
  grade: number;
  topic: string;
  question: string;
  a: number;
  b: number;
  answer: number;
  unit: string;
  trickUsed: string;
  explanation: string;
}

export const WORD_PROBLEMS: WordProblem[] = [
  {
    id: 'wp1',
    grade: 3,
    topic: 'Kehidupan Sehari-hari',
    question: 'Ibu membeli 7 kotak donat untuk acara kelas. Setiap kotak berisi 8 donat. Berapa jumlah seluruh donat yang dibeli Ibu?',
    a: 7,
    b: 8,
    answer: 56,
    unit: 'donat',
    trickUsed: 'Trik 5-6-7-8',
    explanation: '7 × 8 → ingat urutan 5, 6, 7, 8 sehingga 56 = 7 × 8. Total ada 56 donat.',
  },
  {
    id: 'wp2',
    grade: 3,
    topic: 'Alat Tulis',
    question: 'Di toko buku ada 6 pak pensil warna. Setiap pak berisi 7 batang pensil. Berapa batang pensil seluruhnya?',
    a: 6,
    b: 7,
    answer: 42,
    unit: 'batang',
    trickUsed: 'Trik ×6 = (×5) + 1',
    explanation: '5 × 7 = 35, lalu tambah 7 lagi → 35 + 7 = 42 batang pensil.',
  },
  {
    id: 'wp3',
    grade: 4,
    topic: 'Barisan & Kursi',
    question: 'Aula sekolah menata kursi menjadi 8 baris rapi. Setiap baris terdiri dari 8 kursi. Berapa total kursi di aula?',
    a: 8,
    b: 8,
    answer: 64,
    unit: 'kursi',
    trickUsed: 'Trik Kuadrat / Lipat 3 Kali',
    explanation: '8 × 8 = 64 (8 → 16 → 32 → 64). Total 64 kursi.',
  },
  {
    id: 'wp4',
    grade: 4,
    topic: 'Faktor & Kemasan',
    question: 'Pak Budi memanen 9 keranjang jeruk. Tiap keranjang berisi 7 kg jeruk. Berapa kilogram jeruk yang dipanen Pak Budi?',
    a: 9,
    b: 7,
    answer: 63,
    unit: 'kg',
    trickUsed: 'Trik ×9 (Kurang 1, Pasangan 9)',
    explanation: '7 − 1 = 6 (puluhan), pasangan 6 menuju 9 adalah 3 → 63 kg.',
  },
  {
    id: 'wp5',
    grade: 5,
    topic: 'Kelipatan & Jadwal',
    question: 'Raka berlatih renang 4 hari dalam seminggu, masing-masing 7 putaran kolam. Berapa total putaran renang Raka dalam seminggu?',
    a: 4,
    b: 7,
    answer: 28,
    unit: 'putaran',
    trickUsed: 'Trik ×4 (Lipat Dua Kali)',
    explanation: '7 dilipat jadi 14, dilipat lagi jadi 28 putaran.',
  },
  {
    id: 'wp6',
    grade: 5,
    topic: 'Persiapan Pecahan & KPK',
    question: 'Sebuah kebun ditanami 6 baris pohon mangga. Setiap baris ada 8 pohon. Berapa jumlah seluruh pohon mangga di kebun itu?',
    a: 6,
    b: 8,
    answer: 48,
    unit: 'pohon',
    trickUsed: 'Trik ×6 = (×5) + 1',
    explanation: '5 × 8 = 40, ditambah 8 lagi → 48 pohon.',
  },
  {
    id: 'wp7',
    grade: 6,
    topic: 'Persiapan TKA SD',
    question: 'Tim pramuka menyiapkan 7 tenda. Setiap tenda dapat menampung 7 siswa. Berapa siswa yang bisa ditampung seluruh tenda?',
    a: 7,
    b: 7,
    answer: 49,
    unit: 'siswa',
    trickUsed: 'Trik Patokan 7 × 7',
    explanation: '7 × 7 tepat satu angka di bawah 50 → 49 siswa.',
  },
  {
    id: 'wp8',
    grade: 6,
    topic: 'Persiapan TKA SD',
    question: 'Sebuah percetakan mencetak 4 tumpuk buku modul. Setiap tumpuk berisi 9 eksemplar. Berapa eksemplar yang dicetak?',
    a: 4,
    b: 9,
    answer: 36,
    unit: 'eksemplar',
    trickUsed: 'Trik ×9 (Kurang 1, Pasangan 9)',
    explanation: '4 − 1 = 3 (puluhan), pasangan 3 menuju 9 adalah 6 → 36 eksemplar.',
  },
];

export const PARENT_GUIDE_SECTIONS = [
  {
    id: 'wrong-answer',
    title: 'Saat Anak Salah Menjawab (Skrip Anti-Marah)',
    badge: 'Skrip Harian',
    dontSay: '"Masa gini aja gak bisa? Kemarin kan sudah diajarin!"',
    doSay: '"Oke, 7 × 8 tadi belum ketemu. Coba kita pakai trik 5-6-7-8 bareng-bareng. 56 = 7 × 8. Yuk coba lagi 1 kali."',
    why: 'Nada marah memicu hormon stres dan memblokir memori kerja anak. Koreksi tenang dalam 3 detik membuat otak langsung merekam pasangan angka yang benar.',
  },
  {
    id: 'ten-min-rule',
    title: 'Aturan Emas 10 Menit (Berhenti Sebelum Bosan)',
    badge: 'Rutinitas',
    dontSay: '"Sebelum hafal semua sampai 10, belum boleh main!"',
    doSay: '"Hari ini 10 menit sudah beres dan 1 Bos Angka berhasil dikalahkan! Besok kita lanjut 10 menit lagi ya."',
    why: 'Otak anak mengonsolidasikan hafalan saat tidur (spaced repetition). 10 menit × 30 hari jauh lebih efektif daripada 2 jam maraton dalam 1 hari.',
  },
  {
    id: 'homework-bridge',
    title: 'Menghubungkan ke PR Sekolah & Pembagian',
    badge: 'Aplikasi Sekolah',
    dontSay: '"Hitung pakai jari aja dulu biar cepat selesai PR-nya."',
    doSay: '"Lihat soal 56 ÷ 7. Ingat Kapten 56 (7 × 8)? Nah, pasangannya pasti 8!"',
    why: 'Saat anak melihat perkalian mempermudah PR pembagian dan pecahan, motivasi internalnya langsung melonjak.',
  },
];

export const RESEARCH_CITATIONS = [
  {
    title: 'Strategi Dulu, Baru Kecepatan',
    citation: 'Woodward (2006) — Journal of Learning Disabilities',
    summary: 'Anak yang diajarkan strategi mental lebih dulu sebelum latihan berwaktu menunjukkan peningkatan kelancaran jauh lebih tinggi dibanding hafalan buta.',
  },
  {
    title: 'Incremental Rehearsal (2–4 Fakta Baru)',
    citation: 'Burns et al. (2016) — School Psychology Review',
    summary: 'Menyelipkan hanya 2–4 fakta baru di antara fakta yang sudah dikuasai mencegah beban kognitif berlebih dan mempercepat retensi jangka panjang.',
  },
  {
    title: 'Active Recall (Ketik Jawaban, Bukan Pilihan Ganda)',
    citation: 'Karpicke et al. (2016) & Zaslofsky et al.',
    summary: 'Mengetik jawaban langsung memaksa otak menarik memori secara aktif (retrieval practice), jauh lebih kuat daripada menebak pilihan A/B/C/D.',
  },
  {
    title: 'Kelancaran Perkalian = Kunci Pecahan & Ujian',
    citation: 'Resnick et al. (2016) — Developmental Psychology',
    summary: 'Otomatisasi fakta perkalian di kelas 3–4 secara langsung memprediksi keberhasilan materi pecahan, KPK/FPB, dan soal penalaran di kelas 5–6.',
  },
];
