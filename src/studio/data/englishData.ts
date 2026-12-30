export interface VocabWord {
  en: string;
  id: string;
  emoji: string;
  phonetic: string;
  example: string;
}

export interface VocabTheme {
  id: string;
  title: string;
  enTitle: string;
  emoji: string;
  color: string;
  words: VocabWord[];
}

export interface PronunciationPack {
  id: string;
  soundLabel: string;
  title: string;
  tip: string;
  pairs: Array<{ a: string; aId: string; b: string; bId: string }>;
}

export const ENGLISH_THEMES: VocabTheme[] = [
  {
    id: 'animals',
    title: 'Hewan',
    enTitle: 'Animals',
    emoji: '🦁',
    color: 'amber',
    words: [
      { en: 'bird', id: 'burung', emoji: '🐦', phonetic: '/bɜːrd/', example: 'The bird can fly high.' },
      { en: 'cat', id: 'kucing', emoji: '🐱', phonetic: '/kæt/', example: 'My cat likes milk.' },
      { en: 'rabbit', id: 'kelinci', emoji: '🐰', phonetic: '/ˈræb.ɪt/', example: 'The rabbit eats a carrot.' },
      { en: 'elephant', id: 'gajah', emoji: '🐘', phonetic: '/ˈel.ɪ.fənt/', example: 'An elephant is very big.' },
      { en: 'fish', id: 'ikan', emoji: '🐟', phonetic: '/fɪʃ/', example: 'The fish swims in water.' },
      { en: 'lion', id: 'singa', emoji: '🦁', phonetic: '/ˈlaɪ.ən/', example: 'The lion is brave.' },
      { en: 'duck', id: 'bebek', emoji: '🦆', phonetic: '/dʌk/', example: 'The duck swims in the pond.' },
      { en: 'turtle', id: 'kura-kura', emoji: '🐢', phonetic: '/ˈtɜːr.təl/', example: 'The turtle walks slowly.' },
      { en: 'butterfly', id: 'kupu-kupu', emoji: '🦋', phonetic: '/ˈbʌt.ər.flaɪ/', example: 'A colorful butterfly!' },
      { en: 'giraffe', id: 'jerapah', emoji: '🦒', phonetic: '/dʒɪˈræf/', example: 'The giraffe has a long neck.' },
    ],
  },
  {
    id: 'food',
    title: 'Makanan & Buah',
    enTitle: 'Food & Fruit',
    emoji: '🍎',
    color: 'rose',
    words: [
      { en: 'apple', id: 'apel', emoji: '🍎', phonetic: '/ˈæp.əl/', example: 'I eat a red apple.' },
      { en: 'banana', id: 'pisang', emoji: '🍌', phonetic: '/bəˈnæn.ə/', example: 'The banana is sweet.' },
      { en: 'bread', id: 'roti', emoji: '🍞', phonetic: '/bred/', example: 'Mom makes warm bread.' },
      { en: 'milk', id: 'susu', emoji: '🥛', phonetic: '/mɪlk/', example: 'Drink milk every morning.' },
      { en: 'rice', id: 'nasi', emoji: '🍚', phonetic: '/raɪs/', example: 'We eat rice for lunch.' },
      { en: 'egg', id: 'telur', emoji: '🥚', phonetic: '/eɡ/', example: 'One boiled egg, please.' },
      { en: 'orange', id: 'jeruk', emoji: '🍊', phonetic: '/ˈɔːr.ɪndʒ/', example: 'Fresh orange juice.' },
      { en: 'water', id: 'air', emoji: '💧', phonetic: '/ˈwɔː.tər/', example: 'Drink enough water.' },
      { en: 'cheese', id: 'keju', emoji: '🧀', phonetic: '/tʃiːz/', example: 'Cheese on my sandwich.' },
      { en: 'watermelon', id: 'semangka', emoji: '🍉', phonetic: '/ˈwɔː.tər.mel.ən/', example: 'Cold watermelon is yummy!' },
    ],
  },
  {
    id: 'school',
    title: 'Sekolah',
    enTitle: 'School',
    emoji: '🎒',
    color: 'blue',
    words: [
      { en: 'book', id: 'buku', emoji: '📖', phonetic: '/bʊk/', example: 'Open your book.' },
      { en: 'pencil', id: 'pensil', emoji: '✏️', phonetic: '/ˈpen.səl/', example: 'Write with a pencil.' },
      { en: 'bag', id: 'tas', emoji: '🎒', phonetic: '/bæɡ/', example: 'Put the book in your bag.' },
      { en: 'ruler', id: 'penggaris', emoji: '📏', phonetic: '/ˈruː.lər/', example: 'Draw a line with a ruler.' },
      { en: 'eraser', id: 'penghapus', emoji: '🧽', phonetic: '/ɪˈreɪ.sər/', example: 'May I borrow your eraser?' },
      { en: 'desk', id: 'meja belajar', emoji: '🪑', phonetic: '/desk/', example: 'Keep your desk neat.' },
      { en: 'teacher', id: 'guru', emoji: '👩‍🏫', phonetic: '/ˈtiː.tʃər/', example: 'Good morning, teacher!' },
      { en: 'clock', id: 'jam dinding', emoji: '🕐', phonetic: '/klɑːk/', example: 'Look at the clock.' },
      { en: 'board', id: 'papan tulis', emoji: '📋', phonetic: '/bɔːrd/', example: 'Read the board carefully.' },
      { en: 'crayon', id: 'krayon', emoji: '🖍️', phonetic: '/ˈkreɪ.ɑːn/', example: 'Color with a blue crayon.' },
    ],
  },
  {
    id: 'family',
    title: 'Keluarga',
    enTitle: 'Family',
    emoji: '👨‍👩‍👧‍👦',
    color: 'emerald',
    words: [
      { en: 'mother', id: 'ibu', emoji: '👩', phonetic: '/ˈmʌð.ər/', example: 'I love my mother.' },
      { en: 'father', id: 'ayah', emoji: '👨', phonetic: '/ˈfɑː.ðər/', example: 'My father reads with me.' },
      { en: 'sister', id: 'saudara perempuan', emoji: '👧', phonetic: '/ˈsɪs.tər/', example: 'My sister is kind.' },
      { en: 'brother', id: 'saudara laki-laki', emoji: '👦', phonetic: '/ˈbrʌð.ər/', example: 'My brother plays football.' },
      { en: 'grandmother', id: 'nenek', emoji: '👵', phonetic: '/ˈɡræn.mʌð.ər/', example: 'Grandmother tells stories.' },
      { en: 'grandfather', id: 'kakek', emoji: '👴', phonetic: '/ˈɡræn.fɑː.ðər/', example: 'Grandfather waters plants.' },
      { en: 'baby', id: 'bayi', emoji: '👶', phonetic: '/ˈbeɪ.bi/', example: 'The baby is smiling.' },
      { en: 'friend', id: 'teman', emoji: '🤝', phonetic: '/frend/', example: 'You are my best friend.' },
    ],
  },
  {
    id: 'colors',
    title: 'Warna & Bentuk',
    enTitle: 'Colors & Shapes',
    emoji: '🎨',
    color: 'purple',
    words: [
      { en: 'red', id: 'merah', emoji: '🔴', phonetic: '/red/', example: 'A red strawberry.' },
      { en: 'blue', id: 'biru', emoji: '🔵', phonetic: '/bluː/', example: 'The sky is blue.' },
      { en: 'green', id: 'hijau', emoji: '🟢', phonetic: '/ɡriːn/', example: 'Green leaves on the tree.' },
      { en: 'yellow', id: 'kuning', emoji: '🟡', phonetic: '/ˈjel.oʊ/', example: 'The sun is yellow.' },
      { en: 'circle', id: 'lingkaran', emoji: '⭕', phonetic: '/ˈsɜːr.kəl/', example: 'A ball is a circle.' },
      { en: 'square', id: 'persegi', emoji: '🟦', phonetic: '/skwer/', example: 'Four equal sides.' },
      { en: 'triangle', id: 'segitiga', emoji: '🔺', phonetic: '/ˈtraɪ.æŋ.ɡəl/', example: 'A triangle has three corners.' },
      { en: 'star', id: 'bintang', emoji: '⭐', phonetic: '/stɑːr/', example: 'You earned a gold star!' },
    ],
  },
  {
    id: 'body',
    title: 'Bagian Tubuh',
    enTitle: 'Body Parts',
    emoji: '🖐️',
    color: 'sky',
    words: [
      { en: 'head', id: 'kepala', emoji: '🙂', phonetic: '/hed/', example: 'Nod your head.' },
      { en: 'eyes', id: 'mata', emoji: '👀', phonetic: '/aɪz/', example: 'Close your eyes.' },
      { en: 'ears', id: 'telinga', emoji: '👂', phonetic: '/ɪrz/', example: 'Listen with your ears.' },
      { en: 'nose', id: 'hidung', emoji: '👃', phonetic: '/noʊz/', example: 'Smell the flower.' },
      { en: 'mouth', id: 'mulut', emoji: '👄', phonetic: '/maʊθ/', example: 'Smile with your mouth.' },
      { en: 'hand', id: 'tangan', emoji: '🖐️', phonetic: '/hænd/', example: 'Wash your hands.' },
      { en: 'foot', id: 'kaki', emoji: '🦶', phonetic: '/fʊt/', example: 'Stamp your foot.' },
      { en: 'heart', id: 'jantung / hati', emoji: '❤️', phonetic: '/hɑːrt/', example: 'Be kind in your heart.' },
    ],
  },
  {
    id: 'daily',
    title: 'Kegiatan Harian',
    enTitle: 'Daily Routine',
    emoji: '⏰',
    color: 'indigo',
    words: [
      { en: 'wake up', id: 'bangun tidur', emoji: '🌅', phonetic: '/weɪk ʌp/', example: 'I wake up at six.' },
      { en: 'brush teeth', id: 'sikat gigi', emoji: '🪥', phonetic: '/brʌʃ tiːθ/', example: 'Brush your teeth well.' },
      { en: 'study', id: 'belajar', emoji: '📚', phonetic: '/ˈstʌd.i/', example: 'Let us study together.' },
      { en: 'play', id: 'bermain', emoji: '⚽', phonetic: '/pleɪ/', example: 'We play after school.' },
      { en: 'read', id: 'membaca', emoji: '📖', phonetic: '/riːd/', example: 'Read a story before bed.' },
      { en: 'sleep', id: 'tidur', emoji: '😴', phonetic: '/sliːp/', example: 'Good night, sleep tight.' },
      { en: 'help', id: 'membantu', emoji: '🤲', phonetic: '/help/', example: 'I help my mom cook.' },
      { en: 'pray', id: 'berdoa', emoji: '🙏', phonetic: '/preɪ/', example: 'Pray before eating.' },
    ],
  },
  {
    id: 'weather',
    title: 'Cuaca & Alam',
    enTitle: 'Weather & Nature',
    emoji: '🌈',
    color: 'teal',
    words: [
      { en: 'sun', id: 'matahari', emoji: '☀️', phonetic: '/sʌn/', example: 'The sun shines bright.' },
      { en: 'rain', id: 'hujan', emoji: '🌧️', phonetic: '/reɪn/', example: 'Bring an umbrella in the rain.' },
      { en: 'cloud', id: 'awan', emoji: '☁️', phonetic: '/klaʊd/', example: 'White clouds in the sky.' },
      { en: 'rainbow', id: 'pelangi', emoji: '🌈', phonetic: '/ˈreɪn.boʊ/', example: 'Look at the rainbow!' },
      { en: 'tree', id: 'pohon', emoji: '🌳', phonetic: '/triː/', example: 'A tall green tree.' },
      { en: 'flower', id: 'bunga', emoji: '🌸', phonetic: '/ˈflaʊ.ər/', example: 'The flower smells nice.' },
      { en: 'mountain', id: 'gunung', emoji: '⛰️', phonetic: '/ˈmaʊn.tən/', example: 'The mountain is very high.' },
      { en: 'beach', id: 'pantai', emoji: '🏖️', phonetic: '/biːtʃ/', example: 'Holiday at the beach!' },
    ],
  },
  {
    id: 'vehicles',
    title: 'Kendaraan',
    enTitle: 'Vehicles',
    emoji: '🚗',
    color: 'orange',
    words: [
      { en: 'car', id: 'mobil', emoji: '🚗', phonetic: '/kɑːr/', example: 'A fast red car.' },
      { en: 'bus', id: 'bus', emoji: '🚌', phonetic: '/bʌs/', example: 'Go to school by bus.' },
      { en: 'bicycle', id: 'sepeda', emoji: '🚲', phonetic: '/ˈbaɪ.sɪ.kəl/', example: 'I ride my bicycle.' },
      { en: 'train', id: 'kereta api', emoji: '🚆', phonetic: '/treɪn/', example: 'The train goes very fast.' },
      { en: 'airplane', id: 'pesawat', emoji: '✈️', phonetic: '/ˈer.pleɪn/', example: 'An airplane flies above clouds.' },
      { en: 'ship', id: 'kapal laut', emoji: '🚢', phonetic: '/ʃɪp/', example: 'The ship sails on the sea.' },
    ],
  },
  {
    id: 'home',
    title: 'Di Rumah',
    enTitle: 'At Home',
    emoji: '🏠',
    color: 'emerald',
    words: [
      { en: 'house', id: 'rumah', emoji: '🏠', phonetic: '/haʊs/', example: 'Welcome to my house.' },
      { en: 'bedroom', id: 'kamar tidur', emoji: '🛏️', phonetic: '/ˈbed.ruːm/', example: 'Tidy up your bedroom.' },
      { en: 'kitchen', id: 'dapur', emoji: '🍳', phonetic: '/ˈkɪtʃ.ən/', example: 'Mom is in the kitchen.' },
      { en: 'door', id: 'pintu', emoji: '🚪', phonetic: '/dɔːr/', example: 'Please close the door.' },
      { en: 'window', id: 'jendela', emoji: '🪟', phonetic: '/ˈwɪn.doʊ/', example: 'Open the window.' },
      { en: 'lamp', id: 'lampu', emoji: '💡', phonetic: '/læmp/', example: 'Turn on the study lamp.' },
    ],
  },
  {
    id: 'clothes',
    title: 'Pakaian',
    enTitle: 'Clothes',
    emoji: '👕',
    color: 'blue',
    words: [
      { en: 'shirt', id: 'baju / kemeja', emoji: '👕', phonetic: '/ʃɜːrt/', example: 'A clean white shirt.' },
      { en: 'shoes', id: 'sepatu', emoji: '👟', phonetic: '/ʃuːz/', example: 'Tie your shoes.' },
      { en: 'hat', id: 'topi', emoji: '🧢', phonetic: '/hæt/', example: 'Wear a hat outside.' },
      { en: 'jacket', id: 'jaket', emoji: '🧥', phonetic: '/ˈdʒæk.ɪt/', example: 'It is cold, wear a jacket.' },
      { en: 'socks', id: 'kaus kaki', emoji: '🧦', phonetic: '/sɑːks/', example: 'A pair of blue socks.' },
      { en: 'glasses', id: 'kacamata', emoji: '👓', phonetic: '/ˈɡlæs.ɪz/', example: 'My dad wears glasses.' },
    ],
  },
  {
    id: 'holiday',
    title: 'Liburan Seru',
    enTitle: 'Fun Holiday',
    emoji: '🏕️',
    color: 'amber',
    words: [
      { en: 'holiday', id: 'liburan', emoji: '🎉', phonetic: '/ˈhɑː.lə.deɪ/', example: 'Happy school holiday!' },
      { en: 'camp', id: 'berkemah', emoji: '⛺', phonetic: '/kæmp/', example: 'We camp under the stars.' },
      { en: 'zoo', id: 'kebun binatang', emoji: '🦓', phonetic: '/zuː/', example: 'Let us visit the zoo.' },
      { en: 'park', id: 'taman', emoji: '🏞️', phonetic: '/pɑːrk/', example: 'Jogging at the park.' },
      { en: 'camera', id: 'kamera', emoji: '📷', phonetic: '/ˈkæm.rə/', example: 'Smile for the camera!' },
      { en: 'ticket', id: 'tiket', emoji: '🎫', phonetic: '/ˈtɪk.ɪt/', example: 'Keep your train ticket.' },
    ],
  },
];

