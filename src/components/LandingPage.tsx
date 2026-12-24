import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Sparkles,
  BookOpen,
  Award,
  Layers,
  Users,
  FileText,
  Flame,
  ChevronDown,
  LogIn,
  GraduationCap,
} from 'lucide-react';
import { ISLAND_MODULES, RESEARCH_CITATIONS, getFactKey } from '../data/curriculum';
import { createEmptyGrid, type MasteryGrid } from '../lib/storage';
import { getMayarCheckoutUrl } from '../lib/supabase';
import { MultiplicationGrid } from './MultiplicationGrid';
import { InteractiveDemo } from './InteractiveDemo';

interface LandingPageProps {
  isLoggedIn?: boolean;
  onOpenLogin: () => void;
  onOpenFullApp: (grade?: number, demoGrid?: MasteryGrid) => void;
}

function buildIllustrationGrids() {
  const day0 = createEmptyGrid();
  const day30 = createEmptyGrid();

  for (let r = 1; r <= 10; r++) {
    for (let c = 1; c <= 10; c++) {
      const key = getFactKey(r, c);
      // Day 30: all mastered green
      day30[key] = { status: 'lancar', attempts: 5, bestMs: 1600, lancarDays: ['1', '2', '3'] };

      // Day 0: realistic SD student pattern (easy x1, x2, x5, x10 green; mid amber; 6/7/8 red/untested)
      if (r === 1 || c === 1 || r === 10 || c === 10 || r === 2 || c === 2) {
        day0[key] = { status: 'lancar', attempts: 1, bestMs: 2100, lancarDays: ['1'] };
      } else if (r === 5 || c === 5) {
        day0[key] = { status: 'lambat', attempts: 1, bestMs: 3900, lancarDays: [] };
      } else if ((r >= 6 && r <= 8 && c >= 6 && c <= 8) || (r === 4 && c === 7) || (r === 7 && c === 4)) {
        day0[key] = { status: 'salah', attempts: 1, lancarDays: [] };
      }
    }
  }
  return { day0, day30 };
}

