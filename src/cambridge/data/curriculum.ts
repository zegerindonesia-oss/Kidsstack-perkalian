export type StageId = 'EY' | 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6';

export type StrandId = 'number' | 'geometry' | 'statistics';

export type GeneratorKind =
  | 'ey_count_5'
  | 'ey_count_10'
  | 'ey_compare'
  | 'ey_shapes'
  | 'ey_patterns'
  | 'ey_add_5'
  | 'ey_sub_5'
  | 'ey_size'
  | 's1_count_20'
  | 's1_place_value'
  | 's1_add_20'
  | 's1_sub_20'
  | 's1_bonds_10'
  | 's1_patterns'
  | 's1_shapes'
  | 's1_time_oclock'
  | 's1_halves'
  | 's1_pictogram'
  | 's1_word'
  | 's2_place_100'
  | 's2_add_100'
  | 's2_sub_100'
  | 's2_mul_2510'
  | 's2_div_basic'
  | 's2_fractions'
  | 's2_geometry'
  | 's2_money'
  | 's2_time_5m'
  | 's2_measure'
  | 's2_charts'
  | 's2_odd_even'
  | 's2_word'
  | 's3_place_1000'
  | 's3_add_sub_1000'
  | 's3_mul_3468'
  | 's3_div_rem'
  | 's3_equiv_frac'
  | 's3_add_frac'
  | 's3_perimeter'
  | 's3_angles'
  | 's3_time_dur'
  | 's3_mass_cap'
  | 's3_charts'
  | 's3_sequences'
  | 's3_mental'
  | 's3_word'
  | 's4_neg_10k'
  | 's4_add_sub_multi'
  | 's4_mul_12'
  | 's4_div_long'
  | 's4_mixed_frac'
  | 's4_decimals'
  | 's4_area_perim'
  | 's4_triangles'
  | 's4_coords'
  | 's4_metric'
  | 's4_charts'
  | 's4_factors'
  | 's4_word'
  | 's5_bodmas'
  | 's5_mul_div_large'
  | 's5_frac_ops'
  | 's5_dec_pct'
  | 's5_ratio'
  | 's5_angles_tri'
  | 's5_area_tri'
  | 's5_volume'
  | 's5_prob'
  | 's5_stats'
  | 's5_primes_sq'
  | 's5_word'
  | 's6_integers'
  | 's6_frac_mul_div'
  | 's6_pct_discount'
  | 's6_ratio_prop'
  | 's6_algebra'
  | 's6_nth_term'
  | 's6_circles'
  | 's6_poly_angles'
  | 's6_vol_surf'
  | 's6_speed'
  | 's6_pie_prob'
  | 's6_checkpoint';

export interface StageInfo {
  id: StageId;
  shortLabel: string;
  title: string;
  gradeLabel: string;
  ageRange: string;
  minAge: number;
  maxAge: number;
  tagline: string;
  focusAreas: string[];
}

export interface StrandInfo {
  id: StrandId;
  name: string;
  englishName: string;
  description: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}

export interface CambridgeModule {
  id: string;
  code: string;
  stage: StageId;
  strand: StrandId;
  order: number;
  title: string;
  englishTitle: string;
  durationMin: number;
  conceptSummary: string;
  exampleBox: string;
  cambyHint: string;
  canDoChecklist: string[];
  generator: GeneratorKind;
}

export const STRANDS: Record<StrandId, StrandInfo> = {
  number: {
    id: 'number',
    name: 'Bilangan',
    englishName: 'Number',
    description: 'Membilang, nilai tempat, operasi hitung, pecahan, desimal, persen, rasio, dan pra-aljabar.',
    colorClass: 'text-red-700',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
  },
  geometry: {
    id: 'geometry',
    name: 'Geometri & Pengukuran',
    englishName: 'Geometry & Measure',
    description: 'Bangun datar & ruang, sudut, keliling, luas, volume, waktu, uang, koordinat, dan satuan metrik.',
    colorClass: 'text-slate-800',
    bgClass: 'bg-slate-100',
    borderClass: 'border-slate-200',
  },
  statistics: {
    id: 'statistics',
    name: 'Statistika & Logika',
    englishName: 'Statistics & Reasoning',
    description: 'Piktogram, diagram batang/lingkaran, mean-median-modus, peluang, pola, dan soal cerita non-rutin.',
    colorClass: 'text-amber-700',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
  },
};

export const STAGES: StageInfo[] = [
  {
    id: 'EY',
    shortLabel: 'Early Years',
    title: 'Early Years (PAUD / TK)',
    gradeLabel: 'PAUD · TK A & TK B',
    ageRange: '4–6 Tahun',
    minAge: 4,
    maxAge: 5,
    tagline: 'Fondasi intuisi bilangan, perbandingan jumlah, pola warna/bentuk, dan hitung awal tanpa tekanan.',
    focusAreas: ['Membilang 1–10', 'Banyak vs Sedikit', 'Bangun 2D Dasar', 'Pola AB & ABC'],
  },
  {
    id: 'S1',
    shortLabel: 'Stage 1',
    title: 'Stage 1 (SD Kelas 1)',
    gradeLabel: 'SD Kelas 1 · Fase A',
    ageRange: '6–7 Tahun',
    minAge: 6,
    maxAge: 6,
    tagline: 'Bilangan sampai 20, pasangan bilangan 10, nilai tempat puluhan-satuan, jam, setengah, dan piktogram.',
    focusAreas: ['Bilangan & Hitung s/d 20', 'Pasangan 10', 'Jam & Setengah', 'Piktogram'],
  },
  {
    id: 'S2',
    shortLabel: 'Stage 2',
    title: 'Stage 2 (SD Kelas 2)',
    gradeLabel: 'SD Kelas 2 · Fase A',
    ageRange: '7–8 Tahun',
    minAge: 7,
    maxAge: 7,
    tagline: 'Hitung 2 digit sampai 100, pengenalan perkalian 2/5/10, pembagian kelompok, pecahan dasar, dan uang.',
    focusAreas: ['Hitung 2 Digit', 'Perkalian 2, 5, 10', 'Pecahan 1/2 & 1/4', 'Uang & Diagram'],
  },
  {
    id: 'S3',
    shortLabel: 'Stage 3',
    title: 'Stage 3 (SD Kelas 3)',
    gradeLabel: 'SD Kelas 3 · Fase B',
    ageRange: '8–9 Tahun',
    minAge: 8,
    maxAge: 8,
    tagline: 'Bilangan ribuan, tabel perkalian 3/4/6/8, pembagian bersisa, pecahan senilai, keliling, dan sudut siku.',
    focusAreas: ['Bilangan s/d 1.000', 'Perkalian & Sisa', 'Pecahan Senilai', 'Keliling & Sudut'],
  },
  {
    id: 'S4',
    shortLabel: 'Stage 4',
    title: 'Stage 4 (SD Kelas 4)',
    gradeLabel: 'SD Kelas 4 · Fase B',
    ageRange: '9–10 Tahun',
    minAge: 9,
    maxAge: 9,
    tagline: 'Bilangan negatif, perkalian penuh 1–12, pecahan campuran, desimal, luas & keliling, koordinat, dan faktor.',
    focusAreas: ['Perkalian 1–12 & Bagi', 'Desimal & Campuran', 'Luas & Koordinat', 'Faktor & Kelipatan'],
  },
  {
    id: 'S5',
    shortLabel: 'Stage 5',
    title: 'Stage 5 (SD Kelas 5)',
    gradeLabel: 'SD Kelas 5 · Fase C',
    ageRange: '10–11 Tahun',
    minAge: 10,
    maxAge: 10,
    tagline: 'Urutan operasi BODMAS, persen & rasio, sudut segitiga, volume balok, peluang, dan rata-rata data.',
    focusAreas: ['BODMAS & Persen', 'Rasio Dasar', 'Volume & Segitiga', 'Mean, Median, Peluang'],
  },
  {
    id: 'S6',
    shortLabel: 'Stage 6',
    title: 'Stage 6 (SD Kelas 6)',
    gradeLabel: 'SD Kelas 6 · Checkpoint',
    ageRange: '11–12 Tahun',
    minAge: 11,
    maxAge: 12,
    tagline: 'Persiapan Cambridge Primary Checkpoint: aljabar awal, pecahan ×/÷, lingkaran, kecepatan, dan logika tingkat tinggi.',
    focusAreas: ['Aljabar & Persamaan', 'Diskon & Proporsi', 'Lingkaran & Kecepatan', 'Simulasi Checkpoint'],
  },
];

export function getRecommendedStageByAge(age: number): StageId {
  if (age <= 5) return 'EY';
  if (age === 6) return 'S1';
  if (age === 7) return 'S2';
  if (age === 8) return 'S3';
  if (age === 9) return 'S4';
  if (age === 10) return 'S5';
  return 'S6';
}

interface RawModuleSpec {
  code: string;
  stage: StageId;
  strand: StrandId;
  title: string;
  englishTitle: string;
  conceptSummary: string;
  exampleBox: string;
  cambyHint: string;
  canDo: [string, string];
  generator: GeneratorKind;
}