export const PRONUNCIATION_PACKS: PronunciationPack[] = [
  {
    id: 'th-vs-s',
    soundLabel: 'TH vs S / T',
    title: 'Bunyi "th" (Ujung lidah sedikit di antara gigi)',
    tip: 'Jangan dibaca "t" atau "s" biasa — tempelkan ujung lidah ringan di gigi atas lalu hembuskan napas.',
    pairs: [
      { a: 'think', aId: 'berpikir', b: 'sink', bId: 'wastafel' },
      { a: 'thin', aId: 'tipis', b: 'tin', bId: 'kaleng' },
      { a: 'three', aId: 'tiga', b: 'tree', bId: 'pohon' },
      { a: 'thank', aId: 'terima kasih', b: 'tank', bId: 'tangki' },
    ],
  },
  {
    id: 'v-vs-f',
    soundLabel: 'V vs F',
    title: 'Bunyi "v" (Bergetar) vs "f" (Hembusan)',
    tip: 'Pegang tenggorokan: saat ucap "V" terasa getaran, saat ucap "F" hanya hembusan angin.',
    pairs: [
      { a: 'van', aId: 'mobil van', b: 'fan', bId: 'kipas angin' },
      { a: 'very', aId: 'sangat', b: 'ferry', bId: 'kapal feri' },
      { a: 'vine', aId: 'tanaman rambat', b: 'fine', bId: 'baik-baik saja' },
      { a: 'save', aId: 'menyimpan', b: 'safe', bId: 'aman' },
    ],
  },
  {
    id: 'sh-vs-s',
    soundLabel: 'SH vs S',
    title: 'Bunyi "sh" (Seperti menyuruh diam "ssshh")',
    tip: 'Moncongkan bibir sedikit saat mengucapkan "sh" agar beda dengan "s" biasa.',
    pairs: [
      { a: 'ship', aId: 'kapal', b: 'sip', bId: 'menyeruput' },
      { a: 'sheep', aId: 'domba', b: 'sleep', bId: 'tidur' },
      { a: 'shoe', aId: 'sepatu', b: 'zoo', bId: 'kebun binatang' },
      { a: 'wash', aId: 'mencuci', b: 'was', bId: 'dulu/adalah' },
    ],
  },
  {
    id: 'ch-vs-sh',
    soundLabel: 'CH vs SH',
    title: 'Bunyi "ch" (Tegas seperti "c" + "sh")',
    tip: 'Bunyi "ch" diawali letupan ringan seperti suara kereta "chu-chu".',
    pairs: [
      { a: 'chair', aId: 'kursi', b: 'share', bId: 'berbagi' },
      { a: 'cheap', aId: 'murah', b: 'sheep', bId: 'domba' },
      { a: 'watch', aId: 'jam tangan', b: 'wash', bId: 'mencuci' },
      { a: 'chip', aId: 'keripik', b: 'ship', bId: 'kapal' },
    ],
  },
  {
    id: 'long-i',
    soundLabel: 'EE vs I',
    title: 'Vokal Panjang "ee" vs Pendek "i"',
    tip: 'Tersenyum lebar saat mengucapkan "ee" panjang (sheep), dan singkat saja untuk "i" (ship).',
    pairs: [
      { a: 'sheep', aId: 'domba', b: 'ship', bId: 'kapal' },
      { a: 'feet', aId: 'kaki', b: 'fit', bId: 'bugar / pas' },
      { a: 'seat', aId: 'tempat duduk', b: 'sit', bId: 'duduk' },
      { a: 'green', aId: 'hijau', b: 'grin', bId: 'menyeringai' },
    ],
  },
  {
    id: 'p-vs-b',
    soundLabel: 'P vs B',
    title: 'Letupan "p" (Berhembus) vs "b" (Bergetar)',
    tip: 'Taruh telapak tangan di depan mulut: "P" mendorong angin ke tangan, "B" lebih lembut.',
    pairs: [
      { a: 'pear', aId: 'buah pir', b: 'bear', bId: 'beruang' },
      { a: 'park', aId: 'taman', b: 'bark', bId: 'gonggongan' },
      { a: 'pen', aId: 'pulpen', b: 'ben', bId: 'nama Ben' },
      { a: 'pig', aId: 'babi', b: 'big', bId: 'besar' },
    ],
  },
  {
    id: 'r-vs-l',
    soundLabel: 'R vs L',
    title: 'Bunyi "r" (Lidah melengkung, tidak menyentuh langit-langit) vs "l"',
    tip: 'Untuk "L", ujung lidah menyentuh belakang gigi atas; untuk "R" Inggris, lidah menggantung lembut.',
    pairs: [
      { a: 'rice', aId: 'nasi', b: 'lice', bId: 'kutu' },
      { a: 'read', aId: 'membaca', b: 'lead', bId: 'memimpin' },
      { a: 'right', aId: 'kanan / benar', b: 'light', bId: 'cahaya' },
      { a: 'rain', aId: 'hujan', b: 'lane', bId: 'jalur' },
    ],
  },
  {
    id: 'silent',
    soundLabel: 'Silent Letters',
    title: 'Huruf yang Tidak Dibaca (Silent K, W, B)',
    tip: 'Beberapa huruf di awal/akhir kata Inggris ditulis tetapi tidak diucapkan.',
    pairs: [
      { a: 'knee', aId: 'lutut (dibaca ni:)', b: 'key', bId: 'kunci' },
      { a: 'write', aId: 'menulis (dibaca rait)', b: 'right', bId: 'benar' },
      { a: 'lamb', aId: 'anak domba (dibaca læm)', b: 'lamp', bId: 'lampu' },
      { a: 'know', aId: 'tahu (dibaca nou)', b: 'no', bId: 'tidak' },
    ],
  },
];

