import type { GeneratorKind, StageId } from './curriculum';

export interface MathQuestion {
  id: string;
  prompt: string;
  spokenPrompt: string;
  visual?: string;
  options: string[];
  correctAnswer: string;
  hint: string;
  explanation: string;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function numericOptions(correct: number, spread = 5, minVal = 0, suffix = ''): string[] {
  const set = new Set<number>([correct]);
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const delta = randInt(-spread, spread);
    const candidate = correct + (delta === 0 ? 1 : delta);
    if (candidate >= minVal && candidate !== correct) {
      set.add(candidate);
    }
  }
  let fallback = correct + 1;
  while (set.size < 4) {
    if (!set.has(fallback)) set.add(fallback);
    fallback++;
  }
  return shuffle(Array.from(set)).map((n) => `${n}${suffix}`);
}

const FRUITS = ['🍎', '🍊', '🍓', '🍌', '🍇', '🍉', '⭐', '🎈'] as const;

function makeSingleQuestion(kind: GeneratorKind, idx: number): MathQuestion {
  const id = `${kind}_${idx}_${Math.random().toString(36).slice(2, 6)}`;

  switch (kind) {
    case 'ey_count_5': {
      const n = randInt(1, 5);
      const icon = pick(FRUITS);
      const vis = Array.from({ length: n }, () => icon).join('  ');
      return {
        id,
        prompt: 'Ada berapa banyak gambar di bawah ini?',
        spokenPrompt: 'Ayo hitung bersama, ada berapa banyak gambar di layar?',
        visual: vis,
        options: numericOptions(n, 3, 1),
        correctAnswer: String(n),
        hint: 'Tunjuk satu per satu dari kiri ke kanan sambil dihitung pelan ya!',
        explanation: `Jika dihitung satu per satu, jumlah gambarnya ada ${n}.`,
      };
    }

    case 'ey_count_10': {
      const n = randInt(5, 10);
      const icon = pick(FRUITS);
      const row1 = Array.from({ length: Math.min(5, n) }, () => icon).join(' ');
      const row2 = n > 5 ? '\n' + Array.from({ length: n - 5 }, () => icon).join(' ') : '';
      return {
        id,
        prompt: 'Hitung jumlah seluruh benda berikut dengan teliti!',
        spokenPrompt: 'Hitung jumlah seluruh benda berikut dengan teliti ya!',
        visual: `${row1}${row2}`,
        options: numericOptions(n, 3, 1),
        correctAnswer: String(n),
        hint: 'Baris atas ada 5 benda. Lanjutkan menghitung baris bawahnya: 6, 7...',
        explanation: `Baris atas ada 5 dan baris bawah ada ${n - 5}, jadi seluruhnya ada ${n}.`,
      };
    }

    case 'ey_compare': {
      const a = randInt(2, 9);
      let b = randInt(2, 9);
      while (b === a) b = randInt(2, 9);
      const askMore = Math.random() > 0.5;
      const correct = askMore ? Math.max(a, b) : Math.min(a, b);
      return {
        id,
        prompt: askMore
          ? `Mana bilangan yang LEBIH BANYAK antara ${a} dan ${b}?`
          : `Mana bilangan yang LEBIH SEDIKIT antara ${a} dan ${b}?`,
        spokenPrompt: askMore
          ? `Mana yang lebih banyak antara ${a} dan ${b}?`
          : `Mana yang lebih sedikit antara ${a} dan ${b}?`,
        visual: `Kelompok A: ${'🔴'.repeat(a)}\nKelompok B: ${'🔵'.repeat(b)}`,
        options: shuffle([String(a), String(b), 'Sama banyak', String(a + b)]),
        correctAnswer: String(correct),
        hint: 'Bandingkan panjang barisan bola merah dan bola biru!',
        explanation: `${Math.max(a, b)} lebih banyak daripada ${Math.min(a, b)}.`,
      };
    }

    case 'ey_add_5': {
      const a = randInt(1, 3);
      const b = randInt(1, 5 - a);
      const icon = pick(FRUITS);
      return {
        id,
        prompt: `Berapa jumlah seluruhnya: ${a} + ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} ditambah ${b}?`,
        visual: `${icon.repeat(a)}  +  ${icon.repeat(b)}`,
        options: numericOptions(a + b, 3, 1),
        correctAnswer: String(a + b),
        hint: 'Gabungkan kelompok kiri dan kanan, lalu hitung semuanya dari 1!',
        explanation: `${a} digabung dengan ${b} menghasilkan ${a + b}.`,
      };
    }

    case 'ey_sub_5': {
      const a = randInt(3, 6);
      const b = randInt(1, a - 1);
      return {
        id,
        prompt: `Ada ${a} kue di piring. Dimakan ${b} kue. Berapa sisa kuenya?`,
        spokenPrompt: `Ada ${a} kue di piring. Dimakan ${b} kue. Berapa sisa kuenya?`,
        visual: `${'🧁'.repeat(a - b)} ${'❌'.repeat(b)}`,
        options: numericOptions(a - b, 3, 0),
        correctAnswer: String(a - b),
        hint: 'Hitung kue yang masih utuh (yang tidak dicoret)!',
        explanation: `${a} dikurangi ${b} sisanya adalah ${a - b} kue.`,
      };
    }

    case 'ey_shapes': {
      const items = [
        { q: 'Bangun datar yang memiliki 3 sisi lurus disebut...', a: 'Segitiga', v: '🔺', opts: ['Segitiga', 'Lingkaran', 'Persegi', 'Bintang'] },
        { q: 'Bangun datar yang bulat dan tidak punya sudut tajam disebut...', a: 'Lingkaran', v: '⭕', opts: ['Lingkaran', 'Segitiga', 'Persegi', 'Persegi Panjang'] },
        { q: 'Bangun datar dengan 4 sisi yang sama panjang disebut...', a: 'Persegi', v: '🟥', opts: ['Persegi', 'Segitiga', 'Lingkaran', 'Oval'] },
      ];
      const item = pick(items);
      return {
        id,
        prompt: item.q,
        spokenPrompt: item.q,
        visual: item.v,
        options: shuffle([...item.opts]),
        correctAnswer: item.a,
        hint: 'Perhatikan bentuk gambar dan hitung jumlah sisinya!',
        explanation: `${item.a} memiliki ciri persis seperti pada pertanyaan.`,
      };
    }

    case 'ey_size': {
      const items = [
        { q: 'Di antara benda berikut, mana yang paling PANJANG?', a: 'Bus Sekolah', opts: ['Bus Sekolah', 'Pensil', 'Penghapus', 'Koin'] },
        { q: 'Di antara hewan berikut, mana yang paling BERAT?', a: 'Gajah', opts: ['Gajah', 'Kucing', 'Kelinci', 'Semut'] },
        { q: 'Di antara benda berikut, mana yang paling PENDEK?', a: 'Klip Kertas', opts: ['Klip Kertas', 'Meja Belajar', 'Pintu Rumah', 'Tangga'] },
      ];
      const item = pick(items);
      return {
        id,
        prompt: item.q,
        spokenPrompt: item.q,
        options: shuffle([...item.opts]),
        correctAnswer: item.a,
        hint: 'Bayangkan ukuran asli benda-benda tersebut di dunia nyata!',
        explanation: `${item.a} adalah pilihan yang paling tepat.`,
      };
    }

    case 'ey_patterns': {
      const sets = [
        { seq: '🔴 🔵 🔴 🔵 🔴 ...', ans: '🔵', opts: ['🔵', '🔴', '🟢', '🟡'] },
        { seq: '⭐ 🌙 ⭐ 🌙 ⭐ ...', ans: '🌙', opts: ['🌙', '⭐', '☀️', '☁️'] },
        { seq: '🍎 🍎 🍌 🍎 🍎 ...', ans: '🍌', opts: ['🍌', '🍎', '🍇', '🍊'] },
      ];
      const s = pick(sets);
      return {
        id,
        prompt: 'Gambar apa yang tepat untuk melanjutkan pola berikut?',
        spokenPrompt: 'Gambar apa yang tepat untuk melanjutkan pola di layar?',
        visual: s.seq,
        options: shuffle([...s.opts]),
        correctAnswer: s.ans,
        hint: 'Baca polanya berulang seperti irama lagu!',
        explanation: `Mengikuti aturan pola yang berulang, gambar selanjutnya adalah ${s.ans}.`,
      };
    }

    // ============ STAGE 1 ============
    case 's1_count_20': {
      const n = randInt(11, 19);
      const askAfter = Math.random() > 0.5;
      const ans = askAfter ? n + 1 : n - 1;
      return {
        id,
        prompt: askAfter
          ? `Bilangan tepat SESUDAH ${n} adalah...`
          : `Bilangan tepat SEBELUM ${n} adalah...`,
        spokenPrompt: askAfter ? `Bilangan tepat sesudah ${n} adalah?` : `Bilangan tepat sebelum ${n} adalah?`,
        visual: askAfter ? `${n} → [ ? ]` : `[ ? ] → ${n}`,
        options: numericOptions(ans, 3, 1),
        correctAnswer: String(ans),
        hint: askAfter ? 'Hitung maju 1 langkah!' : 'Hitung mundur 1 langkah!',
        explanation: askAfter ? `Sesudah ${n} adalah ${ans}.` : `Sebelum ${n} adalah ${ans}.`,
      };
    }

    case 's1_place_value': {
      const ones = randInt(1, 9);
      const n = 10 + ones;
      return {
        id,
        prompt: `Bilangan ${n} terdiri dari 1 puluhan dan berapa satuan?`,
        spokenPrompt: `Bilangan ${n} terdiri dari 1 puluhan dan berapa satuan?`,
        visual: `${n} = 10 + [ ? ]`,
        options: numericOptions(ones, 4, 1),
        correctAnswer: String(ones),
        hint: 'Lihat angka di bagian belakang (satuan)!',
        explanation: `${n} = 1 puluhan (10) + ${ones} satuan.`,
      };
    }

    case 's1_bonds_10': {
      const a = randInt(1, 9);
      const ans = 10 - a;
      return {
        id,
        prompt: `Pasangan 10: ${a} + [ ? ] = 10`,
        spokenPrompt: `${a} ditambah berapa supaya hasilnya 10?`,
        visual: `${a} + ? = 10`,
        options: numericOptions(ans, 4, 1),
        correctAnswer: String(ans),
        hint: `Buka 10 jari tanganmu, lipat ${a} jari. Berapa yang tersisa?`,
        explanation: `${a} + ${ans} = 10.`,
      };
    }

    case 's1_add_20': {
      const a = randInt(6, 12);
      const b = randInt(2, 20 - a);
      const ans = a + b;
      return {
        id,
        prompt: `Hitung hasil penjumlahan: ${a} + ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} ditambah ${b}?`,
        visual: `${a} + ${b} = ?`,
        options: numericOptions(ans, 4, 5),
        correctAnswer: String(ans),
        hint: `Simpan ${a} di kepala, lalu hitung maju ${b} langkah!`,
        explanation: `${a} + ${b} = ${ans}.`,
      };
    }

    case 's1_sub_20': {
      const a = randInt(10, 19);
      const b = randInt(2, 8);
      const ans = a - b;
      return {
        id,
        prompt: `Hitung hasil pengurangan: ${a} − ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} dikurangi ${b}?`,
        visual: `${a} − ${b} = ?`,
        options: numericOptions(ans, 4, 1),
        correctAnswer: String(ans),
        hint: `Hitung mundur ${b} langkah dari ${a}!`,
        explanation: `${a} − ${b} = ${ans}.`,
      };
    }

    case 's1_halves': {
      const half = randInt(2, 9);
      const total = half * 2;
      return {
        id,
        prompt: `Berapa SETENGAH (½) dari ${total} permen?`,
        spokenPrompt: `Berapa setengah dari ${total} permen?`,
        visual: `½ dari ${total} = ?`,
        options: numericOptions(half, 3, 1),
        correctAnswer: String(half),
        hint: `Bagi ${total} sama rata untuk 2 anak!`,
        explanation: `Karena ${half} + ${half} = ${total}, maka setengah dari ${total} adalah ${half}.`,
      };
    }

    case 's1_patterns': {
      const step = pick([2, 5]);
      const start = step === 2 ? randInt(1, 5) * 2 : 5;
      const ans = start + step * 3;
      return {
        id,
        prompt: `Lanjutkan pola bilangan berikut: ${start}, ${start + step}, ${start + step * 2}, [ ? ]`,
        spokenPrompt: `Lanjutkan pola bilangan ${start}, ${start + step}, ${start + step * 2}, berapa selanjutnya?`,
        visual: `${start} → ${start + step} → ${start + step * 2} → ?`,
        options: numericOptions(ans, 4, 2),
        correctAnswer: String(ans),
        hint: `Setiap langkah bertambah +${step}!`,
        explanation: `Polanya bertambah +${step}, jadi ${start + step * 2} + ${step} = ${ans}.`,
      };
    }

    case 's1_shapes': {
      const items = [
        { q: 'Benda manakah yang berbentuk KUBUS (bangun 3D)?', a: 'Dadu', opts: ['Dadu', 'Kertas HVS', 'Piring', 'Topi Kerucut'] },
        { q: 'Benda manakah yang berbentuk TABUNG?', a: 'Kaleng Susu', opts: ['Kaleng Susu', 'Bola Sepak', 'Dadu', 'Penggaris'] },
        { q: 'Berapa jumlah sudut pada sebuah Persegi Panjang?', a: '4 sudut', opts: ['4 sudut', '3 sudut', '5 sudut', '0 sudut'] },
      ];
      const item = pick(items);
      return {
        id,
        prompt: item.q,
        spokenPrompt: item.q,
        options: shuffle([...item.opts]),
        correctAnswer: item.a,
        hint: 'Bayangkan bentuk bendanya sehari-hari di rumah!',
        explanation: `${item.a} sesuai dengan sifat bangun yang ditanyakan.`,
      };
    }

    case 's1_time_oclock': {
      const hr = randInt(1, 11);
      const isHalf = Math.random() > 0.5;
      const ans = isHalf ? `${String(hr).padStart(2, '0')}.30` : `${String(hr).padStart(2, '0')}.00`;
      const prompt = isHalf
        ? `Jarum pendek di antara ${hr} dan ${hr + 1}, jarum panjang di angka 6. Pukul berapa itu?`
        : `Jarum pendek menunjuk angka ${hr} dan jarum panjang di angka 12. Pukul berapa itu?`;
      return {
        id,
        prompt,
        spokenPrompt: prompt,
        visual: isHalf ? `🕒 Jarum panjang di 6 (:30)` : `🕒 Jarum panjang di 12 (:00)`,
        options: shuffle([
          ans,
          `${String(hr).padStart(2, '0')}.${isHalf ? '00' : '30'}`,
          `${String(hr + 1).padStart(2, '0')}.00`,
          `${String(Math.max(1, hr - 1)).padStart(2, '0')}.30`,
        ]),
        correctAnswer: ans,
        hint: 'Jarum panjang di 12 = :00 (tepat), jarum panjang di 6 = :30 (setengah).',
        explanation: `Waktu yang ditunjukkan jam adalah pukul ${ans}.`,
      };
    }

    case 's1_pictogram': {
      const a = randInt(3, 6);
      const b = randInt(2, 6);
      const total = a + b;
      return {
        id,
        prompt: 'Lihat piktogram buah kesukaan kelas 1. Berapa TOTAL seluruh buah?',
        spokenPrompt: 'Lihat piktogram buah kesukaan berikut. Berapa total seluruh buah?',
        visual: `Apel   : ${'🍎'.repeat(a)} (${a})\nMangga : ${'🥭'.repeat(b)} (${b})`,
        options: numericOptions(total, 3, 3),
        correctAnswer: String(total),
        hint: 'Jumlahkan banyak apel dan banyak mangga!',
        explanation: `${a} apel + ${b} mangga = ${total} buah.`,
      };
    }

    case 's1_word': {
      const a = randInt(6, 12);
      const b = randInt(3, 7);
      const isAdd = Math.random() > 0.45;
      const ans = isAdd ? a + b : a - b;
      const prompt = isAdd
        ? `Nadia punya ${a} stiker bintang. Ibu memberinya ${b} stiker lagi. Berapa stiker Nadia sekarang?`
        : `Di keranjang ada ${a} jeruk. Sebanyak ${b} jeruk dimakan keluarga. Berapa sisa jeruk di keranjang?`;
      return {
        id,
        prompt,
        spokenPrompt: prompt,
        options: numericOptions(ans, 4, 1),
        correctAnswer: String(ans),
        hint: isAdd ? 'Kata "memberi lagi" artinya ditambah (+).' : 'Kata "dimakan" artinya dikurangi (−).',
        explanation: isAdd ? `${a} + ${b} = ${ans} stiker.` : `${a} − ${b} = ${ans} jeruk.`,
      };
    }

    // ============ STAGE 2 ============
    case 's2_place_100': {
      const tens = randInt(2, 9);
      const ones = randInt(1, 9);
      const n = tens * 10 + ones;
      return {
        id,
        prompt: `Pada bilangan ${n}, berapakah nilai angka ${tens}?`,
        spokenPrompt: `Pada bilangan ${n}, berapakah nilai angka ${tens}?`,
        visual: `${n} = [ ? ] + ${ones}`,
        options: shuffle([String(tens * 10), String(tens), String(ones * 10), String(tens * 100)]),
        correctAnswer: String(tens * 10),
        hint: `Angka ${tens} berada di posisi PULUHAN!`,
        explanation: `Angka ${tens} menempati nilai tempat puluhan, sehingga nilainya ${tens * 10}.`,
      };
    }

    case 's2_add_100': {
      const a = randInt(18, 56);
      const b = randInt(12, 39);
      const ans = a + b;
      return {
        id,
        prompt: `Hitung hasil penjumlahan: ${a} + ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} ditambah ${b}?`,
        visual: `${a} + ${b} = ?`,
        options: numericOptions(ans, 6, 20),
        correctAnswer: String(ans),
        hint: 'Jumlahkan satuan dulu, lalu jumlahkan puluhannya!',
        explanation: `${a} + ${b} = ${ans}.`,
      };
    }

    case 's2_sub_100': {
      const a = randInt(45, 95);
      const b = randInt(14, 38);
      const ans = a - b;
      return {
        id,
        prompt: `Hitung hasil pengurangan: ${a} − ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} dikurangi ${b}?`,
        visual: `${a} − ${b} = ?`,
        options: numericOptions(ans, 6, 5),
        correctAnswer: String(ans),
        hint: 'Kurangi satuan dengan satuan; jika kurang, pinjam 1 puluhan (=10).',
        explanation: `${a} − ${b} = ${ans}.`,
      };
    }

    case 's2_mul_2510': {
      const b = pick([2, 5, 10]);
      const a = randInt(2, 9);
      const ans = a * b;
      return {
        id,
        prompt: `Berapakah hasil perkalian ${a} × ${b}?`,
        spokenPrompt: `Berapakah hasil ${a} dikali ${b}?`,
        visual: `${a} × ${b} = ?`,
        options: numericOptions(ans, b === 10 ? 20 : 6, 2),
        correctAnswer: String(ans),
        hint: `Hitung lompat ${b} sebanyak ${a} kali!`,
        explanation: `${a} × ${b} = ${ans}.`,
      };
    }

    case 's2_div_basic': {
      const b = pick([2, 5, 10]);
      const ans = randInt(2, 9);
      const a = ans * b;
      return {
        id,
        prompt: `Berapakah hasil pembagian ${a} ÷ ${b}?`,
        spokenPrompt: `Berapakah hasil ${a} dibagi ${b}?`,
        visual: `${a} ÷ ${b} = ?`,
        options: numericOptions(ans, 3, 1),
        correctAnswer: String(ans),
        hint: `Angka berapa jika dikali ${b} hasilnya ${a}?`,
        explanation: `Karena ${ans} × ${b} = ${a}, maka ${a} ÷ ${b} = ${ans}.`,
      };
    }

    case 's2_fractions': {
      const q = randInt(2, 5);
      const total = q * 4;
      const askThree = Math.random() > 0.5;
      const ans = askThree ? q * 3 : q;
      return {
        id,
        prompt: askThree ? `Berapakah ¾ dari ${total}?` : `Berapakah ¼ dari ${total}?`,
        spokenPrompt: askThree ? `Berapakah tiga per empat dari ${total}?` : `Berapakah seperempat dari ${total}?`,
        visual: `${askThree ? '¾' : '¼'} × ${total} = ?`,
        options: numericOptions(ans, 4, 1),
        correctAnswer: String(ans),
        hint: `Cari ¼-nya dulu dengan membagi ${total} dengan 4 (= ${q}).`,
        explanation: `¼ dari ${total} adalah ${q}${askThree ? `, sehingga ¾-nya = 3 × ${q} = ${ans}` : ''}.`,
      };
    }

    case 's2_geometry': {
      const items = [
        { q: 'Bangun datar yang memiliki tepat 5 sisi lurus disebut...', a: 'Segi lima (Pentagon)', opts: ['Segi lima (Pentagon)', 'Segi enam (Heksagon)', 'Trapesium', 'Segitiga'] },
        { q: 'Berapakah jumlah garis simetri lipat pada sebuah Persegi?', a: '4', opts: ['4', '2', '1', '3'] },
        { q: 'Bangun datar yang memiliki 6 sisi lurus disebut...', a: 'Segi enam (Heksagon)', opts: ['Segi enam (Heksagon)', 'Segi lima (Pentagon)', 'Persegi', 'Oktagon'] },
      ];
      const item = pick(items);
      return {
        id,
        prompt: item.q,
        spokenPrompt: item.q,
        options: shuffle([...item.opts]),
        correctAnswer: item.a,
        hint: 'Ingat awalan: Penta = 5, Heksa = 6, Persegi punya simetri tegak, mendatar, dan 2 diagonal.',
        explanation: `Jawaban yang tepat adalah ${item.a}.`,
      };
    }

    case 's2_money': {
      const pay = 10000;
      const cost = pick([3500, 4500, 5500, 6000, 7500]);
      const change = pay - cost;
      return {
        id,
        prompt: `Bima membeli buku seharga Rp${cost.toLocaleString('id-ID')} dengan uang Rp10.000. Berapa uang kembaliannya?`,
        spokenPrompt: `Bima membeli buku seharga ${cost} rupiah dengan uang sepuluh ribu rupiah. Berapa kembaliannya?`,
        visual: `Rp10.000 − Rp${cost.toLocaleString('id-ID')} = ?`,
        options: shuffle([
          `Rp${change.toLocaleString('id-ID')}`,
          `Rp${(change + 500).toLocaleString('id-ID')}`,
          `Rp${(change - 500).toLocaleString('id-ID')}`,
          `Rp${(change + 1000).toLocaleString('id-ID')}`,
        ]),
        correctAnswer: `Rp${change.toLocaleString('id-ID')}`,
        hint: 'Hitung dari harga barang maju sampai Rp10.000!',
        explanation: `Rp10.000 − Rp${cost.toLocaleString('id-ID')} = Rp${change.toLocaleString('id-ID')}.`,
      };
    }

    case 's2_time_5m': {
      const mark = pick([2, 3, 4, 7, 8, 9]);
      const mins = mark * 5;
      return {
        id,
        prompt: `Jika jarum panjang jam menunjuk angka ${mark}, artinya lewat berapa menit?`,
        spokenPrompt: `Jika jarum panjang jam menunjuk angka ${mark}, artinya lewat berapa menit?`,
        visual: `🕒 Jarum panjang di angka ${mark}`,
        options: numericOptions(mins, 10, 5, ' menit'),
        correctAnswer: `${mins} menit`,
        hint: `Kalikan angka ${mark} dengan 5!`,
        explanation: `${mark} × 5 = ${mins} menit.`,
      };
    }

    case 's2_measure': {
      const m = randInt(1, 4);
      const cm = pick([20, 35, 50, 75]);
      const ans = m * 100 + cm;
      return {
        id,
        prompt: `Panjang tali adalah ${m} meter lebih ${cm} cm. Berapa cm panjang seluruhnya?`,
        spokenPrompt: `Panjang tali adalah ${m} meter lebih ${cm} sentimeter. Berapa sentimeter panjang seluruhnya?`,
        visual: `${m} m + ${cm} cm = [ ? ] cm`,
        options: numericOptions(ans, 50, 100, ' cm'),
        correctAnswer: `${ans} cm`,
        hint: 'Ingat: 1 meter = 100 cm!',
        explanation: `${m} m = ${m * 100} cm, ditambah ${cm} cm = ${ans} cm.`,
      };
    }

    case 's2_charts': {
      const a = randInt(9, 16);
      const b = randInt(4, 8);
      const diff = a - b;
      return {
        id,
        prompt: `Pada diagram batang hobi siswa: Renang = ${a} anak, Melukis = ${b} anak. Berapa SELISIH keduanya?`,
        spokenPrompt: `Renang ada ${a} anak, melukis ada ${b} anak. Berapa selisih keduanya?`,
        visual: `Renang  : ████████ (${a})\nMelukis : ████ (${b})`,
        options: numericOptions(diff, 4, 1, ' anak'),
        correctAnswer: `${diff} anak`,
        hint: 'Selisih artinya angka terbesar dikurangi angka terkecil!',
        explanation: `${a} − ${b} = ${diff} anak.`,
      };
    }

    case 's2_odd_even': {
      const even = randInt(12, 48) * 2;
      const odd1 = randInt(11, 45) * 2 + 1;
      const odd2 = randInt(11, 45) * 2 + 1;
      const odd3 = randInt(11, 45) * 2 + 1;
      return {
        id,
        prompt: 'Manakah di antara bilangan berikut yang merupakan BILANGAN GENAP?',
        spokenPrompt: 'Manakah di antara bilangan berikut yang merupakan bilangan genap?',
        options: shuffle([String(even), String(odd1), String(odd2 + 2), String(odd3 + 4)]),
        correctAnswer: String(even),
        hint: 'Bilangan genap selalu berakhiran 0, 2, 4, 6, atau 8!',
        explanation: `${even} berakhiran angka genap sehingga habis dibagi 2.`,
      };
    }

    case 's2_word': {
      const boxes = randInt(3, 6);
      const perBox = 5;
      const used = randInt(2, 6);
      const ans = boxes * perBox - used;
      return {
        id,
        prompt: `Ibu membeli ${boxes} kotak donat. Tiap kotak berisi ${perBox} donat. Jika ${used} donat dimakan, berapa sisanya?`,
        spokenPrompt: `Ibu membeli ${boxes} kotak donat. Tiap kotak berisi ${perBox} donat. Jika ${used} donat dimakan, berapa sisanya?`,
        options: numericOptions(ans, 5, 2, ' donat'),
        correctAnswer: `${ans} donat`,
        hint: `Langkah 1: hitung total donat (${boxes} × ${perBox}). Langkah 2: kurangi ${used}.`,
        explanation: `Total donat = ${boxes * perBox}. Sisa = ${boxes * perBox} − ${used} = ${ans} donat.`,
      };
    }

    // ============ STAGE 3 ============
    case 's3_place_1000': {
      const n = randInt(12, 88) * 10 + randInt(1, 9);
      const rounded = Math.round(n / 100) * 100;
      return {
        id,
        prompt: `Bulatkan bilangan ${n} ke RATUSAN terdekat!`,
        spokenPrompt: `Bulatkan bilangan ${n} ke ratusan terdekat!`,
        visual: `${n} ≈ ?`,
        options: shuffle([
          String(rounded),
          String(rounded + 100),
          String(Math.max(100, rounded - 100)),
          String(Math.round(n / 10) * 10),
        ]),
        correctAnswer: String(rounded),
        hint: 'Lihat angka puluhannya: jika 5 atau lebih, bulatkan ke atas!',
        explanation: `Bilangan ${n} paling dekat dengan ${rounded}.`,
      };
    }

    case 's3_add_sub_1000': {
      const a = randInt(240, 620);
      const b = randInt(135, 345);
      const isAdd = Math.random() > 0.5;
      const ans = isAdd ? a + b : a - b;
      return {
        id,
        prompt: `Hitung dengan teliti: ${a} ${isAdd ? '+' : '−'} ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} ${isAdd ? 'ditambah' : 'dikurangi'} ${b}?`,
        visual: `${a} ${isAdd ? '+' : '−'} ${b} = ?`,
        options: numericOptions(ans, 15, 20),
        correctAnswer: String(ans),
        hint: 'Kerjakan berurutan dari satuan, lalu puluhan, lalu ratusan!',
        explanation: `${a} ${isAdd ? '+' : '−'} ${b} = ${ans}.`,
      };
    }

    case 's3_mul_3468': {
      const a = pick([3, 4, 6, 8]);
      const b = randInt(3, 9);
      const ans = a * b;
      return {
        id,
        prompt: `Berapakah hasil perkalian ${a} × ${b}?`,
        spokenPrompt: `Berapakah hasil ${a} dikali ${b}?`,
        visual: `${a} × ${b} = ?`,
        options: numericOptions(ans, 8, 6),
        correctAnswer: String(ans),
        hint: a === 4 ? `Kalikan ${b} dengan 2, lalu gandakan lagi!` : `Pecah menjadi perkalian yang sudah kamu hafal lalu tambahkan.`,
        explanation: `${a} × ${b} = ${ans}.`,
      };
    }

    case 's3_div_rem': {
      const div = pick([3, 4, 5, 6]);
      const q = randInt(3, 8);
      const rem = randInt(1, div - 1);
      const total = div * q + rem;
      const ans = `${q} sisa ${rem}`;
      return {
        id,
        prompt: `Hitung pembagian bersisa: ${total} ÷ ${div} = ?`,
        spokenPrompt: `Berapa hasil ${total} dibagi ${div} beserta sisanya?`,
        visual: `${total} ÷ ${div} = ?`,
        options: shuffle([
          ans,
          `${q} sisa ${Math.max(1, (rem + 1) % div)}`,
          `${q + 1} sisa ${rem}`,
          `${q - 1} sisa ${rem}`,
        ]),
        correctAnswer: ans,
        hint: `Cari kelipatan ${div} terdekat di bawah ${total}, yaitu ${div * q}.`,
        explanation: `${q} × ${div} = ${div * q}, sehingga ${total} − ${div * q} = sisa ${rem}.`,
      };
    }

    case 's3_equiv_frac': {
      const base = pick([
        { num: 1, den: 2 },
        { num: 1, den: 3 },
        { num: 2, den: 3 },
        { num: 3, den: 4 },
      ]);
      const mult = randInt(2, 4);
      const ans = `${base.num * mult}/${base.den * mult}`;
      return {
        id,
        prompt: `Pecahan manakah yang SENILAI dengan ${base.num}/${base.den}?`,
        spokenPrompt: `Pecahan manakah yang senilai dengan ${base.num} per ${base.den}?`,
        visual: `${base.num}/${base.den} = ?`,
        options: shuffle([
          ans,
          `${base.num * mult}/${base.den * (mult + 1)}`,
          `${base.num + 1}/${base.den + 1}`,
          `${base.num * (mult + 1)}/${base.den * mult}`,
        ]),
        correctAnswer: ans,
        hint: 'Kalikan pembilang (atas) dan penyebut (bawah) dengan angka yang sama!',
        explanation: `${base.num}×${mult} / ${base.den}×${mult} = ${ans}.`,
      };
    }

    case 's3_add_frac': {
      const den = pick([5, 7, 8, 9]);
      const a = randInt(1, Math.floor(den / 2));
      const b = randInt(1, den - a - 1);
      const ans = `${a + b}/${den}`;
      return {
        id,
        prompt: `Hitung penjumlahan pecahan: ${a}/${den} + ${b}/${den} = ?`,
        spokenPrompt: `Berapa hasil ${a} per ${den} ditambah ${b} per ${den}?`,
        visual: `${a}/${den} + ${b}/${den} = ?`,
        options: shuffle([ans, `${a + b}/${den * 2}`, `${a + b + 1}/${den}`, `${Math.max(1, a + b - 1)}/${den}`]),
        correctAnswer: ans,
        hint: 'Penyebut (angka bawah) tetap sama, cukup jumlahkan angka atasnya!',
        explanation: `(${a} + ${b})/${den} = ${ans}.`,
      };
    }

    case 's3_perimeter': {
      const p = randInt(6, 14);
      const l = randInt(3, 8);
      const ans = 2 * (p + l);
      return {
        id,
        prompt: `Sebuah persegi panjang memiliki panjang ${p} cm dan lebar ${l} cm. Berapa KELILINGNYA?`,
        spokenPrompt: `Persegi panjang berukuran panjang ${p} sentimeter dan lebar ${l} sentimeter. Berapa kelilingnya?`,
        visual: `▭ p = ${p} cm, l = ${l} cm`,
        options: numericOptions(ans, 6, 10, ' cm'),
        correctAnswer: `${ans} cm`,
        hint: 'Keliling = p + l + p + l!',
        explanation: `Keliling = 2 × (${p} + ${l}) = ${ans} cm.`,
      };
    }

    case 's3_angles': {
      const deg = pick([35, 60, 90, 120, 145]);
      const ans = deg < 90 ? 'Sudut Lancip' : deg === 90 ? 'Sudut Siku-Siku' : 'Sudut Tumpul';
      return {
        id,
        prompt: `Sudut berukuran ${deg}° termasuk jenis sudut apa?`,
        spokenPrompt: `Sudut berukuran ${deg} derajat termasuk jenis sudut apa?`,
        visual: `∠ ${deg}°`,
        options: shuffle(['Sudut Lancip', 'Sudut Siku-Siku', 'Sudut Tumpul', 'Sudut Lurus']),
        correctAnswer: ans,
        hint: 'Bandingkan dengan 90°: < 90° Lancip, tepat 90° Siku-siku, > 90° Tumpul.',
        explanation: `Karena ${deg}° ${deg < 90 ? '< 90°' : deg === 90 ? '= 90°' : '> 90°'}, maka disebut ${ans}.`,
      };
    }

    case 's3_time_dur': {
      const startHr = randInt(7, 15);
      const addMins = pick([35, 45, 50, 75]);
      const endTotal = startHr * 60 + 20 + addMins;
      const eh = Math.floor(endTotal / 60);
      const em = endTotal % 60;
      const ans = `${String(eh).padStart(2, '0')}.${String(em).padStart(2, '0')}`;
      return {
        id,
        prompt: `Les matematika mulai pukul ${String(startHr).padStart(2, '0')}.20 dan berlangsung ${addMins} menit. Selesai pukul berapa?`,
        spokenPrompt: `Les mulai pukul ${startHr} lewat 20 menit selama ${addMins} menit. Selesai pukul berapa?`,
        options: shuffle([
          ans,
          `${String(eh).padStart(2, '0')}.${String((em + 10) % 60).padStart(2, '0')}`,
          `${String(eh + 1).padStart(2, '0')}.${String(em).padStart(2, '0')}`,
          `${String(eh).padStart(2, '0')}.${String(Math.abs(em - 15)).padStart(2, '0')}`,
        ]),
        correctAnswer: ans,
        hint: '1 jam = 60 menit. Tambahkan menitnya lalu ubah setiap 60 menit jadi 1 jam!',
        explanation: `${String(startHr).padStart(2, '0')}.20 + ${addMins} menit = pukul ${ans}.`,
      };
    }

    case 's3_mass_cap': {
      const kg = randInt(2, 5);
      const g = pick([250, 400, 750]);
      const ans = kg * 1000 + g;
      return {
        id,
        prompt: `Berapa gram berat dari ${kg} kg ${g} g?`,
        spokenPrompt: `Berapa gram berat dari ${kg} kilogram ${g} gram?`,
        visual: `${kg} kg ${g} g = [ ? ] g`,
        options: numericOptions(ans, 250, 1000, ' g'),
        correctAnswer: `${ans} g`,
        hint: '1 kg = 1.000 gram!',
        explanation: `${kg} kg = ${kg * 1000} g, ditambah ${g} g = ${ans} g.`,
      };
    }

    case 's3_charts': {
      const scale = pick([5, 10]);
      const icons = randInt(3, 7);
      const ans = scale * icons;
      return {
        id,
        prompt: `Pada piktogram, 1 simbol 📘 mewakili ${scale} buku. Jika ada ${icons} simbol 📘, berapa banyak bukunya?`,
        spokenPrompt: `Satu simbol mewakili ${scale} buku. Jika ada ${icons} simbol, berapa banyak bukunya?`,
        visual: `${'📘 '.repeat(icons)} (1 📘 = ${scale} buku)`,
        options: numericOptions(ans, scale * 2, scale, ' buku'),
        correctAnswer: `${ans} buku`,
        hint: `Kalikan jumlah simbol (${icons}) dengan skala (${scale})!`,
        explanation: `${icons} × ${scale} = ${ans} buku.`,
      };
    }

    case 's3_sequences': {
      const step = pick([15, 25, 30]);
      const start = randInt(1, 4) * 50;
      const ans = start + step * 3;
      return {
        id,
        prompt: `Lengkapi barisan: ${start}, ${start + step}, ${start + step * 2}, [ ? ]`,
        spokenPrompt: `Lengkapi barisan ${start}, ${start + step}, ${start + step * 2}, berapa berikutnya?`,
        options: numericOptions(ans, step, 20),
        correctAnswer: String(ans),
        hint: `Cari selisih antar suku: bertambah +${step}!`,
        explanation: `${start + step * 2} + ${step} = ${ans}.`,
      };
    }

    case 's3_mental': {
      const a = randInt(34, 78);
      const ans = a + 19;
      return {
        id,
        prompt: `Hitung cepat dengan trik mental: ${a} + 19 = ?`,
        spokenPrompt: `Hitung cepat: ${a} ditambah 19 sama dengan berapa?`,
        visual: `${a} + 19 = (${a} + 20) − 1`,
        options: numericOptions(ans, 5, 30),
        correctAnswer: String(ans),
        hint: `Tambahkan 20 dulu (${a + 20}), lalu kurangi 1!`,
        explanation: `${a} + 20 − 1 = ${ans}.`,
      };
    }

    case 's3_word': {
      const packs = randInt(4, 7);
      const each = pick([6, 8]);
      const extra = randInt(4, 9);
      const ans = packs * each + extra;
      return {
        id,
        prompt: `Sekolah membeli ${packs} pak spidol. Tiap pak berisi ${each} spidol. Di lemari sudah ada ${extra} spidol. Berapa total spidol sekarang?`,
        spokenPrompt: `Sekolah membeli ${packs} pak spidol masing-masing ${each} buah, ditambah ${extra} spidol di lemari. Berapa totalnya?`,
        options: numericOptions(ans, 8, 15, ' spidol'),
        correctAnswer: `${ans} spidol`,
        hint: `Kalikan ${packs} × ${each} dulu, baru tambahkan ${extra}!`,
        explanation: `(${packs} × ${each}) + ${extra} = ${packs * each} + ${extra} = ${ans} spidol.`,
      };
    }

    // ============ STAGE 4 ============
    case 's4_neg_10k': {
      const start = randInt(2, 6);
      const drop = randInt(start + 2, start + 7);
      const ans = start - drop;
      return {
        id,
        prompt: `Suhu pagi hari di puncak gunung adalah ${start}°C. Malam harinya suhu turun ${drop}°C. Berapa suhu malam hari?`,
        spokenPrompt: `Suhu awal ${start} derajat lalu turun ${drop} derajat. Berapa suhunya sekarang?`,
        visual: `${start}°C − ${drop}°C = ?`,
        options: shuffle([`${ans}°C`, `${Math.abs(ans)}°C`, `${ans - 2}°C`, `${ans + 1}°C`]),
        correctAnswer: `${ans}°C`,
        hint: `Dari ${start} turun ${start} langkah sampai 0, lalu turun lagi sisanya di bawah nol!`,
        explanation: `${start} − ${drop} = ${ans}°C.`,
      };
    }

    case 's4_add_sub_multi': {
      const a = randInt(1400, 4800);
      const b = randInt(1150, 2650);
      const ans = a + b;
      return {
        id,
        prompt: `Hitung hasil penjumlahan: ${a.toLocaleString('id-ID')} + ${b.toLocaleString('id-ID')} = ?`,
        spokenPrompt: `Berapa hasil ${a} ditambah ${b}?`,
        options: numericOptions(ans, 120, 1000),
        correctAnswer: String(ans),
        hint: 'Jumlahkan satuan, puluhan, ratusan, lalu ribuan!',
        explanation: `${a} + ${b} = ${ans}.`,
      };
    }

    case 's4_mul_12': {
      const a = randInt(14, 38);
      const b = randInt(3, 8);
      const ans = a * b;
      return {
        id,
        prompt: `Hitung hasil perkalian: ${a} × ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} dikali ${b}?`,
        visual: `${a} × ${b} = (${Math.floor(a / 10) * 10}×${b}) + (${a % 10}×${b})`,
        options: numericOptions(ans, 15, 20),
        correctAnswer: String(ans),
        hint: `Pecah ${a} jadi ${Math.floor(a / 10) * 10} dan ${a % 10}, kalikan masing-masing dengan ${b}!`,
        explanation: `${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = ${ans}.`,
      };
    }

    case 's4_div_long': {
      const b = randInt(3, 8);
      const ans = randInt(12, 28);
      const a = ans * b;
      return {
        id,
        prompt: `Hitung pembagian: ${a} ÷ ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} dibagi ${b}?`,
        visual: `${a} ÷ ${b} = ?`,
        options: numericOptions(ans, 5, 5),
        correctAnswer: String(ans),
        hint: `Coba bagi bagian puluhan dulu dengan ${b}, lalu lanjutkan sisanya!`,
        explanation: `${a} ÷ ${b} = ${ans} (cek: ${ans} × ${b} = ${a}).`,
      };
    }

    case 's4_mixed_frac': {
      const den = pick([3, 4, 5]);
      const whole = randInt(2, 4);
      const rem = randInt(1, den - 1);
      const num = whole * den + rem;
      const ans = `${whole} ${rem}/${den}`;
      return {
        id,
        prompt: `Ubahlah pecahan ${num}/${den} menjadi pecahan campuran!`,
        spokenPrompt: `Ubahlah pecahan ${num} per ${den} menjadi pecahan campuran!`,
        visual: `${num}/${den} = ?`,
        options: shuffle([
          ans,
          `${whole + 1} ${rem}/${den}`,
          `${whole} ${Math.max(1, den - rem)}/${den}`,
          `${whole - 1} ${rem}/${den}`,
        ]),
        correctAnswer: ans,
        hint: `Hitung ${num} ÷ ${den}: hasilnya jadi bilangan bulat, sisanya di atas per ${den}.`,
        explanation: `${num} ÷ ${den} = ${whole} sisa ${rem}, jadi ${ans}.`,
      };
    }

    case 's4_decimals': {
      const a = randInt(12, 45) / 10;
      const b = randInt(11, 34) / 10;
      const ans = Number((a + b).toFixed(1));
      return {
        id,
        prompt: `Hitung penjumlahan desimal: ${a.toFixed(1).replace('.', ',')} + ${b.toFixed(1).replace('.', ',')} = ?`,
        spokenPrompt: `Berapa hasil ${a.toFixed(1)} ditambah ${b.toFixed(1)}?`,
        options: shuffle([
          ans.toFixed(1).replace('.', ','),
          (ans + 0.2).toFixed(1).replace('.', ','),
          (ans - 0.1).toFixed(1).replace('.', ','),
          (ans + 1).toFixed(1).replace('.', ','),
        ]),
        correctAnswer: ans.toFixed(1).replace('.', ','),
        hint: 'Luruskan tanda komanya lalu jumlahkan seperti biasa!',
        explanation: `${a.toFixed(1).replace('.', ',')} + ${b.toFixed(1).replace('.', ',')} = ${ans.toFixed(1).replace('.', ',')}.`,
      };
    }

    case 's4_area_perim': {
      const p = randInt(7, 15);
      const l = randInt(4, 9);
      const ans = p * l;
      return {
        id,
        prompt: `Sebuah taman persegi panjang berukuran ${p} m × ${l} m. Berapa LUAS taman tersebut?`,
        spokenPrompt: `Taman persegi panjang berukuran ${p} meter kali ${l} meter. Berapa luasnya?`,
        visual: `▭ ${p} m × ${l} m`,
        options: numericOptions(ans, 12, 15, ' m²'),
        correctAnswer: `${ans} m²`,
        hint: 'Luas persegi panjang = panjang × lebar!',
        explanation: `Luas = ${p} × ${l} = ${ans} m².`,
      };
    }

    case 's4_triangles': {
      const items = [
        { q: 'Segitiga yang ketiga sisinya sama panjang disebut segitiga...', a: 'Sama sisi', opts: ['Sama sisi', 'Sama kaki', 'Sembarang', 'Siku-siku'] },
        { q: 'Segi empat yang punya tepat 1 pasang sisi sejajar adalah...', a: 'Trapesium', opts: ['Trapesium', 'Persegi', 'Jajar genjang', 'Belah ketupat'] },
        { q: 'Segitiga yang tepat dua sisinya sama panjang disebut...', a: 'Sama kaki', opts: ['Sama kaki', 'Sama sisi', 'Sembarang', 'Tumpul'] },
      ];
      const item = pick(items);
      return {
        id,
        prompt: item.q,
        spokenPrompt: item.q,
        options: shuffle([...item.opts]),
        correctAnswer: item.a,
        hint: 'Ingat ciri panjang sisi dan pasangan sisi sejajar!',
        explanation: `Jawaban yang tepat adalah ${item.a}.`,
      };
    }

    case 's4_coords': {
      const x = randInt(1, 5);
      const y = randInt(1, 5);
      const dx = randInt(2, 4);
      const dy = randInt(1, 3);
      const ans = `(${x + dx}, ${y + dy})`;
      return {
        id,
        prompt: `Titik A berada di (${x}, ${y}). Jika digeser ${dx} satuan ke kanan dan ${dy} satuan ke atas, koordinat barunya adalah...`,
        spokenPrompt: `Titik A di ${x} koma ${y}, digeser ${dx} ke kanan dan ${dy} ke atas. Di mana posisi barunya?`,
        visual: `(${x}, ${y}) → +${dx} kanan, +${dy} atas`,
        options: shuffle([
          ans,
          `(${x + dy}, ${y + dx})`,
          `(${x + dx}, ${y})`,
          `(${x}, ${y + dy})`,
        ]),
        correctAnswer: ans,
        hint: 'Kanan menambah angka X (depan), atas menambah angka Y (belakang)!',
        explanation: `(${x}+${dx}, ${y}+${dy}) = ${ans}.`,
      };
    }

    case 's4_metric': {
      const km = randInt(2, 6);
      const m = pick([250, 500, 750]);
      const ans = km * 1000 + m;
      return {
        id,
        prompt: `Jarak rumah ke sekolah adalah ${km} km ${m} m. Berapa meter jarak tersebut?`,
        spokenPrompt: `Berapa meter jarak ${km} kilometer lebih ${m} meter?`,
        options: numericOptions(ans, 500, 1000, ' m'),
        correctAnswer: `${ans} m`,
        hint: '1 km = 1.000 meter!',
        explanation: `${km} km = ${km * 1000} m, ditambah ${m} m = ${ans} m.`,
      };
    }

    case 's4_charts': {
      const mon = randInt(18, 24);
      const fri = mon + randInt(5, 11);
      const ans = fri - mon;
      return {
        id,
        prompt: `Pada grafik garis suhu harian: Senin = ${mon}°C dan Jumat = ${fri}°C. Berapa kenaikan suhu dari Senin ke Jumat?`,
        spokenPrompt: `Suhu Senin ${mon} derajat dan Jumat ${fri} derajat. Berapa kenaikannya?`,
        options: numericOptions(ans, 4, 1, '°C'),
        correctAnswer: `${ans}°C`,
        hint: 'Kurangkan suhu hari Jumat dengan suhu hari Senin!',
        explanation: `${fri}°C − ${mon}°C = ${ans}°C.`,
      };
    }

    case 's4_factors': {
      const n = pick([18, 24, 30, 36]);
      const validFactors = [2, 3, 6].filter((f) => n % f === 0);
      const ans = pick(validFactors);
      return {
        id,
        prompt: `Manakah di antara angka berikut yang merupakan FAKTOR (pembagi habis) dari ${n}?`,
        spokenPrompt: `Manakah yang merupakan faktor dari ${n}?`,
        options: shuffle([String(ans), '7', '11', '13']),
        correctAnswer: String(ans),
        hint: `Faktor artinya ${n} habis dibagi angka tersebut tanpa sisa!`,
        explanation: `${n} ÷ ${ans} = ${n / ans} (habis tanpa sisa), jadi ${ans} adalah faktor dari ${n}.`,
      };
    }

    case 's4_word': {
      const price = pick([12000, 15000, 18000]);
      const qty = randInt(3, 5);
      const ans = price * qty;
      return {
        id,
        prompt: `Harga 1 buku cerita Rp${price.toLocaleString('id-ID')}. Jika Ayah membeli ${qty} buku, berapa total yang harus dibayar?`,
        spokenPrompt: `Harga satu buku ${price} rupiah. Jika membeli ${qty} buku, berapa totalnya?`,
        options: shuffle([
          `Rp${ans.toLocaleString('id-ID')}`,
          `Rp${(ans + price).toLocaleString('id-ID')}`,
          `Rp${(ans - 5000).toLocaleString('id-ID')}`,
          `Rp${(ans + 10000).toLocaleString('id-ID')}`,
        ]),
        correctAnswer: `Rp${ans.toLocaleString('id-ID')}`,
        hint: `Kalikan harga 1 buku dengan ${qty}!`,
        explanation: `${qty} × Rp${price.toLocaleString('id-ID')} = Rp${ans.toLocaleString('id-ID')}.`,
      };
    }

    // ============ STAGE 5 ============
    case 's5_bodmas': {
      const a = randInt(4, 12);
      const b = randInt(2, 6);
      const c = randInt(3, 7);
      const ans = a + b * c;
      return {
        id,
        prompt: `Gunakan aturan BODMAS: ${a} + ${b} × ${c} = ?`,
        spokenPrompt: `Hitung dengan aturan urutan operasi: ${a} ditambah ${b} dikali ${c}.`,
        visual: `${a} + ${b} × ${c} = ?`,
        options: shuffle([String(ans), String((a + b) * c), String(ans + 2), String(Math.max(1, ans - 3))]),
        correctAnswer: String(ans),
        hint: `Kerjakan perkalian (${b} × ${c}) TERLEBIH DAHULU sebelum ditambah ${a}!`,
        explanation: `${b} × ${c} = ${b * c}, lalu ${a} + ${b * c} = ${ans}.`,
      };
    }

    case 's5_mul_div_large': {
      const a = randInt(12, 24);
      const b = pick([12, 15, 25]);
      const ans = a * b;
      return {
        id,
        prompt: `Hitung hasil perkalian: ${a} × ${b} = ?`,
        spokenPrompt: `Berapa hasil ${a} dikali ${b}?`,
        visual: `${a} × ${b} = ?`,
        options: numericOptions(ans, 25, 100),
        correctAnswer: String(ans),
        hint: `Pecah ${b} menjadi ${Math.floor(b / 10) * 10} dan ${b % 10}!`,
        explanation: `${a} × ${b} = ${ans}.`,
      };
    }

    case 's5_frac_ops': {
      const pairs = [
        { q: '½ + ¼', ans: '¾', opts: ['¾', '2/6', '2/4', '5/6'], exp: '½ = 2/4, sehingga 2/4 + 1/4 = 3/4.' },
        { q: '½ + ⅓', ans: '5/6', opts: ['5/6', '2/5', '4/6', '3/5'], exp: '3/6 + 2/6 = 5/6.' },
        { q: '⅔ − ⅙', ans: '½', opts: ['½', '1/3', '5/6', '1/6'], exp: '4/6 − 1/6 = 3/6 = ½.' },
      ];
      const item = pick(pairs);
      return {
        id,
        prompt: `Hitung operasi pecahan: ${item.q} = ?`,
        spokenPrompt: `Hitung hasil pecahan ${item.q}.`,
        visual: `${item.q} = ?`,
        options: shuffle([...item.opts]),
        correctAnswer: item.ans,
        hint: 'Samakan penyebutnya terlebih dahulu!',
        explanation: item.exp,
      };
    }

    case 's5_dec_pct': {
      const pct = pick([10, 20, 25, 50]);
      const base = pick([60, 80, 120, 200]);
      const ans = (pct / 100) * base;
      return {
        id,
        prompt: `Berapakah ${pct}% dari ${base}?`,
        spokenPrompt: `Berapakah ${pct} persen dari ${base}?`,
        visual: `${pct}% × ${base} = ?`,
        options: numericOptions(ans, 10, 5),
        correctAnswer: String(ans),
        hint: pct === 25 ? '25% sama dengan dibagi 4!' : pct === 50 ? '50% sama dengan setengahnya!' : `Cari 10%-nya (${base / 10}) dulu!`,
        explanation: `${pct}% × ${base} = ${ans}.`,
      };
    }

    case 's5_ratio': {
      const mult = randInt(2, 5);
      const a = 2;
      const b = 3;
      const ans = b * mult;
      return {
        id,
        prompt: `Rasio kelereng merah : biru adalah 2 : 3. Jika kelereng merah ada ${a * mult}, berapa kelereng biru?`,
        spokenPrompt: `Rasio merah banding biru 2 banding 3. Jika merah ${a * mult}, berapa biru?`,
        visual: `2 : 3 = ${a * mult} : ?`,
        options: numericOptions(ans, 5, 3),
        correctAnswer: String(ans),
        hint: `2 menjadi ${a * mult} dikali ${mult}. Kalikan 3 dengan angka yang sama!`,
        explanation: `3 × ${mult} = ${ans} kelereng biru.`,
      };
    }

    case 's5_angles_tri': {
      const a = randInt(35, 70);
      const b = randInt(40, 75);
      const ans = 180 - a - b;
      return {
        id,
        prompt: `Dua sudut dalam sebuah segitiga berukuran ${a}° dan ${b}°. Berapa besar sudut ketiganya?`,
        spokenPrompt: `Dua sudut segitiga ${a} derajat dan ${b} derajat. Berapa sudut ketiganya?`,
        visual: `△ ${a}°, ${b}°, ?°`,
        options: numericOptions(ans, 12, 15, '°'),
        correctAnswer: `${ans}°`,
        hint: 'Jumlah ketiga sudut dalam segitiga selalu tepat 180°!',
        explanation: `180° − (${a}° + ${b}°) = 180° − ${a + b}° = ${ans}°.`,
      };
    }

    case 's5_area_tri': {
      const base = pick([6, 8, 10, 12]);
      const height = randInt(4, 9);
      const ans = (base * height) / 2;
      return {
        id,
        prompt: `Sebuah segitiga memiliki alas ${base} cm dan tinggi ${height} cm. Berapa LUASNYA?`,
        spokenPrompt: `Segitiga dengan alas ${base} sentimeter dan tinggi ${height} sentimeter. Berapa luasnya?`,
        visual: `△ alas = ${base} cm, tinggi = ${height} cm`,
        options: shuffle([`${ans} cm²`, `${base * height} cm²`, `${ans + 4} cm²`, `${base + height} cm²`]),
        correctAnswer: `${ans} cm²`,
        hint: 'Luas segitiga = ½ × alas × tinggi!',
        explanation: `½ × ${base} × ${height} = ${ans} cm².`,
      };
    }

    case 's5_volume': {
      const p = randInt(4, 8);
      const l = randInt(3, 5);
      const t = randInt(2, 5);
      const ans = p * l * t;
      return {
        id,
        prompt: `Hitung VOLUME balok dengan panjang ${p} cm, lebar ${l} cm, dan tinggi ${t} cm!`,
        spokenPrompt: `Hitung volume balok berukuran ${p} kali ${l} kali ${t} sentimeter.`,
        visual: `📦 ${p} × ${l} × ${t} cm`,
        options: numericOptions(ans, 15, 12, ' cm³'),
        correctAnswer: `${ans} cm³`,
        hint: 'Volume balok = panjang × lebar × tinggi!',
        explanation: `${p} × ${l} × ${t} = ${ans} cm³.`,
      };
    }

    case 's5_prob': {
      const items = [
        { q: 'Sebuah dadu bersisi 6 dilempar. Berapa peluang muncul angka GENAP (2, 4, 6)?', a: '½ (3/6)', opts: ['½ (3/6)', '⅙', '⅓', '⅔'], exp: 'Ada 3 angka genap dari 6 sisi, yaitu 3/6 = ½.' },
        { q: 'Di kantong ada 2 bola merah dan 6 bola biru. Peluang terambil bola merah adalah...', a: '¼ (2/8)', opts: ['¼ (2/8)', '½', '⅓', '¾'], exp: 'Total bola = 8. Peluang merah = 2/8 = ¼.' },
      ];
      const item = pick(items);
      return {
        id,
        prompt: item.q,
        spokenPrompt: item.q,
        options: shuffle([...item.opts]),
        correctAnswer: item.a,
        hint: 'Peluang = (jumlah hasil yang diinginkan) ÷ (total semua kemungkinan).',
        explanation: item.exp,
      };
    }

    case 's5_stats': {
      const mid = randInt(6, 12);
      const nums = [mid - 2, mid, mid + 2];
      return {
        id,
        prompt: `Hitung RATA-RATA (Mean) dari nilai kuis berikut: ${nums.join(', ')}`,
        spokenPrompt: `Hitung rata-rata dari ${nums.join(', ')}.`,
        visual: `Data: ${nums.join(' · ')}`,
        options: numericOptions(mid, 3, 2),
        correctAnswer: String(mid),
        hint: 'Jumlahkan semua angkanya, lalu bagi dengan banyak data (3)!',
        explanation: `(${nums.join(' + ')}) ÷ 3 = ${mid * 3} ÷ 3 = ${mid}.`,
      };
    }

    case 's5_primes_sq': {
      const n = randInt(5, 11);
      const ans = n * n;
      return {
        id,
        prompt: `Berapakah nilai dari ${n}² (${n} kuadrat)?`,
        spokenPrompt: `Berapakah nilai dari ${n} kuadrat?`,
        visual: `${n}² = ${n} × ${n}`,
        options: shuffle([String(ans), String(n * 2), String(ans + n), String(ans - 2)]),
        correctAnswer: String(ans),
        hint: `Kuadrat artinya mengalikan angka dengan dirinya sendiri (${n} × ${n}), BUKAN dikali 2!`,
        explanation: `${n} × ${n} = ${ans}.`,
      };
    }

    case 's5_word': {
      const total = pick([40, 60, 80]);
      const pct = 25;
      const boys = total * 0.25;
      const ans = total - boys;
      return {
        id,
        prompt: `Dari ${total} siswa kelas 5, sebanyak ${pct}% mengikuti klub catur dan sisanya klub sains. Berapa siswa di klub sains?`,
        spokenPrompt: `Dari ${total} siswa, ${pct} persen ikut catur, sisanya sains. Berapa siswa di klub sains?`,
        options: numericOptions(ans, 10, 10, ' siswa'),
        correctAnswer: `${ans} siswa`,
        hint: `Cari 25% dari ${total} dulu (= ${boys}), lalu kurangkan dari ${total}!`,
        explanation: `Klub catur = ${boys} siswa, sehingga klub sains = ${total} − ${boys} = ${ans} siswa.`,
      };
    }

    // ============ STAGE 6 ============
    case 's6_integers': {
      const a = -randInt(4, 12);
      const b = randInt(8, 18);
      const ans = a + b;
      return {
        id,
        prompt: `Hitung operasi bilangan bulat: (${a}) + ${b} = ?`,
        spokenPrompt: `Berapa hasil negatif ${Math.abs(a)} ditambah ${b}?`,
        visual: `${a} + ${b} = ?`,
        options: numericOptions(ans, 5, -10),
        correctAnswer: String(ans),
        hint: `Mulai dari ${a}, bergerak ke kanan sejauh ${b} langkah melewati 0!`,
        explanation: `${a} + ${b} = ${ans}.`,
      };
    }

    case 's6_frac_mul_div': {
      const items = [
        { q: '⅔ × ¾', ans: '½', opts: ['½', '5/7', '6/7', '¼'], exp: '(2×3)/(3×4) = 6/12 = ½.' },
        { q: '½ ÷ ¼', ans: '2', opts: ['2', '⅛', '½', '4'], exp: '½ × 4/1 = 4/2 = 2.' },
        { q: '⅗ × 10', ans: '6', opts: ['6', '3', '15', '5'], exp: '(3 × 10) ÷ 5 = 30 ÷ 5 = 6.' },
      ];
      const item = pick(items);
      return {
        id,
        prompt: `Hitung hasil operasi pecahan: ${item.q} = ?`,
        spokenPrompt: `Hitung hasil operasi pecahan ${item.q}.`,
        visual: `${item.q} = ?`,
        options: shuffle([...item.opts]),
        correctAnswer: item.ans,
        hint: 'Untuk kali: atas×atas, bawah×bawah. Untuk bagi: balik pecahan kedua lalu kali!',
        explanation: item.exp,
      };
    }

    case 's6_pct_discount': {
      const price = pick([100000, 150000, 200000]);
      const disc = pick([10, 20, 25]);
      const finalPrice = price - (price * disc) / 100;
      return {
        id,
        prompt: `Sebuah tas seharga Rp${price.toLocaleString('id-ID')} mendapat diskon ${disc}%. Berapa harga yang harus dibayar?`,
        spokenPrompt: `Tas seharga ${price} rupiah diskon ${disc} persen. Berapa harga setelah diskon?`,
        options: shuffle([
          `Rp${finalPrice.toLocaleString('id-ID')}`,
          `Rp${((price * disc) / 100).toLocaleString('id-ID')}`,
          `Rp${(finalPrice - 10000).toLocaleString('id-ID')}`,
          `Rp${(finalPrice + 15000).toLocaleString('id-ID')}`,
        ]),
        correctAnswer: `Rp${finalPrice.toLocaleString('id-ID')}`,
        hint: `Hitung potongan ${disc}% dulu, lalu kurangkan dari harga awal!`,
        explanation: `Potongan = Rp${((price * disc) / 100).toLocaleString('id-ID')}, jadi harga bayar = Rp${finalPrice.toLocaleString('id-ID')}.`,
      };
    }

    case 's6_ratio_prop': {
      const unit = pick([10000, 12000, 15000]);
      const total = unit * 5;
      const ans = unit * 3;
      return {
        id,
        prompt: `Uang Rp${total.toLocaleString('id-ID')} dibagi untuk Kakak dan Adik dengan rasio 3 : 2. Berapa bagian Kakak?`,
        spokenPrompt: `Uang ${total} rupiah dibagi rasio 3 banding 2. Berapa bagian yang mendapat 3?`,
        visual: `Total 5 bagian = Rp${total.toLocaleString('id-ID')}`,
        options: shuffle([
          `Rp${ans.toLocaleString('id-ID')}`,
          `Rp${(unit * 2).toLocaleString('id-ID')}`,
          `Rp${unit.toLocaleString('id-ID')}`,
          `Rp${(ans + 10000).toLocaleString('id-ID')}`,
        ]),
        correctAnswer: `Rp${ans.toLocaleString('id-ID')}`,
        hint: `Total rasio = 3 + 2 = 5 bagian. Cari nilai 1 bagian dulu!`,
        explanation: `1 bagian = Rp${unit.toLocaleString('id-ID')}, maka bagian Kakak (3 bagian) = Rp${ans.toLocaleString('id-ID')}.`,
      };
    }

    case 's6_algebra': {
      const x = randInt(3, 9);
      const m = randInt(2, 5);
      const c = randInt(3, 9);
      const rhs = m * x + c;
      return {
        id,
        prompt: `Tentukan nilai x pada persamaan: ${m}x + ${c} = ${rhs}`,
        spokenPrompt: `Tentukan nilai x jika ${m} x ditambah ${c} sama dengan ${rhs}.`,
        visual: `${m}x + ${c} = ${rhs}`,
        options: numericOptions(x, 3, 1),
        correctAnswer: String(x),
        hint: `Kurangkan ${rhs} dengan ${c} dulu (= ${rhs - c}), lalu bagi dengan ${m}!`,
        explanation: `${m}x = ${rhs - c}, maka x = ${rhs - c} ÷ ${m} = ${x}.`,
      };
    }

    case 's6_nth_term': {
      const diff = pick([3, 4, 5]);
      const offset = randInt(1, 3);
      const n = 10;
      const ans = diff * n + offset;
      const s1 = diff + offset;
      const s2 = diff * 2 + offset;
      const s3 = diff * 3 + offset;
      return {
        id,
        prompt: `Barisan bilangan: ${s1}, ${s2}, ${s3}, ... (rumus ${diff}n + ${offset}). Berapa suku ke-10?`,
        spokenPrompt: `Barisan dengan rumus ${diff} n ditambah ${offset}. Berapa suku ke-10?`,
        visual: `${s1}, ${s2}, ${s3}, ... → Suku ke-10 = ?`,
        options: numericOptions(ans, 6, 15),
        correctAnswer: String(ans),
        hint: `Ganti huruf n dengan angka 10: (${diff} × 10) + ${offset}!`,
        explanation: `(${diff} × 10) + ${offset} = ${ans}.`,
      };
    }

    case 's6_circles': {
      const r = pick([7, 14]);
      const d = r * 2;
      const circ = (22 / 7) * d;
      return {
        id,
        prompt: `Sebuah lingkaran berjari-jari r = ${r} cm (π = 22/7). Berapa KELILINGNYA?`,
        spokenPrompt: `Lingkaran berjari-jari ${r} sentimeter. Berapa kelilingnya?`,
        visual: `⭕ r = ${r} cm → d = ${d} cm`,
        options: numericOptions(circ, 14, 20, ' cm'),
        correctAnswer: `${circ} cm`,
        hint: `Diameter d = 2 × ${r} = ${d} cm. Keliling = 22/7 × d!`,
        explanation: `Keliling = 22/7 × ${d} = ${circ} cm.`,
      };
    }

    case 's6_poly_angles': {
      const a = 90;
      const b = randInt(80, 110);
      const c = randInt(70, 95);
      const ans = 360 - a - b - c;
      return {
        id,
        prompt: `Tiga sudut pada segi empat adalah ${a}°, ${b}°, dan ${c}°. Berapa besar sudut keempatnya?`,
        spokenPrompt: `Tiga sudut segi empat ${a}, ${b}, dan ${c} derajat. Berapa sudut keempatnya?`,
        options: numericOptions(ans, 15, 30, '°'),
        correctAnswer: `${ans}°`,
        hint: 'Jumlah 4 sudut dalam segi empat selalu tepat 360°!',
        explanation: `360° − (${a}° + ${b}° + ${c}°) = ${ans}°.`,
      };
    }

    case 's6_vol_surf': {
      const s = randInt(3, 6);
      const surf = 6 * s * s;
      return {
        id,
        prompt: `Sebuah kubus memiliki panjang rusuk ${s} cm. Berapa LUAS PERMUKAANNYA?`,
        spokenPrompt: `Kubus dengan rusuk ${s} sentimeter. Berapa luas permukaannya?`,
        visual: `🧊 s = ${s} cm (6 sisi persegi)`,
        options: shuffle([`${surf} cm²`, `${s * s * s} cm²`, `${s * s} cm²`, `${surf + 12} cm²`]),
        correctAnswer: `${surf} cm²`,
        hint: `Luas 1 sisi = ${s} × ${s} = ${s * s} cm². Kubus punya 6 sisi!`,
        explanation: `6 × (${s} × ${s}) = 6 × ${s * s} = ${surf} cm².`,
      };
    }

    case 's6_speed': {
      const speed = pick([40, 50, 60, 80]);
      const hours = pick([2, 3, 2.5]);
      const dist = speed * hours;
      return {
        id,
        prompt: `Mobil melaju dengan kecepatan ${speed} km/jam selama ${hours} jam. Berapa JARAK yang ditempuh?`,
        spokenPrompt: `Mobil melaju ${speed} kilometer per jam selama ${hours} jam. Berapa jaraknya?`,
        visual: `🚗 ${speed} km/jam × ${hours} jam`,
        options: numericOptions(dist, 25, 40, ' km'),
        correctAnswer: `${dist} km`,
        hint: 'Jarak = Kecepatan × Waktu!',
        explanation: `${speed} × ${hours} = ${dist} km.`,
      };
    }

    case 's6_pie_prob': {
      const total = pick([40, 80, 120]);
      const ans = total / 4;
      return {
        id,
        prompt: `Pada diagram lingkaran dari ${total} siswa, juring Sains bersudut 90° (¼ lingkaran). Berapa siswa yang memilih Sains?`,
        spokenPrompt: `Dari ${total} siswa, juring Sains seperempat lingkaran. Berapa siswanya?`,
        visual: `🥧 90° / 360° = ¼ dari ${total}`,
        options: numericOptions(ans, 10, 5, ' siswa'),
        correctAnswer: `${ans} siswa`,
        hint: '90° adalah ¼ (25%) dari 360°!',
        explanation: `¼ × ${total} = ${ans} siswa.`,
      };
    }

    case 's6_checkpoint':
    default: {
      const pool: GeneratorKind[] = ['s6_algebra', 's6_pct_discount', 's6_speed', 's6_frac_mul_div', 's6_ratio_prop'];
      return makeSingleQuestion(pick(pool), idx);
    }
  }
}

export function generateModuleQuestions(kind: GeneratorKind, count = 6): MathQuestion[] {
  const results: MathQuestion[] = [];
  for (let i = 0; i < count; i++) {
    results.push(makeSingleQuestion(kind, i));
  }
  return results;
}

export function generatePlacementQuestions(stage: StageId): MathQuestion[] {
  const stageGenerators: Record<StageId, GeneratorKind[]> = {
    EY: ['ey_count_10', 'ey_compare', 'ey_add_5', 'ey_patterns'],
    S1: ['s1_bonds_10', 's1_add_20', 's1_place_value', 's1_time_oclock'],
    S2: ['s2_add_100', 's2_mul_2510', 's2_fractions', 's2_money'],
    S3: ['s3_mul_3468', 's3_equiv_frac', 's3_perimeter', 's3_angles'],
    S4: ['s4_mul_12', 's4_neg_10k', 's4_area_perim', 's4_decimals'],
    S5: ['s5_bodmas', 's5_dec_pct', 's5_angles_tri', 's5_volume'],
    S6: ['s6_algebra', 's6_pct_discount', 's6_speed', 's6_ratio_prop'],
  };
  return stageGenerators[stage].map((gen, idx) => makeSingleQuestion(gen, idx));
}
