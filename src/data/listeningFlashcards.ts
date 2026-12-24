export type ListeningCategory =
  | 'Posisi & Ruang'
  | 'Urutan & Waktu'
  | 'Hitung Cepat Lisan'
  | 'Fokus & Detail'
  | 'Logika & Perbandingan';

export interface ListeningCard {
  id: string;
  code: string;
  level: 1 | 2 | 3;
  category: ListeningCategory;
  topicLabel: string;
  statement: string;
  question: string;
  answer: string;
}

// 100 Kartu Listening Flashcard KidStack by FlowStack (Melatih Fokus, Daya Simak & Memori Kerja Anak)
const RAW_CARDS: Array<[ListeningCategory, string, 1 | 2 | 3, string, string, string]> = [
  // ===================== 1–20: POSISI & RUANG =====================
  ['Posisi & Ruang', 'Matematika: Posisi', 1, 'Di sebelah kiri Dita ada tas. Di sebelah kanan Dita ada botol.', 'Benda apa yang berada di sebelah kanan Dita?', 'Botol.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 1, 'Di atas meja ada buku tulis. Di bawah meja ada sepatu olahraga.', 'Di mana letak sepatu olahraga?', 'Di bawah meja.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 1, 'Raka berdiri di depan papan tulis. Nadia duduk di belakang Raka.', 'Siapa yang berada di depan?', 'Raka.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 1, 'Di sebelah kanan lampu ada jam beker. Di sebelah kiri lampu ada gelas.', 'Benda apa yang ada di sebelah kiri lampu?', 'Gelas.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 1, 'Kucing tidur di atas karpet. Bola menggelinding di bawah kursi.', 'Hewan apa yang ada di atas karpet?', 'Kucing.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 1, 'Pensil diletakkan di dalam kotak pensil. Penghapus diletakkan di luar kotak pensil.', 'Benda apa yang ada di luar kotak pensil?', 'Penghapus.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 1, 'Di sebelah kiri pintu ada rak sepatu. Di sebelah kanan pintu ada payung.', 'Apa yang berada di sebelah kiri pintu?', 'Rak sepatu.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 2, 'Budi duduk di antara Sinta dan Dino. Sinta di sebelah kiri, Dino di sebelah kanan.', 'Siapa yang duduk di tengah?', 'Budi.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 2, 'Di rak paling atas ada kamus. Di rak tengah ada komik. Di rak bawah ada majalah.', 'Buku apa yang disimpan di rak tengah?', 'Komik.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 2, 'Apel di sebelah kiri piring, jeruk di tengah piring, dan pisang di sebelah kanan piring.', 'Buah apa yang ada di sebelah kanan piring?', 'Pisang.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 2, 'Rumah Rani berada di sebelah utara taman. Sekolah berada di sebelah selatan taman.', 'Di arah mana letak rumah Rani dari taman?', 'Utara.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 2, 'Mobil merah parkir di depan mobil biru. Mobil putih parkir di belakang mobil biru.', 'Mobil warna apa yang parkir di tengah?', 'Mobil biru.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 2, 'Di kantong kiri ada kelereng. Di kantong kanan ada uang logam. Di tas ada botol minum.', 'Di mana letak uang logam?', 'Di kantong kanan.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 2, 'Burung hinggap di atas dahan. Kelinci makan wortel di bawah pohon.', 'Hewan apa yang berada di bawah pohon?', 'Kelinci.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 2, 'Gelas hijau di sebelah kiri teko. Gelas kuning di sebelah kanan teko.', 'Gelas warna apa yang ada di sebelah kiri teko?', 'Gelas hijau.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 3, 'Ada tiga kotak berjajar: kotak merah di kiri, biru di tengah, hijau di kanan. Koin ada di kotak kanan.', 'Kotak warna apa yang berisi koin?', 'Kotak hijau.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 3, 'Lina menghadap ke timur. Di sebelah kanannya ada selatan, dan di belakangnya ada barat.', 'Ke arah mana punggung Lina menghadap?', 'Barat.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 3, 'Di barisan kursi: Aina paling depan, lalu Bagas, lalu Citra, dan paling belakang Dafa.', 'Siapa yang duduk tepat di depan Citra?', 'Bagas.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 3, 'Sepeda berada di antara pohon mangga dan pagar. Pohon mangga di kiri, pagar di kanan.', 'Apa yang berada di sebelah kanan sepeda?', 'Pagar.'],
  ['Posisi & Ruang', 'Matematika: Posisi', 3, 'Di atas lemari ada koper. Di dalam lemari ada baju. Di samping lemari ada cermin.', 'Benda apa yang berada di samping lemari?', 'Cermin.'],

  // ===================== 21–40: URUTAN & WAKTU =====================
  ['Urutan & Waktu', 'Fokus: Urutan', 1, 'Hari ini hari Selasa. Besok Rani ada jadwal les berenang.', 'Hari apa Rani les berenang?', 'Hari Rabu.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 1, 'Sebelum sarapan, Adi mencuci tangan. Setelah sarapan, Adi memakai sepatu.', 'Apa yang dilakukan Adi setelah sarapan?', 'Memakai sepatu.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 1, 'Kemarin hari Minggu. Ayah mengajak keluarga pergi ke taman.', 'Hari apa hari ini?', 'Hari Senin.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 1, 'Urutan lampu lalu lintas dari atas ke bawah adalah merah, kuning, lalu hijau.', 'Warna lampu apa yang berada di tengah?', 'Kuning.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 1, 'Bima bangun pukul enam pagi. Setengah jam kemudian ia berangkat sekolah.', 'Pukul berapa Bima berangkat sekolah?', 'Pukul setengah tujuh (06.30).'],
  ['Urutan & Waktu', 'Fokus: Urutan', 1, 'Di lomba lari, Edo finis pertama, Fajar kedua, dan Gilang ketiga.', 'Siapa yang meraih juara kedua?', 'Fajar.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 1, 'Bulan ini adalah bulan Maret. Bulan depan kelas kami akan berdarmawisata.', 'Bulan apa kelas akan berdarmawisata?', 'Bulan April.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 2, 'Sari mengerjakan PR matematika dulu, lalu membaca komik, terakhir merapikan tas.', 'Kegiatan apa yang dilakukan Sari paling pertama?', 'Mengerjakan PR matematika.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 2, 'Kereta berangkat pukul 08.00 dan tiba di tujuan dua jam kemudian.', 'Pukul berapa kereta tiba di tujuan?', 'Pukul 10.00.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 2, 'Tiga anak antre di kantin: Maya datang lebih dulu dari Tono, dan Tono lebih dulu dari Rina.', 'Siapa yang paling terakhir antre?', 'Rina.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 2, 'Hari ini hari Jumat. Dua hari lagi adalah hari libur bersama keluarga.', 'Hari apa liburan keluarga dilaksanakan?', 'Hari Minggu.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 2, 'Ibu merebus air selama 10 menit, lalu menyeduh teh selama 5 menit.', 'Berapa menit total waktu Ibu membuat teh?', '15 menit.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 2, 'Urutan bulan: Januari, Februari, Maret, April, Mei.', 'Bulan apa yang berada tepat sebelum April?', 'Maret.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 2, 'Dina mulai belajar pukul 19.00 dan selesai pukul 19.30.', 'Berapa menit lama Dina belajar?', '30 menit.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 2, 'Pertama kita kupas pisang, kedua kita potong-potong, ketiga kita campur dengan susu.', 'Apa langkah kedua?', 'Memotong-motong pisang.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 3, 'Jika lusa adalah hari Kamis, maka hari ini dua hari sebelumnya.', 'Hari apa hari ini?', 'Hari Selasa.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 3, 'Ulangan dimulai pukul 09.15 dan berlangsung selama 45 menit.', 'Pukul berapa ulangan selesai?', 'Pukul 10.00.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 3, 'Andi tiba sebelum Budi. Caca tiba setelah Budi. Dedi tiba paling pertama sebelum Andi.', 'Siapa yang tiba di urutan kedua?', 'Andi.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 3, 'Sekarang bulan Oktober. Tiga bulan lagi tahun baru akan tiba.', 'Bulan apa tiga bulan setelah Oktober?', 'Januari.'],
  ['Urutan & Waktu', 'Fokus: Urutan', 3, 'Pelajaran IPA 40 menit, istirahat 15 menit, lalu Matematika 40 menit.', 'Kegiatan apa yang berada di antara IPA dan Matematika?', 'Istirahat (15 menit).'],

  // ===================== 41–60: HITUNG CEPAT LISAN =====================
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 1, 'Ibu punya 6 jeruk. Ayah membeli lagi 4 jeruk di pasar.', 'Berapa jumlah jeruk seluruhnya sekarang?', '10 jeruk.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 1, 'Di piring ada 9 kue donat. Dimakan adik 3 donat.', 'Berapa sisa kue donat di piring?', '6 donat.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 1, 'Rafi punya 3 kotak pensil. Tiap kotak berisi 5 pensil.', 'Berapa total pensil milik Rafi?', '15 pensil.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 1, 'Ada 2 sepeda di teras. Setiap sepeda memiliki 2 roda.', 'Berapa jumlah seluruh roda sepeda?', '4 roda.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 1, 'Nadia membeli 4 bungkus stiker. Tiap bungkus berisi 4 stiker.', 'Berapa jumlah seluruh stiker Nadia?', '16 stiker.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 1, 'Di kolam ada 12 ikan mas. Lalu 5 ikan dipindahkan ke akuarium.', 'Berapa sisa ikan di kolam?', '7 ikan.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 1, 'Bima menabung Rp5.000 hari Senin dan Rp5.000 hari Selasa.', 'Berapa total tabungan Bima?', 'Rp10.000.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 2, 'Ada 6 baris kursi di kelas. Setiap baris ada 5 kursi.', 'Berapa jumlah kursi di kelas itu?', '30 kursi.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 2, 'Ibu membeli 7 pak roti. Setiap pak berisi 4 roti.', 'Berapa potong roti yang dibeli Ibu?', '28 roti.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 2, 'Kakak punya 24 permen dan membaginya rata kepada 4 adiknya.', 'Berapa permen yang diterima tiap adik?', '6 permen.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 2, 'Sebuah rak punya 4 tingkat. Setiap tingkat berisi 8 buku cerita.', 'Berapa jumlah seluruh buku cerita?', '32 buku.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 2, 'Di keranjang ada 7 kotak telur. Tiap kotak berisi 6 butir telur.', 'Berapa butir telur seluruhnya?', '42 telur.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 2, 'Uang jajan Raka Rp20.000. Ia membeli buku seharga Rp13.000.', 'Berapa uang kembalian Raka?', 'Rp7.000.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 2, 'Ada 8 tenda pramuka. Setiap tenda diisi 7 siswa.', 'Berapa jumlah seluruh siswa pramuka?', '56 siswa.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 2, 'Pak Tani memanen 9 keranjang apel. Tiap keranjang berisi 5 apel.', 'Berapa apel yang dipanen Pak Tani?', '45 apel.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 3, 'Ibu membeli 6 kotak kue berisi 8 potong, lalu dimakan 8 potong.', 'Berapa potong kue yang tersisa?', '40 potong.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 3, 'Ada 7 kelompok siswa, tiap kelompok 7 anak. Lalu datang 1 anak lagi.', 'Berapa total anak sekarang?', '50 anak.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 3, 'Di toko ada 8 rak mainan. Setiap rak berisi 8 mobil-mobilan.', 'Berapa jumlah mobil-mobilan seluruhnya?', '64 mobil-mobilan.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 3, 'Harga 1 buku Rp6.000. Dita membeli 7 buku tulis.', 'Berapa total yang harus dibayar Dita?', 'Rp42.000.'],
  ['Hitung Cepat Lisan', 'Matematika: Hitung Lisan', 3, 'Ayah punya 9 ikat rambutan, tiap ikat berisi 7 buah.', 'Berapa buah rambutan seluruhnya?', '63 buah.'],

  // ===================== 61–80: FOKUS & DETAIL =====================
  ['Fokus & Detail', 'Memori: Detail', 1, 'Lani memakai jaket kuning dan sepatu putih saat pergi ke taman.', 'Apa warna sepatu yang dipakai Lani?', 'Putih.'],
  ['Fokus & Detail', 'Memori: Detail', 1, 'Di kebun binatang, Bima melihat gajah besar, jerapah tinggi, dan penguin lucu.', 'Hewan apa yang disebut paling terakhir?', 'Penguin.'],
  ['Fokus & Detail', 'Memori: Detail', 1, 'Ayah memesan kopi hangat, Ibu memesan jus alpukat, dan Raka memesan es teh manis.', 'Apa minuman yang dipesan Ibu?', 'Jus alpukat.'],
  ['Fokus & Detail', 'Memori: Detail', 1, 'Di meja belajar ada penggaris biru, penghapus hijau, dan rautan merah.', 'Benda apa yang berwarna hijau?', 'Penghapus.'],
  ['Fokus & Detail', 'Memori: Detail', 1, 'Kucing milik Sinta bernama Milo. Bulunya berwarna putih dengan ekor cokelat.', 'Siapa nama kucing milik Sinta?', 'Milo.'],
  ['Fokus & Detail', 'Memori: Detail', 1, 'Pak Budi menanam pohon mangga, jambu, dan pepaya di halaman belakang.', 'Ada berapa jenis pohon yang ditanam Pak Budi?', '3 jenis pohon.'],
  ['Fokus & Detail', 'Memori: Detail', 1, 'Di ruang tamu ada sofa abu-abu, meja kayu, dan vas bunga mawar.', 'Bunga apa yang ada di dalam vas?', 'Bunga mawar.'],
  ['Fokus & Detail', 'Memori: Detail', 2, 'Tiga sahabat punya hobi berbeda: Ali suka melukis, Bela suka menyanyi, dan Ciko suka bersepeda.', 'Siapa yang hobinya menyanyi?', 'Bela.'],
  ['Fokus & Detail', 'Memori: Detail', 2, 'Ibu membeli 2 kg beras, 1 kg gula, dan setengah kg telur di warung dekat rumah.', 'Barang apa yang dibeli sebanyak 1 kg?', 'Gula.'],
  ['Fokus & Detail', 'Memori: Detail', 2, 'Kereta api melaju dari Bandung ke Surabaya melewati Yogyakarta pada malam hari.', 'Kota mana yang menjadi tujuan akhir kereta?', 'Surabaya.'],
  ['Fokus & Detail', 'Memori: Detail', 2, 'Di dalam kulkas ada susu stroberi di rak atas, puding cokelat di rak tengah, dan buah melon di rak bawah.', 'Di rak mana letak puding cokelat?', 'Di rak tengah.'],
  ['Fokus & Detail', 'Memori: Detail', 2, 'Saat piknik, Rina membawa tikar biru, Tono membawa bola voli, dan Dika membawa termos air.', 'Siapa yang membawa termos air?', 'Dika.'],
  ['Fokus & Detail', 'Memori: Detail', 2, 'Di perpustakaan, nomor kartu anggota Nadia adalah 4-7-2-9.', 'Angka berapa yang ada di urutan ketiga?', 'Angka 2.'],
  ['Fokus & Detail', 'Memori: Detail', 2, 'Bu Guru meminta siswa membawa gunting, lem kertas, dan kertas origami kuning besok.', 'Warna kertas origami apa yang harus dibawa?', 'Kuning.'],
  ['Fokus & Detail', 'Memori: Detail', 2, 'Di kelas 4A ada 3 jendela besar, 2 papan tulis, dan 1 jam dinding.', 'Berapa jumlah papan tulis di kelas 4A?', '2 papan tulis.'],
  ['Fokus & Detail', 'Memori: Detail', 3, 'Empat anak memakai kaos warna berbeda: Reza merah, Sari biru, Tio hijau, dan Una kuning. Tio meminjam topi Reza.', 'Warna kaos siapa yang topinya dipinjam Tio?', 'Merah (Reza).'],
  ['Fokus & Detail', 'Memori: Detail', 3, 'Kode loker kelas adalah: A - 8 - K - 3 - B.', 'Sebutkan dua angka yang ada pada kode loker tersebut!', '8 dan 3.'],
  ['Fokus & Detail', 'Memori: Detail', 3, 'Di toko kue: donat cokelat Rp5.000, roti keju Rp7.000, kue lapis Rp4.000. Dino memilih roti keju.', 'Berapa harga kue yang dipilih Dino?', 'Rp7.000.'],
  ['Fokus & Detail', 'Memori: Detail', 3, 'Kakak lupa menaruh kunci. Kunci tidak ada di meja atau tas, melainkan tergantung di dekat pintu dapur.', 'Di mana kunci itu berada?', 'Tergantung di dekat pintu dapur.'],
  ['Fokus & Detail', 'Memori: Detail', 3, 'Urutan hewan di cerita: kelinci, kura-kura, rubah, burung hantu, dan rusa.', 'Hewan apa yang disebut tepat setelah rubah?', 'Burung hantu.'],

  // ===================== 81–100: LOGIKA & PERBANDINGAN =====================
  ['Logika & Perbandingan', 'Logika: Perbandingan', 1, 'Gajah lebih berat daripada kambing. Kambing lebih berat daripada kucing.', 'Hewan mana yang paling ringan?', 'Kucing.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 1, 'Pensil Raka lebih panjang dari pensil Dita. Pensil Dita lebih panjang dari pensil Edo.', 'Pensil siapa yang paling panjang?', 'Pensil Raka.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 1, 'Es batu terasa dingin. Sup ayam yang baru dimasak terasa panas.', 'Mana yang terasa dingin?', 'Es batu.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 1, 'Pesawat terbang lebih cepat dari kereta api. Kereta api lebih cepat dari sepeda.', 'Kendaraan mana yang paling lambat?', 'Sepeda.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 1, 'Ayah lebih tinggi daripada Ibu. Ibu lebih tinggi daripada Nadia.', 'Siapa yang paling tinggi?', 'Ayah.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 1, 'Jika langit mendung tebal dan turun hujan, kita sebaiknya memakai payung atau jas hujan.', 'Benda apa yang dipakai saat hujan?', 'Payung atau jas hujan.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 1, 'Kotak A berisi 10 kelereng. Kotak B berisi 15 kelereng.', 'Kotak mana yang isinya lebih banyak?', 'Kotak B.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 2, 'Semua burung memiliki sayap. Merpati adalah seekor burung.', 'Apakah merpati memiliki sayap?', 'Ya, punya sayap.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 2, 'Bola basket lebih besar dari bola tenis. Bola tenis lebih besar dari kelereng.', 'Benda mana yang ukurannya di tengah-tengah?', 'Bola tenis.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 2, 'Umur Kakak 12 tahun. Umur Adik 4 tahun lebih muda dari Kakak.', 'Berapa umur Adik?', '8 tahun.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 2, 'Lampu kamar menyala saat sakelar ditekan ke bawah, dan mati saat ditekan ke atas.', 'Ke arah mana sakelar ditekan agar lampu mati?', 'Ke atas.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 2, 'Di meja ada apel, jeruk, pisang, dan sendok.', 'Benda mana yang bukan termasuk buah?', 'Sendok.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 2, 'Tas Rani lebih berat dari tas Sinta, tetapi lebih ringan dari tas Budi.', 'Tas siapa yang paling berat?', 'Tas Budi.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 2, 'Jika 1 minggu ada 7 hari, maka 2 minggu sama dengan dua kali lipatnya.', 'Berapa hari dalam 2 minggu?', '14 hari.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 2, 'Air membeku menjadi es di dalam freezer. Mentega meleleh di atas wajan panas.', 'Apa yang terjadi pada air di dalam freezer?', 'Membeku menjadi es.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 3, 'Andi lebih tinggi dari Bima. Ciko lebih pendek dari Bima. Dedi lebih tinggi dari Andi.', 'Siapa yang paling pendek di antara mereka?', 'Ciko.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 3, 'Semua ikan hidup di air. Paus hidup di air, tetapi paus adalah mamalia, bukan ikan.', 'Apakah paus termasuk ikan?', 'Bukan, paus adalah mamalia.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 3, 'Tiga gelas berisi air: gelas merah paling penuh, gelas biru setengah penuh, gelas hijau hampir kosong.', 'Gelas mana yang airnya paling sedikit?', 'Gelas hijau.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 3, 'Budi punya lebih banyak stiker dari Ani. Ani punya lebih banyak stiker dari Caca.', 'Siapa yang stikernya paling banyak?', 'Budi.'],
  ['Logika & Perbandingan', 'Logika: Perbandingan', 3, 'Jika lampu padam, ruangan menjadi gelap. Agar terang kembali, kita menyalakan senter atau lilin.', 'Kenapa kita menyalakan senter saat lampu padam?', 'Agar ruangan terang kembali.'],
];

export const LISTENING_FLASHCARDS: ListeningCard[] = RAW_CARDS.map(
  ([category, topicLabel, level, statement, question, answer], idx) => ({
    id: `lf-${idx + 1}`,
    code: `LF${String(idx + 1).padStart(2, '0')}`,
    level,
    category,
    topicLabel,
    statement,
    question,
    answer,
  })
);