const FAQS = [
  {
    q: 'Apakah anak kelas 1 atau 2 SD bisa langsung ikut?',
    a: 'Belum disarankan. Anak kelas 1–2 sebaiknya menguatkan penjumlahan dan pengurangan dulu agar tidak bingung konsep. Program KidStack Perkalian dirancang optimal untuk kelas 3–5 SD dan penguatan kelas 6 SD.',
  },
  {
    q: 'Kenapa hanya 10 menit sehari? Apakah cukup?',
    a: 'Cukup dan justru lebih efektif. Berdasarkan riset spaced repetition, latihan singkat tapi konsisten setiap hari membentuk memori jangka panjang jauh lebih kuat dibanding menghafal 1–2 jam sekaligus.',
  },
  {
    q: 'Apakah ada iklan, gacha, atau elemen yang bikin anak kecanduan layar?',
    a: 'Tidak ada sama sekali. 0 iklan, 0 gacha, 0 loot box. Setelah sesi 10 menit selesai, anak tahu waktunya berhenti—atau bisa memilih 1 Ronde Bonus Harian jika sedang bersemangat.',
  },
  {
    q: 'Apakah bisa dipakai lebih dari satu anak di rumah?',
    a: 'Bisa! Satu akses KidStack mendukung hingga 3 profil anak sekaligus, masing-masing dengan Peta 10×10, jadwal hari, dan rapor progres yang terpisah.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  isLoggedIn = false,
  onOpenLogin,
  onOpenFullApp,
}) => {
  const { day0, day30 } = useMemo(() => buildIllustrationGrids(), []);
  const [heroView, setHeroView] = useState<'day0' | 'day30'>('day0');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const mayarCheckoutUrl = getMayarCheckoutUrl();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-math font-extrabold text-sm flex items-center justify-center shadow-xs">
              KS
            </div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 tracking-tight text-lg">KidStack</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                by FlowStack
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#demo" className="hover:text-blue-600 transition-colors">
              Demo 1 Menit
            </a>
            <a href="#rencana" className="hover:text-blue-600 transition-colors">
              Rencana 30 Hari
            </a>
            <a href="#riset" className="hover:text-blue-600 transition-colors">
              Riset
            </a>
            <a href="#harga" className="hover:text-blue-600 transition-colors">
              Paket & Bonus
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenLogin}
              className="tactile-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              {isLoggedIn ? 'Dashboard' : 'Masuk'}
            </button>
            {mayarCheckoutUrl ? (
              <a
                href={mayarCheckoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex tactile-btn px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold items-center gap-1.5 shadow-xs"
              >
                Ambil Akses
              </a>
            ) : (
              <a
                href="#harga"
                className="hidden sm:inline-flex tactile-btn px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold items-center gap-1.5 shadow-xs"
              >
                Ambil Akses
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Asymmetrical Hero */}
      <section className="pt-12 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              Untuk Anak SD Kelas 3–6 · 0 Iklan · Tanpa Gacha
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
              Hafal Perkalian 1–10 dalam 30 Hari.{' '}
              <span className="text-blue-600">Cukup 10 Menit Sehari.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Bukan hafalan buta 100 soal yang bikin anak stres. KidStack meringkas 100 tabel perkalian menjadi{' '}
              <strong className="text-slate-900">15 fakta inti</strong> dengan jurus mental, latihan aktif ketik jawaban, dan Peta 10×10 yang terukur.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#demo"
                className="tactile-btn px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/20 inline-flex items-center gap-2"
              >
                Coba Demo 1 Menit <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenLogin}
                className="tactile-btn px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-blue-600" />
                {isLoggedIn ? 'Masuk Dashboard' : 'Masuk'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 max-w-md">
              <div>
                <div className="font-math text-2xl font-extrabold text-slate-900">100 → 15</div>
                <div className="text-xs text-slate-500">Fakta inti saja</div>
              </div>
              <div>
                <div className="font-math text-2xl font-extrabold text-slate-900">≤ 3 detik</div>
                <div className="text-xs text-slate-500">Standar lancar</div>
              </div>
              <div>
                <div className="font-math text-2xl font-extrabold text-slate-900">3 Anak</div>
                <div className="text-xs text-slate-500">Dalam 1 akses</div>
              </div>
            </div>
          </div>

          {/* Right Interactive Visual: Day 0 vs Day 30 Map */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Peta Kemajuan 10×10
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {heroView === 'day0'
                      ? 'Hari ke-0: Terlihat jelas kotak yang masih tersendat'
                      : 'Hari ke-30: Seluruh 100 fakta lancar ≤ 3 detik'}
                  </div>
                </div>
                <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setHeroView('day0')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      heroView === 'day0'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Hari ke-0
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroView('day30')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      heroView === 'day30'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Hari ke-30
                  </button>
                </div>
              </div>

              <MultiplicationGrid
                mode="mastery"
                grid={heroView === 'day0' ? day0 : day30}
                compact
              />

              <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Lancar
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Lambat
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Salah
                  </span>
                </div>
                <span className="font-semibold text-slate-700">
                  Klik tombol Hari ke-0 / ke-30 di atas
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid: Why Fluency Matters for Grades 3-6 */}
      <section className="py-16 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Kenapa Kelancaran Perkalian Krusial?
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Bukan sekadar bisa hitung pakai jari — tapi otomatis di bawah 3 detik
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 p-6 rounded-3xl bg-slate-900 text-white flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold mb-4">
                  <Clock className="w-3.5 h-3.5" /> Definisi Hafal KidStack
                </span>
                <h3 className="text-2xl font-extrabold tracking-tight mb-2">
                  Benar ≤ 3 detik, di 3 hari yang berbeda.
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Jika anak hanya hafal hari ini lalu lupa besok, itu belum otomatis. Sistem KidStack baru menandai kotak hijau permanen setelah teruji cepat di 3 hari berbeda.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400">
                Mencegah sistem kebut semalam & membangun memori otomatis jangka panjang.
              </div>
            </div>

            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  grade: 'Kelas 3 SD',
                  title: 'Fondasi Perkalian 1–10',
                  desc: 'Waktu emas membangun otomatisasi sebelum materi menumpuk di kelas atas.',
                },
                {
                  grade: 'Kelas 4 SD',
                  title: 'Pembagian & Perkalian Bersusun',
                  desc: 'Tanpa perkalian otomatis, soal pembagian porogapit dan faktor terasa sangat berat.',
                },
                {
                  grade: 'Kelas 5 SD',
                  title: 'Kunci Pecahan, KPK & FPB',
                  desc: 'Menyederhanakan pecahan dan menyamakan penyebut 100% bergantung pada kelancaran perkalian.',
                },
                {
                  grade: 'Kelas 6 SD',
                  title: 'Kecepatan & Ketenangan TKA',
                  desc: 'Menghemat waktu hitung dasar sehingga energi otak fokus ke pemahaman soal cerita ujian.',
                },
              ].map((card) => (
                <div
                  key={card.grade}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 mb-1.5">
                      <GraduationCap className="w-3.5 h-3.5" /> {card.grade}
                    </span>
                    <h4 className="font-extrabold text-slate-900 mb-1">{card.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EMBEDDED 1-MINUTE INTERACTIVE DEMO (#demo) */}
      <section id="demo" className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Coba Langsung Sekarang
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Lihat bagaimana anak Anda belajar di Hari ke-1
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Ikuti simulasi interaktif 1 menit di bawah ini — mulai dari pemangkasan 100 → 15 fakta, tes kilat 15 detik, sampai menjinakkan Makhluk Bandel <span className="font-math font-bold text-slate-900">7 × 8</span>.
            </p>
          </div>

          <InteractiveDemo onOpenFullApp={onOpenFullApp} />
        </div>
      </section>

      {/* 30-DAY PLAN & 2-3-5 MINUTE SESSION (#rencana) */}
      <section id="rencana" className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-y border-slate-200/70 scroll-mt-16">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
                Struktur Sesi Harian 10 Menit
              </p>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Pola 2 + 3 + 5 Menit yang Dirancang Sesuai Daya Fokus Anak SD
              </h2>
            </div>
            <div className="lg:col-span-5 text-sm text-slate-600">
              Terstruktur otomatis setiap hari. Orang tua tidak perlu bingung menentukan soal apa yang harus dilatihkan hari ini.
            </div>
          </div>

          {/* 2-3-5 Minute Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                min: '2 Menit',
                title: 'Pemanasan (Spaced Repetition)',
                desc: 'Mengulang singkat fakta yang sudah dipelajari kemarin tepat sebelum otak mulai melupakannya.',
                color: 'bg-blue-50 border-blue-200 text-blue-700',
              },
              {
                min: '3 Menit',
                title: 'Jurus Baru (Strategi Mental)',
                desc: 'Visualisasi trik cepat (×2, ×5, ×9, 5-6-7-8, ganda dua kali) sehingga anak paham polanya sebelum dilatih cepat.',
                color: 'bg-amber-50 border-amber-200 text-amber-800',
              },
              {
                min: '5 Menit',
                title: 'Latihan Inti + Makhluk Bandel',
                desc: 'Menyelipkan 2–4 fakta baru di antara fakta lancar, lalu ditutup duel 3 nyawa melawan bos fakta tersulit.',
                color: 'bg-rose-50 border-rose-200 text-rose-700',
              },
            ].map((phase) => (
              <div key={phase.title} className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mb-3 ${phase.color}`}>
                  {phase.min}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1.5">{phase.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{phase.desc}</p>
              </div>
            ))}
          </div>

          {/* 30-Day 6-Island Roadmap */}
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mb-5">
              Peta Perjalanan 30 Hari (6 Pulau)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ISLAND_MODULES.map((mod) => (
                <div
                  key={mod.id}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-card flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: mod.accentColor }}
                      >
                        {mod.daysLabel}
                      </span>
                      <span className="font-math text-xs font-bold text-slate-500">
                        {mod.progressLabel}
                      </span>
                    </div>
                    <h4 className="text-base font-extrabold text-slate-900 mb-1">{mod.name}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed mb-3">{mod.subtitle}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {mod.tricks.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* RESEARCH SECTION (#riset) */}
      <section id="riset" className="py-16 sm:py-20 px-4 sm:px-6 scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Berbasis Riset Pendidikan
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Setiap mekanik di KidStack punya alasan ilmiah
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {RESEARCH_CITATIONS.map((r) => (
              <div key={r.title} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-card">
                <div className="text-xs font-bold text-blue-600 mb-1">{r.citation}</div>
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">{r.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{r.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING & 6 BONUSES (#harga) */}
      <section id="harga" className="py-16 sm:py-24 px-4 sm:px-6 bg-slate-900 text-white scroll-mt-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: 6 Bonuses */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Paket Lengkap Produk Digital
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Satu kali bayar, semua fitur & 6 bonus langsung aktif di dalam aplikasi
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                {
                  icon: Award,
                  title: 'Bonus 1: Rapor Progres untuk Guru',
                  desc: 'Peta Hari ke-0 vs Hari ke-30 + Sertifikat kelulusan siap cetak.',
                },
                {
                  icon: BookOpen,
                  title: 'Bonus 2: Panduan Ortu Tanpa Marah',
                  desc: 'Skrip menghadapi jawaban salah & trik menghubungkan ke PR sekolah.',
                },
                {
                  icon: Layers,
                  title: 'Bonus 3: 12 Kartu Jurus Siap Cetak',
                  desc: 'Flashcard visual A4 siap tempel di meja belajar atau kulkas.',
                },
                {
                  icon: FileText,
                  title: 'Bonus 4: Bank Soal Cerita Perkalian',
                  desc: 'Soal konteks ujian kelas 3–6 lengkap dengan pembahasan jurusnya.',
                },
                {
                  icon: Flame,
                  title: 'Bonus 5: Ronde Bonus Harian',
                  desc: 'Latihan ekstra opsional bagi anak yang bersemangat tanpa mengganggu jadwal.',
                },
                {
                  icon: Users,
                  title: 'Bonus 6: 1 Akses untuk 3 Anak',
                  desc: 'Hingga 3 profil kakak-adik dengan Peta 10×10 independen.',
                },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5"
                  >
                    <Icon className="w-5 h-5 text-blue-400" />
                    <h3 className="font-bold text-sm text-white">{b.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Offer Card */}
          <div className="lg:col-span-5">
            <div className="p-7 sm:p-8 rounded-3xl bg-white text-slate-900 shadow-2xl space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    KidStack by FlowStack
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                    Akses Seumur Hidup
                  </span>
                </div>
                <div className="flex items-baseline gap-2.5 mt-3">
                  <span className="font-math text-4xl font-extrabold text-slate-900">Rp97.500</span>
                  <span className="font-math text-sm text-slate-400 line-through">Rp463.000</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Sekali bayar · Tanpa biaya langganan bulanan · Bisa dipakai 3 anak
                </p>
              </div>

              <ul className="space-y-2.5 text-sm text-slate-700">
                {[
                  'Program 30 Hari Otomatisasi Perkalian 1–10',
                  'Peta Diagnostik 10×10 otomatis setiap sesi',
                  'Semua 6 Bonus (Rapor, Panduan, 12 Kartu, Soal Cerita, Ronde Bonus, 3 Anak)',
                  '100% bebas iklan, bebas gacha, aman untuk anak SD',
                  'Bisa dipakai di HP, tablet, maupun laptop',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {mayarCheckoutUrl ? (
                <a
                  href={mayarCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tactile-btn w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2"
                >
                  Ambil Akses Sekarang · Rp97.500 <ArrowRight className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenFullApp()}
                  className="tactile-btn w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  Akses Aplikasi Penuh Sekarang <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-center mb-8">
            Pertanyaan yang Sering Ditanyakan
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-900 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 sm:px-6 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 text-sm">KidStack</span>
            <span>· Produk Edukasi Digital dari</span>
            <span className="font-bold text-blue-600">FlowStack</span>
          </div>
          <div>© {new Date().getFullYear()} FlowStack. Semua hak dilindungi.</div>
        </div>
      </footer>
    </div>
  );
};