export const MERDEKA_PHASES = [
  {
    id: 'fase-a',
    label: 'Fase A · Kelas 1–2 SD',
    count: 6,
    topics: [
      { title: 'Bilangan sampai 100', desc: 'Membaca, menulis & membandingkan nilai tempat puluhan–satuan.' },
      { title: 'Penjumlahan & Pengurangan ≤ 20', desc: 'Strategi pasangan 10 dan hitung mental cepat.' },
      { title: 'Setengah & Seperempat', desc: 'Mengenal pecahan sederhana lewat gambar kue & buah.' },
      { title: 'Bangun Datar & Bangun Ruang', desc: 'Segitiga, persegi, lingkaran, kubus, bola & tabung.' },
      { title: 'Pola Bilangan & Gambar', desc: 'Melanjutkan pola berulang dan loncat 2, 5, 10.' },
      { title: 'Mengukur Panjang & Hari', desc: 'Membandingkan panjang benda, nama hari & membaca jam tepat.' },
    ],
  },
  {
    id: 'fase-b',
    label: 'Fase B · Kelas 3–4 SD',
    count: 12,
    topics: [
      { title: 'Bilangan sampai 10.000', desc: 'Nilai tempat ribuan, ratusan, puluhan, satuan & pembulatan.' },
      { title: 'Penjumlahan & Pengurangan ≤ 1.000', desc: 'Hitung bersusun dengan teknik menyimpan & meminjam.' },
      { title: 'Perkalian & Pembagian', desc: 'Otomatisasi 15 fakta inti & pembagian bersusun (porogapit).' },
      { title: 'Kalimat Matematika', desc: 'Mencari bilangan yang belum diketahui dalam kotak misteri.' },
      { title: 'Faktor & Kelipatan', desc: 'Faktor bilangan, kelipatan persekutuan & bilangan prima.' },
      { title: 'Pecahan Senilai', desc: 'Menyederhanakan & membandingkan pecahan berpenyebut beda.' },
      { title: 'Desimal & Persen', desc: 'Mengubah pecahan ke desimal dan persen sehari-hari.' },
      { title: 'Uang Rupiah & Kembalian', desc: 'Soal cerita belanja, diskon sederhana & hitung kembalian.' },
      { title: 'Jam & Satuan Waktu', desc: 'Selisih waktu, konversi jam–menit–detik.' },
      { title: 'Satuan Panjang & Berat', desc: 'Tangga km–m–cm dan kg–gram.' },
      { title: 'Keliling & Luas Bangun Datar', desc: 'Persegi, persegi panjang & gabungan sederhana.' },
      { title: 'Diagram Batang & Piktogram', desc: 'Membaca data tabel dan menjawab pertanyaan grafik.' },
    ],
  },
  {
    id: 'fase-c',
    label: 'Fase C · Kelas 5–6 SD',
    count: 6,
    topics: [
      { title: 'Bilangan Besar & Operasi Campuran', desc: 'Prioritas kurung, kali/bagi dulu sebelum tambah/kurang.' },
      { title: 'KPK & FPB Soal Cerita', desc: 'Penerapan jadwal bersama & pembagian paket sama rata.' },
      { title: 'Operasi Pecahan Lengkap', desc: 'Tambah, kurang, kali, bagi pecahan biasa & campuran.' },
      { title: 'Luas Segitiga, Lingkaran & Volume', desc: 'Kubus, balok, prisma & soal bangun ruang ujian.' },
      { title: 'Sudut & Koordinat', desc: 'Mengukur sudut lancip/tumpul & membaca bidang kartesius.' },
      { title: 'Modus, Rata-rata & Peluang', desc: 'Statistika dasar & persiapan ujian sekolah / TKA Kelas 6.' },
    ],
  },
];

export function speakEnglish(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  utter.rate = 0.88;
  const voices = window.speechSynthesis.getVoices();
  const best =
    voices.find((v) => v.lang.startsWith('en-US') && /google|samantha|natural|female/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith('en'));
  if (best) utter.voice = best;
  window.speechSynthesis.speak(utter);
}