const RAW_MODULES: RawModuleSpec[] = [
  // ================= EARLY YEARS (10 MODULES) =================
  {
    code: 'EY-N-01', stage: 'EY', strand: 'number', title: 'Mengenal & Membilang 1–5', englishTitle: 'Counting 1 to 5',
    conceptSummary: 'Menghitung benda satu per satu dari 1 sampai 5 dengan menunjuk setiap gambar secara berurutan.',
    exampleBox: '🍎 🍎 🍎 = 3 apel', cambyHint: 'Tunjuk gambarnya satu per satu sambil dihitung pelan: satu, dua, tiga...',
    canDo: ['Membilang benda 1–5 tanpa melompat', 'Mencocokkan jumlah benda dengan angka 1–5'], generator: 'ey_count_5',
  },
  {
    code: 'EY-N-02', stage: 'EY', strand: 'number', title: 'Membilang 1–10 & Pasangan 1-ke-1', englishTitle: 'Counting to 10 & One-to-One',
    conceptSummary: 'Setiap satu benda mendapat tepat satu hitungan sampai 10. Angka terakhir menunjukkan jumlah semuanya.',
    exampleBox: '⭐ ⭐ ⭐ ⭐ ⭐ ⭐ ⭐ = 7 bintang', cambyHint: 'Hitung dari kiri ke kanan supaya tidak ada yang terhitung dua kali ya!',
    canDo: ['Membilang benda hingga 10 dengan akurat', 'Mengenali lambang angka 1 sampai 10'], generator: 'ey_count_10',
  },
  {
    code: 'EY-N-03', stage: 'EY', strand: 'number', title: 'Banyak, Sedikit, dan Sama Banyak', englishTitle: 'More, Fewer, and Equal',
    conceptSummary: 'Membandingkan dua kelompok benda untuk mengetahui mana yang lebih banyak, lebih sedikit, atau sama.',
    exampleBox: '6 jeruk lebih banyak daripada 4 jeruk (6 > 4)', cambyHint: 'Coba pasangkan satu-satu antara kelompok kiri dan kanan—mana yang masih bersisa?',
    canDo: ['Membandingkan kelompok lebih banyak atau sedikit', 'Mengenali dua kelompok yang sama banyak'], generator: 'ey_compare',
  },
  {
    code: 'EY-N-04', stage: 'EY', strand: 'number', title: 'Penjumlahan Awal dengan Gambar', englishTitle: 'Early Visual Addition',
    conceptSummary: 'Menjumlahkan artinya menggabungkan dua kelompok benda lalu menghitung jumlah seluruhnya.',
    exampleBox: '2 balon + 3 balon = 5 balon', cambyHint: 'Gabungkan semua bendanya, lalu hitung dari 1 sampai habis!',
    canDo: ['Menggabungkan dua kelompok benda kecil', 'Menghitung hasil tambah sederhana sampai 5'], generator: 'ey_add_5',
  },
  {
    code: 'EY-N-05', stage: 'EY', strand: 'number', title: 'Pengurangan Awal (Diambil / Dimakan)', englishTitle: 'Early Visual Subtraction',
    conceptSummary: 'Mengurangi artinya mengambil sebagian benda dari kelompok awal, lalu menghitung sisanya.',
    exampleBox: '5 kue dimakan 2 = sisa 3 kue', cambyHint: 'Bayangkan bendanya diambil atau dicoret, lalu hitung yang masih tersisa!',
    canDo: ['Memahami konsep berkurang saat diambil', 'Menghitung sisa pengurangan sampai 5'], generator: 'ey_sub_5',
  },
  {
    code: 'EY-G-06', stage: 'EY', strand: 'geometry', title: 'Mengenal Bangun Datar Dasar', englishTitle: 'Basic 2D Shapes',
    conceptSummary: 'Mengenali bentuk lingkaran (bulat), segitiga (3 sisi), persegi (4 sisi sama), dan persegi panjang.',
    exampleBox: 'Segitiga punya 3 sisi lurus & 3 sudut', cambyHint: 'Hitung berapa sisi lurus yang dimiliki bentuk tersebut!',
    canDo: ['Membedakan lingkaran, segitiga, dan persegi', 'Menghubungkan bentuk dengan benda di rumah'], generator: 'ey_shapes',
  },
  {
    code: 'EY-G-07', stage: 'EY', strand: 'geometry', title: 'Panjang, Pendek, Besar & Kecil', englishTitle: 'Comparing Size & Length',
    conceptSummary: 'Membandingkan ukuran benda secara visual: mana yang lebih panjang, lebih tinggi, atau lebih berat.',
    exampleBox: 'Penggaris 20 cm lebih panjang dari penghapus 4 cm', cambyHint: 'Bayangkan kedua benda diletakkan berdampingan, mana yang lebih besar?',
    canDo: ['Membandingkan panjang dan tinggi benda', 'Membedakan benda besar, kecil, berat, dan ringan'], generator: 'ey_size',
  },
  {
    code: 'EY-S-08', stage: 'EY', strand: 'statistics', title: 'Pola Berulang AB & ABC', englishTitle: 'Repeating Patterns AB & ABC',
    conceptSummary: 'Pola adalah urutan yang berulang secara teratur. Menebak gambar berikutnya dengan melihat iramanya.',
    exampleBox: '🔴 🔵 🔴 🔵 🔴 → berikutnya 🔵', cambyHint: 'Ucapkan urutannya pelan-pelan seperti lagu: merah, biru, merah, biru...',
    canDo: ['Melanjutkan pola berulang AB dan AAB', 'Menemukan aturan pola warna dan bentuk'], generator: 'ey_patterns',
  },
  {
    code: 'EY-S-09', stage: 'EY', strand: 'statistics', title: 'Mengelompokkan & Memilah Benda', englishTitle: 'Sorting & Classifying',
    conceptSummary: 'Mengelompokkan benda berdasarkan kesamaan ciri seperti warna, bentuk, atau jenisnya.',
    exampleBox: 'Kelompok buah: 🍎 🍌 🍇 (bukan 🚗)', cambyHint: 'Cari benda mana yang punya ciri sama atau berbeda sendiri!',
    canDo: ['Memilah benda berdasarkan warna dan bentuk', 'Menemukan benda yang tidak sekelompok'], generator: 'ey_shapes',
  },
  {
    code: 'EY-N-10', stage: 'EY', strand: 'number', title: 'Tantangan Tuntas Early Years', englishTitle: 'Early Years Mastery Review',
    conceptSummary: 'Rangkuman seru membilang 1–10, membandingkan jumlah, bentuk dasar, dan tambah-kurang ringan.',
    exampleBox: 'Siap naik ke Stage 1 (SD Kelas 1)!', cambyHint: 'Kamu hebat! Kerjakan dengan tenang seperti yang sudah dipelajari tadi.',
    canDo: ['Menyelesaikan latihan campuran Early Years', 'Siap melangkah ke Cambridge Stage 1'], generator: 'ey_count_10',
  },

  // ================= STAGE 1 (12 MODULES) =================
  {
    code: 'S1-N-01', stage: 'S1', strand: 'number', title: 'Bilangan sampai 20', englishTitle: 'Numbers to 20',
    conceptSummary: 'Membilang maju dan mundur dari 0 sampai 20, serta mengetahui angka sebelum dan sesudahnya.',
    exampleBox: 'Setelah 14 adalah 15; sebelum 19 adalah 18', cambyHint: 'Gunakan garis bilangan di kepalamu: maju 1 langkah artinya +1!',
    canDo: ['Membilang maju dan mundur hingga 20', 'Menentukan bilangan sebelum dan sesudah'], generator: 's1_count_20',
  },
  {
    code: 'S1-N-02', stage: 'S1', strand: 'number', title: 'Nilai Tempat Puluhan & Satuan', englishTitle: 'Place Value: Tens & Ones',
    conceptSummary: 'Bilangan 2 digit terdiri dari kelompok 10 (puluhan) dan sisanya (satuan).',
    exampleBox: '16 = 1 puluhan (10) + 6 satuan (6)', cambyHint: 'Angka di depan adalah puluhan, angka di belakang adalah satuan.',
    canDo: ['Memecah bilangan belasan jadi puluhan dan satuan', 'Membentuk angka dari puluhan dan satuan'], generator: 's1_place_value',
  },
  {
    code: 'S1-N-03', stage: 'S1', strand: 'number', title: 'Pasangan Bilangan 10 (Number Bonds)', englishTitle: 'Number Bonds to 10',
    conceptSummary: 'Mengenal semua pasangan angka yang jumlahnya tepat 10—kunci berhitung cepat Cambridge!',
    exampleBox: '7 + 3 = 10 · 6 + 4 = 10 · 8 + 2 = 10', cambyHint: 'Bayangkan 10 jari tanganmu: kalau 7 jari berdiri, berapa jari yang dilipat?',
    canDo: ['Menghafal otomatis semua pasangan angka berjumlah 10', 'Melengkapi penjumlahan menuju 10'], generator: 's1_bonds_10',
  },
  {
    code: 'S1-N-04', stage: 'S1', strand: 'number', title: 'Penjumlahan sampai 20', englishTitle: 'Addition within 20',
    conceptSummary: 'Menjumlahkan dengan strategi "simpan angka besar di kepala, lalu hitung maju" atau buat 10 dulu.',
    exampleBox: '8 + 5 = (8 + 2) + 3 = 10 + 3 = 13', cambyHint: 'Simpan angka yang lebih besar di kepala, lalu hitung maju sebanyak angka satunya.',
    canDo: ['Menjumlahkan dua bilangan hingga hasil 20', 'Menggunakan trik melengkapi 10'], generator: 's1_add_20',
  },
  {
    code: 'S1-N-05', stage: 'S1', strand: 'number', title: 'Pengurangan sampai 20', englishTitle: 'Subtraction within 20',
    conceptSummary: 'Mengurangi dengan menghitung mundur atau mencari selisih antara dua bilangan.',
    exampleBox: '15 − 6 = 9 (karena 9 + 6 = 15)', cambyHint: 'Coba hitung mundur pelan-pelan, atau pikirkan angka berapa ditambah pengurang hasilnya angka awal.',
    canDo: ['Mengurangi bilangan hingga 20 dengan akurat', 'Menghubungkan pengurangan dengan penjumlahan'], generator: 's1_sub_20',
  },
  {
    code: 'S1-N-06', stage: 'S1', strand: 'number', title: 'Setengah & Seperempat (½ & ¼)', englishTitle: 'Halves & Quarters',
    conceptSummary: 'Setengah berarti membagi 1 benda utuh atau sekumpulan benda menjadi 2 bagian yang sama besar.',
    exampleBox: 'Setengah dari 8 kue adalah 4 kue', cambyHint: 'Bagi rata untuk 2 orang yang adil—masing-masing dapat berapa?',
    canDo: ['Menemukan setengah dari bilangan genap sampai 20', 'Mengenali gambar setengah dan seperempat'], generator: 's1_halves',
  },
  {
    code: 'S1-N-07', stage: 'S1', strand: 'number', title: 'Pola Bilangan & Lompat 2', englishTitle: 'Repeating & Skip Patterns',
    conceptSummary: 'Menemukan pola lompat +2, +5, atau urutan berulang pada barisan bilangan sederhana.',
    exampleBox: '2, 4, 6, 8, ... → berikutnya 10', cambyHint: 'Lihat selisih dari satu angka ke angka berikutnya—bertambah berapa setiap langkah?',
    canDo: ['Melanjutkan pola hitung lompat 2 dan 5', 'Mengenali aturan barisan sederhana'], generator: 's1_patterns',
  },
  {
    code: 'S1-G-08', stage: 'S1', strand: 'geometry', title: 'Bangun Datar 2D & Bangun Ruang 3D', englishTitle: '2D & 3D Shapes',
    conceptSummary: 'Membedakan bangun datar (datar di kertas) dan bangun ruang 3D (kubus, bola, tabung, kerucut).',
    exampleBox: 'Dadu berbentuk Kubus · Kaleng berbentuk Tabung', cambyHint: 'Bayangkan benda aslinya: apakah bisa dipegang tebal seperti bola/kotak (3D)?',
    canDo: ['Mengidentifikasi kubus, bola, tabung, dan kerucut', 'Menghitung sisi dan titik sudut bangun 2D'], generator: 's1_shapes',
  },
  {
    code: 'S1-G-09', stage: 'S1', strand: 'geometry', title: 'Membaca Jam (Tepat & Setengah)', englishTitle: 'Telling Time: O’Clock & Half Past',
    conceptSummary: 'Jarum pendek menunjukkan jam, jarum panjang di 12 artinya tepat (:00), di 6 artinya lewat 30 menit (:30).',
    exampleBox: 'Jarum pendek di 3, panjang di 12 → Pukul 03.00', cambyHint: 'Ingat: jarum PENDEK baca JAM, jarum PANJANG di 12 artinya tepat!',
    canDo: ['Membaca jam tepat dan setengah jam', 'Menghubungkan aktivitas harian dengan waktu'], generator: 's1_time_oclock',
  },
  {
    code: 'S1-G-10', stage: 'S1', strand: 'geometry', title: 'Mengukur Panjang & Berat Sederhana', englishTitle: 'Length & Mass Comparison',
    conceptSummary: 'Membandingkan panjang memakai satuan tak baku (jengkal, klip kertas) dan satuan cm sederhana.',
    exampleBox: 'Pensil 12 cm + penghapus 3 cm = 15 cm', cambyHint: 'Perhatikan angka panjang pada soal, lalu bandingkan atau jumlahkan!',
    canDo: ['Membandingkan panjang dan berat benda', 'Menyelesaikan hitungan panjang sederhana'], generator: 's1_add_20',
  },
  {
    code: 'S1-S-11', stage: 'S1', strand: 'statistics', title: 'Membaca Piktogram Sederhana', englishTitle: 'Reading Pictograms',
    conceptSummary: 'Piktogram menyajikan data memakai gambar. Satu gambar mewakili 1 benda atau 1 anak.',
    exampleBox: 'Apel: 🍎🍎🍎🍎 (4) · Pisang: 🍌🍌 (2) → Lebih banyak Apel', cambyHint: 'Hitung jumlah ikon pada setiap baris lalu bandingkan angkanya!',
    canDo: ['Membaca jumlah data pada piktogram', 'Menentukan kategori terbanyak dan tersedikit'], generator: 's1_pictogram',
  },
  {
    code: 'S1-S-12', stage: 'S1', strand: 'statistics', title: 'Soal Cerita Matematika Stage 1', englishTitle: 'Stage 1 Word Problems',
    conceptSummary: 'Mengubah cerita sehari-hari menjadi kalimat matematika penjumlahan atau pengurangan.',
    exampleBox: 'Raka punya 9 kelereng, diberi 5 lagi → 9 + 5 = 14', cambyHint: 'Cari kata kuncinya: "diberi lagi" berarti tambah (+), "diberikan/hilang" berarti kurang (−).',
    canDo: ['Memahami kata kunci soal cerita', 'Menyelesaikan soal cerita 1 langkah sampai 20'], generator: 's1_word',
  },

  // ================= STAGE 2 (14 MODULES) =================
  {
    code: 'S2-N-01', stage: 'S2', strand: 'number', title: 'Bilangan & Nilai Tempat s/d 100', englishTitle: 'Place Value to 100',
    conceptSummary: 'Memahami puluhan dan satuan hingga 100, membandingkan (<, >, =), dan mengurutkan bilangan.',
    exampleBox: '74 = 7 puluhan (70) + 4 satuan', cambyHint: 'Bandingkan angka puluhannya dulu; kalau sama baru lihat satuannya.',
    canDo: ['Menentukan nilai angka puluhan dan satuan hingga 100', 'Membandingkan bilangan 2 digit'], generator: 's2_place_100',
  },
  {
    code: 'S2-N-02', stage: 'S2', strand: 'number', title: 'Penjumlahan 2 Digit sampai 100', englishTitle: '2-Digit Addition',
    conceptSummary: 'Menjumlahkan puluhan dengan puluhan, satuan dengan satuan (dengan atau tanpa menyimpan).',
    exampleBox: '34 + 25 = (30+20) + (4+5) = 50 + 9 = 59', cambyHint: 'Jumlahkan satuannya dulu, lalu puluhannya. Kalau satuan ≥ 10, simpan 1 ke puluhan!',
    canDo: ['Menjumlahkan dua bilangan 2 digit dengan tepat', 'Menerapkan teknik menyimpan sederhana'], generator: 's2_add_100',
  },
  {
    code: 'S2-N-03', stage: 'S2', strand: 'number', title: 'Pengurangan 2 Digit sampai 100', englishTitle: '2-Digit Subtraction',
    conceptSummary: 'Mengurangi bilangan 2 digit secara bersusun maupun mental (dengan atau tanpa meminjam).',
    exampleBox: '68 − 23 = 45 · 52 − 17 = 35', cambyHint: 'Kurangi satuan dulu. Jika tidak cukup, pinjam 1 puluhan (= 10 satuan) dari depan.',
    canDo: ['Mengurangi bilangan 2 digit tanpa & dengan meminjam', 'Memeriksa hasil dengan penjumlahan balik'], generator: 's2_sub_100',
  },
  {
    code: 'S2-N-04', stage: 'S2', strand: 'number', title: 'Konsep Perkalian (2, 5, dan 10)', englishTitle: 'Multiplication Tables 2, 5, 10',
    conceptSummary: 'Perkalian adalah penjumlahan berulang dari kelompok yang sama besar.',
    exampleBox: '4 × 5 = 5 + 5 + 5 + 5 = 20', cambyHint: 'Hitung lompat 2, lompat 5, atau tambah nol untuk perkalian 10!',
    canDo: ['Memahami arti perkalian sebagai kelompok sama', 'Menguasai perkalian 2, 5, dan 10 dengan cepat'], generator: 's2_mul_2510',
  },
  {
    code: 'S2-N-05', stage: 'S2', strand: 'number', title: 'Pengenalan Pembagian (Berbagi Rata)', englishTitle: 'Division by Grouping & Sharing',
    conceptSummary: 'Pembagian adalah membagi benda sama rata ke beberapa wadah atau kebalikan dari perkalian.',
    exampleBox: '20 ÷ 5 = 4 (karena 4 × 5 = 20)', cambyHint: 'Tanya dirimu: angka berapa dikali pembagi hasilnya bilangan di depan?',
    canDo: ['Menyelesaikan pembagian dasar dengan 2, 5, dan 10', 'Menghubungkan pembagian dengan perkalian'], generator: 's2_div_basic',
  },
  {
    code: 'S2-N-06', stage: 'S2', strand: 'number', title: 'Pecahan ½, ¼, dan ¾', englishTitle: 'Fractions: Half, Quarter & Three-Quarters',
    conceptSummary: 'Pecahan menunjukkan bagian dari keseluruhan yang dibagi sama besar. Pembilang di atas, penyebut di bawah.',
    exampleBox: '¼ dari 12 = 3 · ¾ dari 12 = 9', cambyHint: 'Untuk mencari ¼, bagi bilangan menjadi 4 bagian sama rata (bagi 2 lalu bagi 2 lagi).',
    canDo: ['Mengenali pecahan ½, ¼, dan ¾', 'Menghitung pecahan dari sekumpulan benda'], generator: 's2_fractions',
  },
  {
    code: 'S2-N-07', stage: 'S2', strand: 'number', title: 'Bilangan Ganjil, Genap & Pola Lompat', englishTitle: 'Odd, Even & Number Sequences',
    conceptSummary: 'Bilangan genap berakhiran 0, 2, 4, 6, 8 (habis dibagi 2). Bilangan ganjil berakhiran 1, 3, 5, 7, 9.',
    exampleBox: 'Genap: 14, 28, 40 · Ganjil: 13, 27, 55', cambyHint: 'Cukup lihat angka satuannya (angka paling belakang)!',
    canDo: ['Membedakan bilangan ganjil dan genap hingga 100', 'Melanjutkan pola lompat 2, 3, 5, dan 10'], generator: 's2_odd_even',
  },
  {
    code: 'S2-G-08', stage: 'S2', strand: 'geometry', title: 'Poligon & Garis Simetri', englishTitle: 'Polygons & Lines of Symmetry',
    conceptSummary: 'Poligon adalah bangun datar bersisi lurus (segitiga, segi empat, segi lima, segi enam). Simetri membagi bangun persis seperti cermin.',
    exampleBox: 'Segi lima (Pentagon) punya 5 sisi · Persegi punya 4 simetri lipat', cambyHint: 'Hitung jumlah sisinya: 5 sisi = pentagon, 6 sisi = heksagon.',
    canDo: ['Menamai bangun bersisi 3 sampai 6', 'Mengenali garis simetri lipat pada bangun datar'], generator: 's2_geometry',
  },
  {
    code: 'S2-G-09', stage: 'S2', strand: 'geometry', title: 'Uang, Belanja & Kembalian', englishTitle: 'Money & Giving Change',
    conceptSummary: 'Menghitung total harga belanjaan dan uang kembalian dalam Rupiah sehari-hari.',
    exampleBox: 'Bayar Rp10.000, belanja Rp6.500 → Kembalian Rp3.500', cambyHint: 'Kembalian = Uang yang dibayarkan dikurangi total harga barang.',
    canDo: ['Menjumlahkan nilai pecahan uang Rupiah', 'Menghitung uang kembalian dengan tepat'], generator: 's2_money',
  },
  {
    code: 'S2-G-10', stage: 'S2', strand: 'geometry', title: 'Membaca Jam (Kelipatan 5 Menit)', englishTitle: 'Telling Time to 5 Minutes',
    conceptSummary: 'Setiap angka pada jam mewakili kelipatan 5 menit untuk jarum panjang (1=05, 3=15, 6=30, 9=45).',
    exampleBox: 'Jarum panjang di angka 3 → lewat 15 menit (seperempat)', cambyHint: 'Kalikan angka yang ditunjuk jarum panjang dengan 5 untuk tahu menitnya!',
    canDo: ['Membaca jam seperempat dan kelipatan 5 menit', 'Menghitung durasi waktu sederhana'], generator: 's2_time_5m',
  },
  {
    code: 'S2-G-11', stage: 'S2', strand: 'geometry', title: 'Satuan Pengukuran cm, m, dan kg', englishTitle: 'Metric Units: cm, m, kg',
    conceptSummary: '1 meter = 100 sentimeter. Kita memakai cm untuk benda kecil, m untuk ruangan, dan kg untuk berat.',
    exampleBox: '2 m = 200 cm · 1 m + 35 cm = 135 cm', cambyHint: 'Ingat jembatan emasnya: 1 meter selalu sama dengan 100 cm!',
    canDo: ['Memilih satuan ukur yang sesuai untuk benda', 'Mengubah meter ke sentimeter sederhana'], generator: 's2_measure',
  },
  {
    code: 'S2-S-12', stage: 'S2', strand: 'statistics', title: 'Diagram Batang & Tabel Turus', englishTitle: 'Bar Charts & Tally Tables',
    conceptSummary: 'Membaca tinggi batang pada diagram untuk membandingkan data dan mencari selisihnya.',
    exampleBox: 'Jika Kucing = 12 dan Kelinci = 7, selisihnya 12 − 7 = 5', cambyHint: 'Cocokkan puncak batang dengan angka di sisi kiri, lalu baca pertanyaannya teliti.',
    canDo: ['Membaca nilai data pada diagram batang', 'Menghitung jumlah dan selisih dari diagram'], generator: 's2_charts',
  },
  {
    code: 'S2-S-13', stage: 'S2', strand: 'statistics', title: 'Diagram Venn & Pengelompokan', englishTitle: 'Venn Diagrams & Sorting',
    conceptSummary: 'Diagram Venn mengelompokkan data dalam lingkaran; bagian tengah adalah yang memenuhi kedua syarat.',
    exampleBox: 'Angka 10 masuk tengah: Genap DAN Kelipatan 5', cambyHint: 'Cek apakah bilangan tersebut memenuhi syarat lingkaran kiri, kanan, atau keduanya.',
    canDo: ['Memahami irisan dua kelompok pada Diagram Venn', 'Menempatkan angka berdasarkan 2 aturan'], generator: 's2_odd_even',
  },
  {
    code: 'S2-S-14', stage: 'S2', strand: 'statistics', title: 'Soal Cerita 2 Langkah Stage 2', englishTitle: 'Stage 2 Multi-Step Problems',
    conceptSummary: 'Menyelesaikan cerita yang menggabungkan penjumlahan, pengurangan, atau perkalian dasar.',
    exampleBox: '3 kotak × 5 pensil = 15 pensil, dipakai 4 → sisa 11', cambyHint: 'Pecah jadi 2 langkah kecil: selesaikan kalimat pertama dulu, baru kalimat kedua.',
    canDo: ['Mengurai soal cerita 2 langkah', 'Memilih operasi +, −, atau × yang tepat'], generator: 's2_word',
  },

  // ================= STAGE 3 (15 MODULES) =================
  {
    code: 'S3-N-01', stage: 'S3', strand: 'number', title: 'Bilangan & Nilai Tempat s/d 1.000', englishTitle: 'Place Value to 1,000',
    conceptSummary: 'Mengenal ratusan, puluhan, dan satuan hingga 1.000 serta pembulatan ke puluhan/ratusan terdekat.',
    exampleBox: '485 = 400 + 80 + 5 · Dibulatkan ke ratusan → 500', cambyHint: 'Untuk pembulatan: angka 5 ke atas naik, di bawah 5 turun.',
    canDo: ['Menguraikan bilangan 3 digit ke ratusan-puluhan-satuan', 'Membulatkan bilangan ke puluhan/ratusan terdekat'], generator: 's3_place_1000',
  },
  {
    code: 'S3-N-02', stage: 'S3', strand: 'number', title: 'Penjumlahan & Pengurangan 3 Digit', englishTitle: '3-Digit Addition & Subtraction',
    conceptSummary: 'Operasi hitung bersusun bilangan ratusan dengan teknik menyimpan dan meminjam yang rapi.',
    exampleBox: '348 + 275 = 623 · 500 − 165 = 335', cambyHint: 'Luruskan satuan, puluhan, dan ratusan. Kerjakan selalu dari belakang (satuan)!',
    canDo: ['Menjumlahkan bilangan 3 digit dengan menyimpan', 'Mengurangi bilangan 3 digit termasuk angka nol'], generator: 's3_add_sub_1000',
  },
  {
    code: 'S3-N-03', stage: 'S3', strand: 'number', title: 'Tabel Perkalian 3, 4, 6, dan 8', englishTitle: 'Multiplication Tables 3, 4, 6, 8',
    conceptSummary: 'Membangun otomatisasi perkalian menengah memakai strategi penggandaan (×4 = ×2 lalu ×2; ×8 = ×4 lalu ×2).',
    exampleBox: '7 × 4 = (7 × 2) × 2 = 14 × 2 = 28', cambyHint: 'Ingat trik ganda: ×4 itu tinggal dikali 2 dua kali, dan ×6 itu (×5) ditambah angka itu sendiri!',
    canDo: ['Menguasai fakta perkalian 3, 4, 6, dan 8', 'Menggunakan strategi penggandaan mental'], generator: 's3_mul_3468',
  },
  {
    code: 'S3-N-04', stage: 'S3', strand: 'number', title: 'Pembagian & Pembagian Bersisa', englishTitle: 'Division with Remainders',
    conceptSummary: 'Jika bilangan tidak habis dibagi rata, kelebihan yang tidak cukup 1 kelompok disebut sisa (remainder).',
    exampleBox: '23 ÷ 4 = 5 sisa 3 (karena 5 × 4 = 20, sisa 3)', cambyHint: 'Cari hasil kali terdekat yang TIDAK MELEBIHI bilangan yang dibagi, lalu hitung selisihnya!',
    canDo: ['Menghitung pembagian dengan sisa', 'Memastikan sisa selalu lebih kecil dari pembagi'], generator: 's3_div_rem',
  },
  {
    code: 'S3-N-05', stage: 'S3', strand: 'number', title: 'Pecahan Senilai (Equivalent Fractions)', englishTitle: 'Equivalent Fractions',
    conceptSummary: 'Dua pecahan bernilai sama jika pembilang dan penyebut dikali atau dibagi dengan angka yang sama.',
    exampleBox: '½ = 2/4 = 3/6 = 4/8', cambyHint: 'Kalikan atas dan bawah dengan angka yang sama—nilainya tetap persis sama!',
    canDo: ['Menemukan pecahan senilai dari ½, ⅓, dan ¼', 'Menyederhanakan pecahan sederhana'], generator: 's3_equiv_frac',
  },
  {
    code: 'S3-N-06', stage: 'S3', strand: 'number', title: 'Tambah & Kurang Pecahan Berpenyebut Sama', englishTitle: 'Adding & Subtracting Like Fractions',
    conceptSummary: 'Jika penyebut (angka bawah) sudah sama, cukup jumlahkan atau kurangkan pembilangnya (angka atas).',
    exampleBox: '2/7 + 3/7 = 5/7 (penyebut tetap 7)', cambyHint: 'Angka bawahnya JANGAN ikut dijumlahkan ya—cukup operasikan angka atasnya!',
    canDo: ['Menjumlahkan pecahan berpenyebut sama', 'Mengurangi pecahan berpenyebut sama'], generator: 's3_add_frac',
  },
  {
    code: 'S3-N-07', stage: 'S3', strand: 'number', title: 'Strategi Berhitung Mental (Mental Math)', englishTitle: 'Mental Calculation Strategies',
    conceptSummary: 'Trik kompensasi: menambah 9 sama dengan (+10 − 1); menambah 19 sama dengan (+20 − 1).',
    exampleBox: '47 + 19 = 47 + 20 − 1 = 66', cambyHint: 'Bulatkan angka yang dekat dengan puluhan (+10 atau +20), lalu sesuaikan selisihnya!',
    canDo: ['Menghitung cepat dengan trik kompensasi', 'Memecah bilangan agar mudah dihitung di kepala'], generator: 's3_mental',
  },
  {
    code: 'S3-N-08', stage: 'S3', strand: 'number', title: 'Pola & Barisan Bilangan Stage 3', englishTitle: 'Number Sequences & Rules',
    conceptSummary: 'Menemukan aturan pertambahan atau pengurangan tetap pada barisan bilangan 3 digit.',
    exampleBox: '125, 150, 175, 200, ... (aturan: +25)', cambyHint: 'Kurangkan angka kedua dengan angka pertama untuk menemukan lompatannya.',
    canDo: ['Menemukan aturan barisan naik dan turun', 'Melengkapi bilangan hilang di tengah barisan'], generator: 's3_sequences',
  },
  {
    code: 'S3-G-09', stage: 'S3', strand: 'geometry', title: 'Keliling Bangun Datar (Perimeter)', englishTitle: 'Perimeter of 2D Shapes',
    conceptSummary: 'Keliling adalah jumlah panjang seluruh sisi luar yang mengelilingi sebuah bangun datar.',
    exampleBox: 'Persegi panjang 8 cm × 5 cm → Keliling = 8+5+8+5 = 26 cm', cambyHint: 'Bayangkan semut berjalan mengelilingi tepi bangun—jumlahkan SEMUA sisinya!',
    canDo: ['Menghitung keliling persegi dan persegi panjang', 'Menghitung keliling poligon beraturan'], generator: 's3_perimeter',
  },
  {
    code: 'S3-G-10', stage: 'S3', strand: 'geometry', title: 'Sudut Siku-Siku, Lancip & Tumpul', englishTitle: 'Right, Acute & Obtuse Angles',
    conceptSummary: 'Sudut siku-siku tepat 90° (seperti pojok buku). Lancip < 90°, Tumpul antara 90° dan 180°.',
    exampleBox: '45° = Lancip · 90° = Siku-siku · 120° = Tumpul', cambyHint: 'Bandingkan dengan sudut pojok kertas (90°): lebih kecil = lancip, lebih besar = tumpul.',
    canDo: ['Membedakan sudut lancip, siku-siku, dan tumpul', 'Mengenali sudut siku-siku pada bangun datar'], generator: 's3_angles',
  },
  {
    code: 'S3-G-11', stage: 'S3', strand: 'geometry', title: 'Format Jam 24 Jam & Durasi Waktu', englishTitle: '24-Hour Time & Duration',
    conceptSummary: 'Mengubah jam sore/malam ke format 24 jam (+12) serta menghitung lama waktu suatu kegiatan.',
    exampleBox: '02.30 sore = 14.30 · Dari 08.15 ke 09.00 = 45 menit', cambyHint: 'Untuk sore/malam (PM), tambahkan 12 pada jamnya. 1 jam = 60 menit!',
    canDo: ['Mengonversi jam 12-jam ke 24-jam', 'Menghitung durasi waktu dalam jam dan menit'], generator: 's3_time_dur',
  },
  {
    code: 'S3-G-12', stage: 'S3', strand: 'geometry', title: 'Massa (g/kg) & Kapasitas (ml/L)', englishTitle: 'Mass & Capacity Conversions',
    conceptSummary: '1 kg = 1.000 gram dan 1 liter = 1.000 mililiter. Sangat penting untuk mengukur berat & volume cairan.',
    exampleBox: '2 kg 350 g = 2.350 g · 1,5 L = 1.500 ml', cambyHint: 'Ingat kilo (kg) dan liter (L) selalu dikali 1.000 untuk jadi gram dan ml!',
    canDo: ['Mengonversi kg ke gram dan liter ke mililiter', 'Membandingkan massa dan kapasitas'], generator: 's3_mass_cap',
  },
  {
    code: 'S3-S-13', stage: 'S3', strand: 'statistics', title: 'Diagram Batang Berskala & Frekuensi', englishTitle: 'Scaled Bar Charts & Frequency',
    conceptSummary: 'Membaca diagram batang yang skalanya kelipatan 2, 5, atau 10 serta tabel frekuensi.',
    exampleBox: 'Jika 1 ikon buku = 5 anak, maka 4 ikon = 20 anak', cambyHint: 'Selalu cek keterangan skala di bawah grafik sebelum menghitung!',
    canDo: ['Membaca grafik dengan skala kelipatan', 'Menafsirkan tabel frekuensi'], generator: 's3_charts',
  },
  {
    code: 'S3-S-14', stage: 'S3', strand: 'statistics', title: 'Diagram Carroll & Logika Klasifikasi', englishTitle: 'Carroll Diagrams',
    conceptSummary: 'Diagram Carroll memakai tabel 2×2 untuk mengelompokkan data berdasarkan Ya/Tidak dua sifat sekaligus.',
    exampleBox: 'Kelipatan 4 & Kurang dari 20 → 4, 8, 12, 16', cambyHint: 'Periksa baris (syarat 1) dan kolom (syarat 2) secara bersamaan.',
    canDo: ['Membaca dan mengisi Diagram Carroll', 'Mengklasifikasi bilangan dengan 2 kriteria'], generator: 's3_sequences',
  },
  {
    code: 'S3-S-15', stage: 'S3', strand: 'statistics', title: 'Pemecahan Masalah Cambridge Stage 3', englishTitle: 'Cambridge Problem Solving S3',
    conceptSummary: 'Soal cerita kontekstual khas Cambridge yang melatih penalaran sebelum menghitung.',
    exampleBox: 'Baca → Identifikasi data → Pilih operasi → Cek masuk akal', cambyHint: 'Garis bawahi angka penting dan apa yang sebenarnya ditanyakan di kalimat terakhir.',
    canDo: ['Menyelesaikan soal cerita 2 langkah dengan perkalian/pembagian', 'Memverifikasi kewajaran jawaban'], generator: 's3_word',
  },

  // ================= STAGE 4 (15 MODULES) =================
  {
    code: 'S4-N-01', stage: 'S4', strand: 'number', title: 'Bilangan s/d 10.000 & Bilangan Negatif', englishTitle: 'Numbers to 10,000 & Negatives',
    conceptSummary: 'Memahami ribuan dan suhu/posisi di bawah nol (bilangan negatif) pada garis bilangan.',
    exampleBox: 'Suhu 3°C turun 7°C → menjadi −4°C', cambyHint: 'Pada garis bilangan, ke kiri selalu mengecil (menuju negatif), ke kanan membesar.',
    canDo: ['Membandingkan dan mengurutkan bilangan negatif', 'Menghitung perubahan suhu melewati nol'], generator: 's4_neg_10k',
  },
  {
    code: 'S4-N-02', stage: 'S4', strand: 'number', title: 'Tambah & Kurang Bilangan Ribuan', englishTitle: 'Multi-Digit Addition & Subtraction',
    conceptSummary: 'Penjumlahan dan pengurangan 4 digit secara akurat disertai estimasi pembulatan.',
    exampleBox: '2.450 + 1.780 = 4.230', cambyHint: 'Hitung dari kolom satuan ke ribuan, dan cek perkiraannya dengan pembulatan!',
    canDo: ['Menghitung tambah kurang 4 digit dengan tepat', 'Melakukan estimasi hasil hitung'], generator: 's4_add_sub_multi',
  },
  {
    code: 'S4-N-03', stage: 'S4', strand: 'number', title: 'Perkalian Penuh 1–12 & 2 Digit × 1 Digit', englishTitle: 'Times Tables to 12 & 2-Digit × 1-Digit',
    conceptSummary: 'Memecah bilangan 2 digit menjadi puluhan + satuan lalu mengalikannya (metode grid/distributif).',
    exampleBox: '36 × 4 = (30 × 4) + (6 × 4) = 120 + 24 = 144', cambyHint: 'Pecah angka besarnya jadi puluhan dan satuan supaya perkaliannya super ringan!',
    canDo: ['Menguasai perkalian 1–12', 'Mengalikan bilangan 2 digit dengan 1 digit'], generator: 's4_mul_12',
  },
  {
    code: 'S4-N-04', stage: 'S4', strand: 'number', title: 'Pembagian Bersusun (Porogapit)', englishTitle: 'Short Division',
    conceptSummary: 'Membagi bilangan 2–3 digit dengan 1 digit secara bertahap dari nilai tempat terbesar.',
    exampleBox: '96 ÷ 4 = (80 ÷ 4) + (16 ÷ 4) = 20 + 4 = 24', cambyHint: 'Bagi puluhannya dulu, sisa puluhan gabung ke satuan lalu bagi lagi!',
    canDo: ['Melakukan pembagian 2–3 digit dengan 1 digit', 'Memeriksa hasil bagi dengan perkalian'], generator: 's4_div_long',
  },
  {
    code: 'S4-N-05', stage: 'S4', strand: 'number', title: 'Pecahan Campuran & Pecahan Biasa', englishTitle: 'Mixed Numbers & Improper Fractions',
    conceptSummary: 'Pecahan yang pembilangnya lebih besar dari penyebut dapat diubah menjadi bilangan bulat + pecahan.',
    exampleBox: '7/3 = 2 ⅓ (karena 7 ÷ 3 = 2 sisa 1)', cambyHint: 'Bagi angka atas dengan bawah: hasilnya jadi bilangan bulat, sisanya tetap di atas!',
    canDo: ['Mengubah pecahan tak murni ke pecahan campuran', 'Mengubah pecahan campuran ke pecahan biasa'], generator: 's4_mixed_frac',
  },
  {
    code: 'S4-N-06', stage: 'S4', strand: 'number', title: 'Desimal (Persepuluhan & Perseratusan)', englishTitle: 'Decimals: Tenths & Hundredths',
    conceptSummary: 'Angka pertama di kanan koma adalah persepuluhan (0,1 = 1/10), angka kedua perseratusan (0,01 = 1/100).',
    exampleBox: '0,5 = ½ · 0,25 = ¼ · 1,4 + 2,3 = 3,7', cambyHint: 'Luruskan tanda komanya saat menjumlah atau mengurangi desimal!',
    canDo: ['Mengubah pecahan dasar ke desimal', 'Menjumlahkan dan membandingkan bilangan desimal'], generator: 's4_decimals',
  },
  {
    code: 'S4-N-07', stage: 'S4', strand: 'number', title: 'Faktor & Kelipatan Bilangan', englishTitle: 'Factors & Multiples',
    conceptSummary: 'Faktor adalah bilangan yang habis membagi; kelipatan adalah hasil perkalian suatu bilangan.',
    exampleBox: 'Faktor dari 12: 1, 2, 3, 4, 6, 12 · Kelipatan 6: 6, 12, 18...', cambyHint: 'Ingat: Faktor itu PEMBAGI (≤ angkanya), Kelipatan itu HASIL KALI (≥ angkanya).',
    canDo: ['Menemukan semua faktor suatu bilangan', 'Menentukan kelipatan persekutuan terkecil sederhana'], generator: 's4_factors',
  },
  {
    code: 'S4-N-08', stage: 'S4', strand: 'number', title: 'Pembulatan & Estimasi Cepat', englishTitle: 'Rounding & Estimation',
    conceptSummary: 'Membulatkan ke puluhan, ratusan, atau ribuan terdekat untuk memeriksa kewajaran hasil hitungan.',
    exampleBox: '3.640 dibulatkan ke ribuan terdekat → 4.000', cambyHint: 'Lihat 1 digit di sebelah kanan nilai tempat yang diminta: ≥ 5 bulatkan ke atas!',
    canDo: ['Membulatkan bilangan hingga ribuan terdekat', 'Menggunakan estimasi sebelum menghitung'], generator: 's4_neg_10k',
  },
  {
    code: 'S4-G-09', stage: 'S4', strand: 'geometry', title: 'Luas & Keliling Persegi Panjang', englishTitle: 'Area & Perimeter of Rectangles',
    conceptSummary: 'Luas = panjang × lebar (satuan cm²). Keliling = 2 × (panjang + lebar) (satuan cm).',
    exampleBox: 'p = 9 cm, l = 4 cm → Luas = 36 cm², Keliling = 26 cm', cambyHint: 'Jangan tertukar! Luas itu ISI bagian dalam (dikali), Keliling itu PAGAR luar (dijumlah).',
    canDo: ['Menghitung luas persegi dan persegi panjang', 'Membedakan soal luas dan keliling'], generator: 's4_area_perim',
  },
  {
    code: 'S4-G-10', stage: 'S4', strand: 'geometry', title: 'Jenis Segitiga & Segi Empat', englishTitle: 'Triangles & Quadrilaterals',
    conceptSummary: 'Segitiga: sama sisi (3 sisi sama), sama kaki (2 sisi sama), sembarang. Segi empat: trapesium, jajar genjang, belah ketupat.',
    exampleBox: 'Segitiga sama sisi punya 3 sisi sama panjang & 3 sudut 60°', cambyHint: 'Perhatikan tanda panjang sisi yang sama dan sisi yang sejajar.',
    canDo: ['Mengklasifikasi jenis segitiga berdasarkan sisinya', 'Mengenali sifat jajar genjang, belah ketupat, dan trapesium'], generator: 's4_triangles',
  },
  {
    code: 'S4-G-11', stage: 'S4', strand: 'geometry', title: 'Koordinat Kuadran Pertama (x, y)', englishTitle: 'Coordinates in First Quadrant',
    conceptSummary: 'Posisi titik ditulis (x, y): baca mendatar (sumbu X) terlebih dahulu, lalu naik vertikal (sumbu Y).',
    exampleBox: 'Titik (4, 2) = 4 langkah ke kanan, 2 langkah ke atas', cambyHint: 'Ingat trik "Jalan dulu di lorong (X), baru naik lift (Y)"!',
    canDo: ['Membaca koordinat titik (x, y)', 'Menentukan titik hasil pergeseran sederhana'], generator: 's4_coords',
  },
  {
    code: 'S4-G-12', stage: 'S4', strand: 'geometry', title: 'Konversi Satuan Metrik (mm, cm, m, km)', englishTitle: 'Metric Unit Conversions',
    conceptSummary: '1 km = 1.000 m · 1 m = 100 cm · 1 cm = 10 mm. Turun tangga dikali, naik tangga dibagi.',
    exampleBox: '3,5 km = 3.500 m · 450 cm = 4,5 m', cambyHint: 'Cek hubungan satuannya: cm↔m pakai 100, m↔km pakai 1.000!',
    canDo: ['Mengonversi panjang antara mm, cm, m, dan km', 'Menyelesaikan soal konversi satuan'], generator: 's4_metric',
  },
  {
    code: 'S4-G-13', stage: 'S4', strand: 'geometry', title: 'Jadwal Waktu & Timetable', englishTitle: 'Timetables & Time Intervals',
    conceptSummary: 'Membaca jadwal kereta/pelajaran dan menghitung selisih waktu antar jadwal.',
    exampleBox: 'Kereta berangkat 09.40, tiba 11.15 → lama 1 jam 35 menit', cambyHint: 'Hitung sampai jam bulat terdekat dulu (09.40→10.00 = 20 mnt), lalu lanjutkan!',
    canDo: ['Membaca tabel jadwal (timetable)', 'Menghitung selisih waktu melewati pergantian jam'], generator: 's3_time_dur',
  },
  {
    code: 'S4-S-14', stage: 'S4', strand: 'statistics', title: 'Grafik Garis & Dot Plot', englishTitle: 'Line Graphs & Dot Plots',
    conceptSummary: 'Grafik garis menunjukkan perubahan data dari waktu ke waktu (misal suhu atau pertumbuhan tanaman).',
    exampleBox: 'Garis naik tajam artinya peningkatan paling cepat', cambyHint: 'Cocokkan titik pada sumbu mendatar (waktu) dengan nilainya di sumbu tegak.',
    canDo: ['Menafsirkan tren naik dan turun pada grafik garis', 'Menghitung selisih nilai antar titik waktu'], generator: 's4_charts',
  },
  {
    code: 'S4-S-15', stage: 'S4', strand: 'statistics', title: 'Pemecahan Masalah Cambridge Stage 4', englishTitle: 'Cambridge Problem Solving S4',
    conceptSummary: 'Tantangan logika dan soal cerita multi-langkah khas Cambridge Stage 4.',
    exampleBox: 'Gunakan model batang (bar model) untuk memvisualisasikan soal', cambyHint: 'Tulis informasi yang diketahui satu per satu, jangan buru-buru menebak.',
    canDo: ['Menyelesaikan soal cerita multi-langkah Stage 4', 'Menggabungkan konsep luas, pecahan, dan operasi hitung'], generator: 's4_word',
  },

  // ================= STAGE 5 (15 MODULES) =================
  {
    code: 'S5-N-01', stage: 'S5', strand: 'number', title: 'Urutan Operasi Hitung (BODMAS)', englishTitle: 'Order of Operations (BODMAS)',
    conceptSummary: 'Kerjakan dalam Kurung dulu, lalu Pangkat, lalu Kali/Bagi (dari kiri ke kanan), terakhir Tambah/Kurang.',
    exampleBox: '4 + 3 × 5 = 4 + 15 = 19 (BUKAN 35!)', cambyHint: 'Perkalian & pembagian selalu lebih kuat daripada penjumlahan & pengurangan!',
    canDo: ['Menerapkan aturan BODMAS tanpa terjebak', 'Menyelesaikan operasi hitung bertanda kurung'], generator: 's5_bodmas',
  },
  {
    code: 'S5-N-02', stage: 'S5', strand: 'number', title: 'Perkalian & Pembagian Bilangan Besar', englishTitle: 'Multi-Digit × and ÷',
    conceptSummary: 'Mengalikan bilangan 2–3 digit dan membagi dengan bilangan 1–2 digit secara sistematis.',
    exampleBox: '24 × 15 = (24 × 10) + (24 × 5) = 240 + 120 = 360', cambyHint: 'Pecah pengali menjadi puluhan dan satuan, lalu jumlahkan hasilnya!',
    canDo: ['Menghitung perkalian 2 digit × 2 digit', 'Menghitung pembagian bilangan besar'], generator: 's5_mul_div_large',
  },
  {
    code: 'S5-N-03', stage: 'S5', strand: 'number', title: 'Operasi Pecahan Berpenyebut Beda', englishTitle: 'Fractions with Different Denominators',
    conceptSummary: 'Samakan penyebutnya terlebih dahulu memakai KPK sebelum menjumlah atau mengurangi pecahan.',
    exampleBox: '½ + ⅓ = 3/6 + 2/6 = 5/6', cambyHint: 'Cari kelipatan bersama terkecil dari kedua penyebut, lalu sesuaikan pembilangnya.',
    canDo: ['Menyamakan penyebut pecahan', 'Menjumlah dan mengurangi pecahan berpenyebut beda'], generator: 's5_frac_ops',
  },
  {
    code: 'S5-N-04', stage: 'S5', strand: 'number', title: 'Hubungan Pecahan, Desimal & Persen', englishTitle: 'Fractions, Decimals & Percentages',
    conceptSummary: 'Persen berarti "per seratus" (%). ¾ = 0,75 = 75% · ⅕ = 0,2 = 20%.',
    exampleBox: '25% dari 80 = ¼ × 80 = 20', cambyHint: '10% tinggal dibagi 10; 25% tinggal dibagi 4; 50% tinggal dibagi 2!',
    canDo: ['Mengonversi pecahan, desimal, dan persen', 'Menghitung persentase dari suatu bilangan'], generator: 's5_dec_pct',
  },
  {
    code: 'S5-N-05', stage: 'S5', strand: 'number', title: 'Pengenalan Rasio & Perbandingan', englishTitle: 'Introduction to Ratio',
    conceptSummary: 'Rasio membandingkan dua kuantitas, misal 2 : 3 artinya setiap 2 bagian A ada 3 bagian B.',
    exampleBox: 'Rasio merah : biru = 2 : 3. Jika merah 6, maka biru = 9', cambyHint: 'Lihat dikali berapa bagian yang diketahui, lalu kalikan bagian lainnya dengan angka sama!',
    canDo: ['Menyederhanakan perbandingan rasio', 'Mencari nilai bagian dari rasio'], generator: 's5_ratio',
  },
  {
    code: 'S5-N-06', stage: 'S5', strand: 'number', title: 'Bilangan Prima, Kuadrat & Kubik', englishTitle: 'Prime, Square & Cube Numbers',
    conceptSummary: 'Prima hanya punya 2 faktor (2, 3, 5, 7, 11...). Kuadrat = n × n (misal 6² = 36).',
    exampleBox: '7² = 49 · 3³ = 27 · Bilangan prima genap satu-satunya adalah 2', cambyHint: 'Ingat: 1 BUKAN bilangan prima karena hanya punya 1 faktor!',
    canDo: ['Mengidentifikasi bilangan prima sampai 50', 'Menghitung bilangan kuadrat dan akar kuadrat dasar'], generator: 's5_primes_sq',
  },
  {
    code: 'S5-N-07', stage: 'S5', strand: 'number', title: 'Operasi Bilangan Desimal', englishTitle: 'Operations with Decimals',
    conceptSummary: 'Menjumlah, mengurangi, serta mengalikan bilangan desimal dengan 10, 100, dan bilangan bulat.',
    exampleBox: '3,45 × 10 = 34,5 · 0,6 × 4 = 2,4', cambyHint: 'Dikali 10 geser koma 1 langkah ke kanan; dibagi 10 geser 1 langkah ke kiri.',
    canDo: ['Mengalikan dan membagi desimal dengan 10 dan 100', 'Menghitung operasi desimal sederhana'], generator: 's4_decimals',
  },
  {
    code: 'S5-G-08', stage: 'S5', strand: 'geometry', title: 'Sudut pada Garis Lurus & Segitiga', englishTitle: 'Angles on a Line & in Triangles',
    conceptSummary: 'Jumlah sudut pada garis lurus = 180°. Jumlah 3 sudut dalam segitiga selalu tepat 180°.',
    exampleBox: 'Segitiga bersudut 50° dan 60° → sudut ke-3 = 180° − 110° = 70°', cambyHint: 'Ingat angka sakti 180°! Kurangkan 180° dengan jumlah sudut yang sudah diketahui.',
    canDo: ['Menghitung sudut hilang pada garis lurus', 'Menghitung sudut ketiga pada segitiga'], generator: 's5_angles_tri',
  },
  {
    code: 'S5-G-09', stage: 'S5', strand: 'geometry', title: 'Luas Segitiga & Bangun Gabungan', englishTitle: 'Area of Triangles & Compound Shapes',
    conceptSummary: 'Luas segitiga = ½ × alas × tinggi. Bangun gabungan dipecah menjadi beberapa persegi panjang.',
    exampleBox: 'Alas 10 cm, tinggi 6 cm → Luas = ½ × 10 × 6 = 30 cm²', cambyHint: 'Jangan lupa bagi 2 untuk luas segitiga karena segitiga adalah setengah persegi panjang!',
    canDo: ['Menghitung luas segitiga dengan tepat', 'Memecah bangun bentuk L menjadi dua persegi panjang'], generator: 's5_area_tri',
  },
  {
    code: 'S5-G-10', stage: 'S5', strand: 'geometry', title: 'Volume Kubus & Balok', englishTitle: 'Volume of Cubes & Cuboids',
    conceptSummary: 'Volume balok = panjang × lebar × tinggi (satuan cm³). Volume kubus = sisi × sisi × sisi.',
    exampleBox: 'Balok 5 cm × 4 cm × 3 cm → Volume = 60 cm³', cambyHint: 'Kalikan ketiga ukurannya: panjang × lebar × tinggi!',
    canDo: ['Menghitung volume kubus dan balok', 'Mencari tinggi balok jika volume diketahui'], generator: 's5_volume',
  },
  {
    code: 'S5-G-11', stage: 'S5', strand: 'geometry', title: 'Translasi & Refleksi Koordinat', englishTitle: 'Coordinate Translation & Reflection',
    conceptSummary: 'Translasi menggeser titik ke kanan (+x), kiri (−x), atas (+y), atau bawah (−y).',
    exampleBox: '(2, 3) digeser 4 kanan & 1 atas → (6, 4)', cambyHint: 'Kanan/kiri mengubah angka pertama (x), atas/bawah mengubah angka kedua (y).',
    canDo: ['Menentukan koordinat baru setelah translasi', 'Memahami pencerminan titik pada sumbu'], generator: 's4_coords',
  },
  {
    code: 'S5-S-12', stage: 'S5', strand: 'statistics', title: 'Mean (Rata-Rata), Median & Modus', englishTitle: 'Mean, Median & Mode',
    conceptSummary: 'Mean = jumlah semua data ÷ banyak data. Median = nilai tengah setelah diurutkan. Modus = paling sering muncul.',
    exampleBox: 'Data 4, 6, 8 → Mean = (4+6+8)÷3 = 6 · Median = 6', cambyHint: 'Untuk Median, WAJIB urutkan data dari kecil ke besar dulu ya!',
    canDo: ['Menghitung rata-rata (mean) sekumpulan data', 'Menemukan median dan modus data'], generator: 's5_stats',
  },
  {
    code: 'S5-S-13', stage: 'S5', strand: 'statistics', title: 'Skala Peluang (Probability)', englishTitle: 'Probability Scale',
    conceptSummary: 'Peluang = (banyak kejadian yang diinginkan) ÷ (total semua kemungkinan). Bernilai 0 (mustahil) sampai 1 (pasti).',
    exampleBox: 'Melempar dadu: peluang muncul angka genap = 3/6 = ½', cambyHint: 'Hitung ada berapa hasil yang sesuai, lalu bagi dengan total semua kemungkinan!',
    canDo: ['Menghitung peluang sederhana dalam pecahan', 'Memahami istilah mustahil, seimbang, dan pasti'], generator: 's5_prob',
  },
  {
    code: 'S5-S-14', stage: 'S5', strand: 'statistics', title: 'Interpretasi Data & Grafik Ganda', englishTitle: 'Data Interpretation',
    conceptSummary: 'Membandingkan dua set data dalam satu tabel/grafik untuk mengambil kesimpulan yang tepat.',
    exampleBox: 'Bandingkan selisih nilai maksimum dan minimum (Range/Jangkauan)', cambyHint: 'Jangkauan (Range) = Nilai Terbesar dikurangi Nilai Terkecil.',
    canDo: ['Menghitung jangkauan (range) data', 'Menarik kesimpulan dari perbandingan data'], generator: 's5_stats',
  },
  {
    code: 'S5-S-15', stage: 'S5', strand: 'statistics', title: 'Pemecahan Masalah Cambridge Stage 5', englishTitle: 'Cambridge Problem Solving S5',
    conceptSummary: 'Soal terapan lintas topik (persen, rasio, volume, rata-rata) standar Cambridge Stage 5.',
    exampleBox: 'Pecah masalah besar jadi langkah-langkah kecil terukur', cambyHint: 'Cek satuan akhir yang diminta soal sebelum memilih jawaban.',
    canDo: ['Menyelesaikan soal aplikasi persen dan rasio', 'Menggunakan penalaran logis multi-tahap'], generator: 's5_word',
  },

  // ================= STAGE 6 (15 MODULES) =================
  {
    code: 'S6-N-01', stage: 'S6', strand: 'number', title: 'Bilangan Bulat Positif & Negatif', englishTitle: 'Integers & Directed Numbers',
    conceptSummary: 'Menjumlah dan mengurangi bilangan bulat negatif serta menghitung selisih melewati nol.',
    exampleBox: '−5 + 9 = 4 · Selisih antara −6 dan +8 adalah 14', cambyHint: 'Bayangkan termometer atau lift lantai basement: naik berarti (+), turun berarti (−).',
    canDo: ['Mengoperasikan bilangan bulat negatif', 'Menghitung selisih dua bilangan beda tanda'], generator: 's6_integers',
  },
  {
    code: 'S6-N-02', stage: 'S6', strand: 'number', title: 'Perkalian & Pembagian Pecahan', englishTitle: 'Multiplying & Dividing Fractions',
    conceptSummary: 'Kali pecahan: atas × atas, bawah × bawah. Bagi pecahan: balik pecahan kedua lalu kalikan!',
    exampleBox: '⅔ × ¾ = 6/12 = ½ · ½ ÷ ¼ = ½ × 4/1 = 2', cambyHint: 'Untuk pembagian pecahan, ingat mantra "Tetap – Ubah (×) – Balik"!',
    canDo: ['Mengalikan pecahan biasa dengan pecahan/bilangan bulat', 'Membagi pecahan dengan metode kebalikan'], generator: 's6_frac_mul_div',
  },
  {
    code: 'S6-N-03', stage: 'S6', strand: 'number', title: 'Persentase, Diskon & Kenaikan Harga', englishTitle: 'Percentages, Discounts & Increase',
    conceptSummary: 'Menghitung potongan harga (diskon) dan persentase perubahan dalam konteks transaksi nyata.',
    exampleBox: 'Harga Rp200.000 diskon 20% → potongan Rp40.000, bayar Rp160.000', cambyHint: 'Cari 10%-nya dulu (coret 1 nol), lalu kalikan sesuai persen diskon!',
    canDo: ['Menghitung harga setelah diskon persentase', 'Menghitung persentase kenaikan/penurunan'], generator: 's6_pct_discount',
  },
  {
    code: 'S6-N-04', stage: 'S6', strand: 'number', title: 'Rasio, Proporsi & Skala Peta', englishTitle: 'Ratio, Proportion & Scale',
    conceptSummary: 'Membagi total kuantitas sesuai rasio dan menggunakan metode satuan (unitary method).',
    exampleBox: 'Rp50.000 dibagi rasio 2 : 3 (total 5 bagian) → Rp20.000 & Rp30.000', cambyHint: 'Jumlahkan angka rasionya dulu untuk tahu nilai 1 bagian!',
    canDo: ['Membagi jumlah berdasarkan rasio tertentu', 'Menyelesaikan soal perbandingan senilai'], generator: 's6_ratio_prop',
  },
  {
    code: 'S6-N-05', stage: 'S6', strand: 'number', title: 'Aljabar Awal & Persamaan Linear', englishTitle: 'Early Algebra & Equations',
    conceptSummary: 'Huruf (x, n) mewakili bilangan yang belum diketahui. Lakukan operasi kebalikan untuk menemukan nilainya.',
    exampleBox: '3x + 5 = 20 → 3x = 15 → x = 5', cambyHint: 'Pindahkan angka tanpa huruf dulu dengan operasi kebalikan (+ jadi −, × jadi ÷).',
    canDo: ['Menyelesaikan persamaan 1 dan 2 langkah', 'Menyubstitusi nilai variabel ke bentuk aljabar'], generator: 's6_algebra',
  },
  {
    code: 'S6-N-06', stage: 'S6', strand: 'number', title: 'Barisan & Rumus Suku ke-n', englishTitle: 'Sequences & nth Term',
    conceptSummary: 'Menemukan suku tertentu pada barisan aritmetika memakai pola selisih tetap.',
    exampleBox: 'Barisan 4, 7, 10, 13... → rumus 3n + 1, suku ke-10 = 31', cambyHint: 'Lihat lompatan antar suku (d), kalikan dengan n, lalu cocokkan dengan suku pertama!',
    canDo: ['Menentukan rumus pola barisan sederhana', 'Menghitung suku ke-10 atau ke-20 tanpa mengurutkan'], generator: 's6_nth_term',
  },
  {
    code: 'S6-G-07', stage: 'S6', strand: 'geometry', title: 'Lingkaran: Jari-Jari, Diameter & Keliling', englishTitle: 'Circles: Radius, Diameter & Circumference',
    conceptSummary: 'Diameter (d) = 2 × jari-jari (r). Keliling = π × d (dengan π ≈ 22/7 atau 3,14).',
    exampleBox: 'r = 7 cm → d = 14 cm → Keliling = 22/7 × 14 = 44 cm', cambyHint: 'Cek apakah soal memberi jari-jari (r) atau diameter (d) ya!',
    canDo: ['Menghubungkan jari-jari dan diameter lingkaran', 'Menghitung keliling dan luas lingkaran dasar'], generator: 's6_circles',
  },
  {
    code: 'S6-G-08', stage: 'S6', strand: 'geometry', title: 'Sudut Poligon & Sudut Bertolak Belakang', englishTitle: 'Angles in Polygons & Intersections',
    conceptSummary: 'Sudut satu putaran penuh = 360°. Jumlah sudut dalam segi empat = 360°.',
    exampleBox: 'Segi empat bersudut 90°, 90°, 75° → sudut ke-4 = 105°', cambyHint: 'Ingat: Segitiga = 180°, Segi Empat & Putaran Penuh = 360°!',
    canDo: ['Menghitung sudut hilang pada segi empat & titik temu', 'Menggunakan sifat sudut bertolak belakang'], generator: 's6_poly_angles',
  },
  {
    code: 'S6-G-09', stage: 'S6', strand: 'geometry', title: 'Volume & Luas Permukaan Prisma/Balok', englishTitle: 'Volume & Surface Area',
    conceptSummary: 'Luas permukaan kubus = 6 × s². Luas permukaan balok = 2 × (pl + pt + lt).',
    exampleBox: 'Kubus sisi 5 cm → Volume = 125 cm³, Luas Permukaan = 150 cm²', cambyHint: 'Kubus punya 6 sisi persegi yang sama persis—cari luas 1 sisi lalu kali 6!',
    canDo: ['Menghitung luas permukaan kubus dan balok', 'Membedakan soal volume dan luas permukaan'], generator: 's6_vol_surf',
  },
  {
    code: 'S6-G-10', stage: 'S6', strand: 'geometry', title: 'Kecepatan, Jarak & Waktu', englishTitle: 'Speed, Distance & Time',
    conceptSummary: 'Jarak = Kecepatan × Waktu · Kecepatan = Jarak ÷ Waktu · Waktu = Jarak ÷ Kecepatan.',
    exampleBox: '60 km/jam selama 2,5 jam → Jarak = 150 km', cambyHint: 'Ingat segitiga J-K-W: Jarak di puncak, Kecepatan dan Waktu di bawah!',
    canDo: ['Menghitung jarak, kecepatan, dan waktu tempuh', 'Mengonversi menit ke jam dalam soal kecepatan'], generator: 's6_speed',
  },
  {
    code: 'S6-G-11', stage: 'S6', strand: 'geometry', title: 'Transformasi & Koordinat 4 Kuadran', englishTitle: '4-Quadrant Coordinates',
    conceptSummary: 'Koordinat dengan bilangan negatif di kuadran 1–4 serta pencerminan terhadap sumbu X dan Y.',
    exampleBox: '(3, 4) dicerminkan ke sumbu Y → (−3, 4)', cambyHint: 'Cermin di sumbu Y membalik tanda X; cermin di sumbu X membalik tanda Y.',
    canDo: ['Membaca dan menggeser titik di 4 kuadran', 'Menentukan hasil pencerminan titik'], generator: 's4_coords',
  },
  {
    code: 'S6-S-12', stage: 'S6', strand: 'statistics', title: 'Diagram Lingkaran (Pie Charts)', englishTitle: 'Pie Charts & Data Proportions',
    conceptSummary: 'Satu lingkaran penuh bernilai 100% atau 360°. Setiap juring menunjukkan proporsi kategori.',
    exampleBox: '90° pada pie chart = ¼ = 25% dari total responden', cambyHint: 'Ubah sudut/persen menjadi pecahan sederhana dari total data!',
    canDo: ['Menghitung jumlah data dari persentase pie chart', 'Mengonversi sudut juring ke pecahan/persen'], generator: 's6_pie_prob',
  },
  {
    code: 'S6-S-13', stage: 'S6', strand: 'statistics', title: 'Peluang Eksperimental & Gabungan', englishTitle: 'Experimental & Combined Probability',
    conceptSummary: 'Menghitung peluang dari percobaan dadu, koin, atau pengambilan kartu tanpa/dengan pengembalian.',
    exampleBox: 'Peluang bukan merah = 1 − Peluang merah', cambyHint: 'Total peluang semua kemungkinan selalu tepat 1!',
    canDo: ['Menghitung peluang komplemen (bukan kejadian A)', 'Memprediksi frekuensi harapan dari peluang'], generator: 's6_pie_prob',
  },
  {
    code: 'S6-S-14', stage: 'S6', strand: 'statistics', title: 'Penalaran Logika & Soal Non-Rutin', englishTitle: 'Non-Routine Logic Problems',
    conceptSummary: 'Melatih strategi bekerja mundur (working backwards), eliminasi, dan pola untuk soal olimpiade/Cambridge.',
    exampleBox: 'Suatu angka × 3 lalu + 4 hasilnya 25 → mundur: (25−4)÷3 = 7', cambyHint: 'Coba kerja MUNDUR dari hasil akhir memakai operasi kebalikannya!',
    canDo: ['Menerapkan strategi bekerja mundur', 'Memecahkan teka-teki logika bilangan'], generator: 's6_algebra',
  },
  {
    code: 'S6-S-15', stage: 'S6', strand: 'statistics', title: 'Simulasi Cambridge Primary Checkpoint', englishTitle: 'Cambridge Primary Checkpoint Mock',
    conceptSummary: 'Evaluasi komprehensif standar kelulusan Cambridge Primary (Stage 6) mencakup seluruh 3 cabang materi.',
    exampleBox: 'Target Kelulusan: Akurasi ≥ 80% untuk Sertifikat Distinction!', cambyHint: 'Kerjakan tenang, teliti membaca satuan dan kata kunci—kamu pasti bisa!',
    canDo: ['Menyelesaikan evaluasi lintas-topik Stage 6', 'Meraih kesiapan penuh menuju matematika SMP/Lower Secondary'], generator: 's6_checkpoint',
  },
];

export const CAMBRIDGE_MODULES: CambridgeModule[] = RAW_MODULES.map((m, idx) => ({
  id: m.code,
  code: m.code,
  stage: m.stage,
  strand: m.strand,
  order: idx + 1,
  title: m.title,
  englishTitle: m.englishTitle,
  durationMin: m.stage === 'EY' || m.stage === 'S1' ? 10 : 15,
  conceptSummary: m.conceptSummary,
  exampleBox: m.exampleBox,
  cambyHint: m.cambyHint,
  canDoChecklist: m.canDo,
  generator: m.generator,
}));

export function getModulesByStage(stage: StageId): CambridgeModule[] {
  return CAMBRIDGE_MODULES.filter((m) => m.stage === stage);
}

export function getModuleById(id: string): CambridgeModule | undefined {
  return CAMBRIDGE_MODULES.find((m) => m.id === id);
}

export const TOTAL_MODULES = CAMBRIDGE_MODULES.length; // 96 modules!
