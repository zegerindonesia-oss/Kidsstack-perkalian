import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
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
  ChevronDown,
  LogIn,
  GraduationCap,
  AlertCircle,
  Brain,
  Zap,
  Rocket,
  Heart,
  Headphones,
  MessageCircle,
} from 'lucide-react';
import { ISLAND_MODULES, RESEARCH_CITATIONS, getFactKey } from '../data/curriculum';
import { createEmptyGrid, type MasteryGrid } from '../lib/storage';
import { getMayarCheckoutUrl } from '../lib/supabase';
import { MultiplicationGrid } from './MultiplicationGrid';
import { InteractiveDemo } from './InteractiveDemo';
import { ListeningFlashcardDemo } from './ListeningFlashcardDemo';
import { trackLandingViewContent } from '../lib/metaPixel';
import { InteractivePlacementDemo } from '../cambridge/components/InteractivePlacementDemo';
import { ColumnMathLab } from '../studio/components/ColumnMathLab';

interface LandingPageProps {
  isLoggedIn?: boolean;
  onOpenLogin: () => void;
  onOpenCheckout: () => void;
  onOpenFullApp: (grade?: number, demoGrid?: MasteryGrid) => void;
}

function buildIllustrationGrids() {
  const day0 = createEmptyGrid();
  const day30 = createEmptyGrid();

  for (let r = 1; r <= 10; r++) {
    for (let c = 1; c <= 10; c++) {
      const key = getFactKey(r, c);
      day30[key] = { status: 'lancar', attempts: 5, bestMs: 1600, lancarDays: ['1', '2', '3'] };

      if (r === 1 || c === 1 || r === 10 || c === 10 || r === 2 || c === 2) {
        day0[key] = { status: 'lancar', attempts: 1, bestMs: 2100, lancarDays: ['1'] };
      } else if (r === 5 || c === 5) {
        day0[key] = { status: 'lambat', attempts: 1, bestMs: 3900, lancarDays: [] };
      } else if (
        (r >= 6 && r <= 8 && c >= 6 && c <= 8) ||
        (r === 4 && c === 7) ||
        (r === 7 && c === 4)
      ) {
        day0[key] = { status: 'salah', attempts: 1, lancarDays: [] };
      }
    }
  }
  return { day0, day30 };
}

const PAIN_POINTS = [
  {
    title: 'Masih hitung jari di kelas 4–5 SD',
    desc: 'Bertemu 7 × 8 atau 6 × 7 langsung diam lama, menghitung di balik meja, atau menebak asal.',
  },
  {
    title: 'Hafal hari ini, besok lupa lagi',
    desc: 'Sudah disuruh menghafal tabel 1–10 semalaman, tapi saat ulangan atau PR minggu depan hilang lagi.',
  },
  {
    title: 'Macet di porogapit, pecahan & TKA',
    desc: 'Bukan tidak paham konsep pembagian atau pecahan, tapi energi otak habis duluan untuk perkalian dasar.',
  },
  {
    title: 'Drama malam hari & takut iklan HP',
    desc: 'Menemani PR sering bikin orang tua terpancing emosi, sementara game belajar biasa penuh iklan mengganggu.',
  },
];

const VALUE_STACK_ITEMS = [
  {
    icon: Rocket,
    title: 'Modul 1: Challenge Perkalian 30 Hari (6 Zona Misi + Peta 10×10 Cloud)',
    desc: 'Akses penuh di HP, tablet, atau komputer. Sistem otomatis memetakan kecepatan ≤ 3 detik & meringkas 100 tabel jadi 15 Fakta Inti.',
    value: 'Rp350.000',
  },
  {
    icon: GraduationCap,
    title: 'Modul 2: Kurikulum Lengkap Cambridge Primary Math (Early Years – Stage 6)',
    desc: '80+ modul standar internasional (Number, Geometry, Statistics), 6 Game Arena, Worksheet A4 & Ebook Panduan Ortu.',
    value: 'Rp1.250.000',
  },
  {
    icon: Zap,
    title: 'Modul 3: Kurikulum Merdeka (24 Topik), Lab Hitung Bersusun, 8 Game & English Kids',
    desc: 'Duel Berdua Ibu vs Anak, Hujan Angka, 6 game hitung lainnya, Lab Hitung Bersusun kotak simpanan, 24 topik Fase A–C & 12 tema English Kids.',
    value: 'Rp750.000',
  },
  {
    icon: Headphones,
    title: 'Modul 4: 1.000 Kartu Listening Flashcard Fokus Anak (Suara Bunda Natural)',
    desc: '1.000 kartu tanya-jawab lisan (5 kategori fokus & memori kerja, Level 1–3) dengan suara natural & siap cetak A4.',
    value: 'Rp450.000',
  },
  {
    icon: Award,
    title: 'Bonus 1: Rapor Progres Guru & Sertifikat Resmi Siap Cetak',
    desc: 'Perbandingan Peta Hari ke-0 vs Hari ke-30 + Sertifikat kelulusan bernomor seri unik untuk setiap anak.',
    value: 'Rp150.000',
  },
  {
    icon: BookOpen,
    title: 'Bonus 2: Panduan Orang Tua "Dampingi 10 Menit Tanpa Marah"',
    desc: 'Skrip kalimat pengganti saat anak salah menjawab & trik menyambungkan ke PR sekolah.',
    value: 'Rp125.000',
  },
  {
    icon: Layers,
    title: 'Bonus 3: 12 Kartu Trik Cepat A4 + Bank Soal Cerita Kelas 3–6 SD',
    desc: 'Kartu visual strategi mental siap cetak + soal konteks ujian sekolah & TKA lengkap pembahasannya.',
    value: 'Rp175.000',
  },
  {
    icon: Users,
    title: 'Bonus 4: 1 Akses Seumur Hidup untuk Maksimal 3 Anak + Update Gratis',
    desc: 'Hingga 3 profil kakak-adik dengan Peta 10×10, Rapor, dan Sertifikat terpisah tanpa biaya bulanan.',
    value: 'Rp200.000',
  },
];

const FAQS = [
  {
    q: 'Cocok untuk anak kelas berapa?',
    a: 'Sekarang KidStack sudah 2-in-1 untuk TK hingga Kelas 6 SD: Modul Kurikulum Cambridge mencakup Early Years (TK) sampai Stage 6 (Kelas 6 SD), Program Perkalian 30 Hari utama untuk kelas 3–6 SD (kelas 2 bisa dengan pendampingan), plus 1.000 Listening Flashcard untuk melatih fokus sejak dini.',
  },
  {
    q: 'Kenapa hanya 10 menit sehari? Apakah benar cukup?',
    a: 'Justru jauh lebih efektif. Berdasarkan riset spaced repetition, latihan singkat tapi konsisten setiap hari membentuk memori otomatis jauh lebih kuat dibanding maraton 1–2 jam yang bikin anak bosan.',
  },
  {
    q: 'Bisa dibuka di HP saja atau harus tablet/komputer?',
    a: 'Bisa dibuka di HP, tablet, maupun komputer/laptop — dan semua kartu trik, 1.000 Listening Flashcard, rapor, serta sertifikatnya bisa langsung dicetak (A4). 0 iklan dan sekali bayar untuk selamanya.',
  },
  {
    q: 'Bagaimana cara login setelah pembayaran?',
    a: 'Sangat simpel. Anda cukup buka kembali website KidStack ini, klik tombol Masuk, lalu login 1 klik pakai akun Google atau Email yang sama dengan saat membayar. Akses lifetime langsung terbuka!',
  },
  {
    q: 'Apakah bisa dipakai untuk kakak dan adik sekaligus?',
    a: 'Bisa! Satu akses KidStack berlaku untuk hingga 3 profil anak sekaligus, masing-masing dengan Peta 10×10, jadwal hari, rapor, dan sertifikat terpisah.',
  },
  {
    q: 'Bagaimana kalau saya kesulitan membuka akses setelah bayar?',
    a: 'Tim KidStack siap mendampingi via WhatsApp sampai aplikasi berjalan lancar di HP, tablet, atau komputer, dan Bunda paham pola latihan 10 menitnya.',
  },
];

/*
 * Testimoni orang tua — isi hanya dengan cerita asli (format Sebelum / Yang Dilakukan / Hasilnya).
 * Jangan menampilkan kartu contoh atau nama fiktif.
 *
 * const TESTIMONIALS = [
 *   {
 *     name: 'Bunda …, orang tua kelas … SD',
 *     before: '…',
 *     action: '…',
 *     result: '…',
 *   },
 * ];
 */

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

export const LandingPage: React.FC<LandingPageProps> = ({
  isLoggedIn = false,
  onOpenLogin,
  onOpenCheckout,
  onOpenFullApp,
}) => {
  const { day0, day30 } = useMemo(() => buildIllustrationGrids(), []);
  const [heroView, setHeroView] = useState<'day0' | 'day30'>('day0');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const mayarCheckoutUrl = getMayarCheckoutUrl();
  const hargaRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const maybeTrack = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const scrolled = scrollable > 0 ? window.scrollY / scrollable : 1;
      if (scrolled >= 0.5) {
        trackLandingViewContent();
      }
    };

    maybeTrack();
    window.addEventListener('scroll', maybeTrack, { passive: true });

    const hargaEl = hargaRef.current ?? document.getElementById('harga');
    const observer =
      hargaEl &&
      new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            trackLandingViewContent();
          }
        },
        { threshold: 0.2 }
      );
    if (hargaEl && observer) observer.observe(hargaEl);

    return () => {
      window.removeEventListener('scroll', maybeTrack);
      observer?.disconnect();
    };
  }, []);

  const CheckoutCTA: React.FC<{ className?: string; children: React.ReactNode }> = ({
    className,
    children,
  }) =>
    mayarCheckoutUrl ? (
      <button type="button" onClick={onOpenCheckout} className={`${className ?? ''} cursor-pointer`}>
        {children}
      </button>
    ) : (
      <a href="#harga" className={className}>
        {children}
      </a>
    );

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-slate-900 overflow-x-hidden">
      {/* Smooth Top Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-1 bg-blue-600 origin-left z-50"
      />

      {/* Sticky Glass Navbar — NO price at top, clean "Ambil Akses" scrolling to #harga */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="KidStack Logo" className="w-9 h-9 rounded-xl shadow-xs shrink-0" />
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 tracking-tight text-lg">KidStack</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                by FlowStack
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a href="#masalah" className="hover:text-blue-600 transition-colors">
              Masalah
            </a>
            <a href="#demo" className="hover:text-blue-600 transition-colors">
              Demo Gratis
            </a>
            <a href="#rencana" className="hover:text-blue-600 transition-colors">
              Program 30 Hari
            </a>
            <a href="#harga" className="hover:text-blue-600 transition-colors">
              Bonus &amp; Promo
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenLogin}
              className="tactile-btn px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-blue-600" />
              {isLoggedIn ? 'Dashboard' : 'Masuk'}
            </button>
            <a
              href="#harga"
              className="hidden sm:inline-flex tactile-btn px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold items-center gap-1.5 shadow-sm shadow-blue-600/20"
            >
              Ambil Akses
            </a>
          </div>
        </div>
      </header>

      {/* SECTION 1: EDITORIAL SPLIT HERO */}
      <section className="relative pt-10 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 bg-gradient-to-b from-white via-[#F8FAFC] to-[#FAFAF9]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              3-in-1 All-in-One: Perkalian + Cambridge + Hitung Bersusun &amp; English · 0 Iklan
            </div>

            <h1 className="text-4xl sm:text-[48px] font-extrabold text-slate-900 tracking-tight leading-[1.08]">
              1 Aplikasi Lengkap untuk Mengajar Anak di Rumah —{' '}
              <span className="text-blue-600">Tanpa Les Mahal &amp; Tanpa Drama PR.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Cocok untuk mengisi <strong className="text-slate-900">liburan sekolah</strong> maupun rutinitas belajar <strong className="text-slate-900">10–15 menit sehari</strong>. Dalam 1 akun (untuk 3 anak TK–Kelas 6 SD), Anda langsung mendapat{' '}
              <strong className="text-slate-900">Perkalian 30 Hari</strong>,{' '}
              <strong className="text-red-700">Kurikulum Cambridge (80+ Modul)</strong>,{' '}
              <strong className="text-indigo-700">Hitung Bersusun, Kurikulum Merdeka &amp; English Kids</strong>, plus{' '}
              <strong className="text-slate-900">1.000 Listening Flashcard Suara Bunda</strong>!
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#demo"
                className="tactile-btn px-6 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 inline-flex items-center gap-2"
              >
                Coba Demo 1 Menit Gratis <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenLogin}
                className="tactile-btn px-6 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm inline-flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-blue-600" />
                {isLoggedIn ? 'Masuk Dashboard' : 'Masuk'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-slate-200/80">
              <div>
                <div className="font-math text-xl sm:text-2xl font-extrabold text-slate-900">110+</div>
                <div className="text-[11px] text-slate-500 font-semibold">Modul &amp; Topik</div>
              </div>
              <div>
                <div className="font-math text-xl sm:text-2xl font-extrabold text-blue-600">∞ Soal</div>
                <div className="text-[11px] text-slate-500 font-semibold">Acak &amp; Worksheet A4</div>
              </div>
              <div>
                <div className="font-math text-xl sm:text-2xl font-extrabold text-red-700">10+ Game</div>
                <div className="text-[11px] text-slate-500 font-semibold">Math &amp; English</div>
              </div>
              <div>
                <div className="font-math text-xl sm:text-2xl font-extrabold text-emerald-600">1.000+</div>
                <div className="text-[11px] text-slate-500 font-semibold">Flashcard Fokus</div>
              </div>
            </div>
          </motion.div>

          {/* Right Editorial Photography + Floating Animated Proof Badges */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-[28px] overflow-hidden border border-slate-200/90 shadow-elevated bg-slate-100 aspect-[4/3]">
              <img
                src="/images/hero-mom-child.jpg"
                alt="Ibu dan anak belajar perkalian bersama dengan tenang menggunakan KidStack"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent" />
            </div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-3 absolute -top-4 -left-4 bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-elevated rounded-2xl px-4 py-3"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <div>
                <div className="font-math text-sm font-extrabold text-slate-900">7 × 8 = 56</div>
                <div className="text-[11px] font-semibold text-emerald-600">Lancar · 1,4 detik ✓</div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="flex items-center gap-3 absolute -bottom-4 right-3 sm:-right-3 bg-slate-900/95 backdrop-blur-md text-white border border-white/10 shadow-elevated rounded-2xl px-4 py-3"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <Heart className="w-4 h-4 fill-current" />
              </div>
              <div>
                <div className="text-xs font-extrabold">10 Menit Sehari · Tanpa Marah</div>
                <div className="text-[11px] text-slate-300">Program 30 hari · 10 menit/hari</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: PAIN POINTS & AGITATION (#masalah) */}
      <section id="masalah" className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-y border-slate-200/70 scroll-mt-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="lg:col-span-5 relative"
          >
            <div className="rounded-[28px] overflow-hidden border border-slate-200 shadow-elevated bg-slate-100 aspect-[4/4.2]">
              <img
                src="/images/pain-homework.jpg"
                alt="Anak SD sedang bingung menghitung jari saat mengerjakan PR perkalian di malam hari"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3.5 shadow-card flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="text-xs leading-snug">
                <span className="font-extrabold text-slate-900 block">
                  "7 × 8 berapa ya… kemarin kan baru dihafal?"
                </span>
                <span className="text-slate-500">
                  Situasi yang dialami ribuan orang tua anak SD kelas 3–6 setiap malam.
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="lg:col-span-7 space-y-6"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-2">
                Akar Masalah yang Sering Terlewat
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Pernahkah malam-malam menemani PR Matematika, ujung-ujungnya Ayah/Bunda ikut emosi?
              </h2>
            </div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              {PAIN_POINTS.map((p, i) => (
                <motion.div
                  key={p.title}
                  variants={fadeUp}
                  whileHover={{ y: -3 }}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-rose-200 transition-colors"
                >
                  <span className="font-math text-xs font-extrabold text-rose-500">
                    0{i + 1}
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-sm mt-1 mb-1">{p.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
                </motion.div>
              ))}
            </motion.div>

            <div className="p-5 rounded-2xl bg-slate-900 text-white flex items-start gap-3.5">
              <Brain className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed text-slate-200">
                <strong className="text-white block mb-0.5">
                  Masalahnya BUKAN karena anak Anda kurang pintar.
                </strong>
                Anak disuruh menghafal <span className="font-math font-bold text-white">100</span> angka sekaligus tanpa pola. KidStack meringkas 100 tabel menjadi{' '}
                <span className="font-math font-bold text-emerald-400">15 fakta inti</span> dan melatihnya 10 menit sehari dalam program 30 hari.
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2.5: 3-IN-1 ALL-IN-ONE SUPER-APP BREAKDOWN (LIBURAN & TANPA LES MAHAL) */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-extrabold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> 3 Produk Digital Jadi 1 · Hemat Biaya Les Jutaan Rupiah
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Bukan Sekadar Aplikasi Perkalian — Ini{' '}
              <span className="text-amber-300">Super-App Belajar All-in-One</span> untuk Liburan &amp; Sekolah!
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
              Daripada anak menghabiskan liburan dengan scroll HP tanpa arah atau orang tua habis jutaan rupiah untuk les tambahan, cukup <strong className="text-white">1 akun KidStack</strong> (untuk hingga 3 anak TK–Kelas 6 SD) — Ayah &amp; Bunda bisa mendampingi anak belajar mandiri dengan terarah setiap hari.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-extrabold">
                MODUL 1 · PERKALIAN &amp; FOKUS
              </div>
              <h3 className="text-xl font-extrabold text-white">
                KidStack Perkalian 30 Hari + 1.000 Listening Flashcard
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                <li>✓ 6 Zona Misi + Peta 10×10 Otomatis (≤ 3 detik)</li>
                <li>✓ 100 tabel diringkas jadi 15 Fakta Inti + 12 Kartu Trik A4</li>
                <li>✓ 1.000 Kartu Listening Flashcard dengan Suara Bunda</li>
                <li>✓ Rapor Guru &amp; Sertifikat Resmi Siap Cetak</li>
              </ul>
            </div>

            <div className="p-6 rounded-3xl bg-red-500/10 border border-red-400/30 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/25 text-red-200 text-xs font-extrabold">
                MODUL 2 · KURIKULUM INTERNASIONAL
              </div>
              <h3 className="text-xl font-extrabold text-white">
                Cambridge Primary Math (Early Years – Stage 6)
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                <li>✓ 80+ Modul Terstruktur (Number, Geometry, Statistics)</li>
                <li>✓ 6 Game Arena Interaktif + Sistem Bintang &amp; Streak</li>
                <li>✓ Worksheet A4 per Stage &amp; Ebook Panduan Ortu</li>
                <li>✓ Laporan Progres &amp; Sertifikat Standar Cambridge</li>
              </ul>
            </div>

            <div className="p-6 rounded-3xl bg-indigo-500/10 border border-indigo-400/30 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/25 text-indigo-200 text-xs font-extrabold">
                MODUL 3 · BERSUSUN, MERDEKA &amp; ENGLISH
              </div>
              <h3 className="text-xl font-extrabold text-white">
                Hitung Bersusun + 24 Topik Merdeka + English Kids
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                <li>✓ Lab Hitung Bersusun Interaktif + Kotak Simpanan</li>
                <li>✓ 24 Topik Kurikulum Merdeka (Fase A, B, C · Kelas 1–6)</li>
                <li>✓ 12 Tema Kosakata English (100+ kata) + 8 Pronunciation</li>
                <li>✓ ∞ Soal Acak + Generator Worksheet A4 &amp; Kunci Jawaban</li>
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10 text-center">
            <div className="p-4 rounded-2xl bg-white/5">
              <div className="font-math text-2xl sm:text-3xl font-extrabold text-amber-300">110+</div>
              <div className="text-xs text-slate-300 mt-1">Total Modul &amp; Topik</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5">
              <div className="font-math text-2xl sm:text-3xl font-extrabold text-emerald-400">∞ Soal</div>
              <div className="text-xs text-slate-300 mt-1">Latihan Acak &amp; Cetak A4</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5">
              <div className="font-math text-2xl sm:text-3xl font-extrabold text-sky-400">10+ Game</div>
              <div className="text-xs text-slate-300 mt-1">Math &amp; English Seru</div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5">
              <div className="font-math text-2xl sm:text-3xl font-extrabold text-rose-300">3 Anak</div>
              <div className="text-xs text-slate-300 mt-1">1 Akun · Tanpa Les Mahal</div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: BEFORE VS AFTER TRANSFORMATION + GRADE 3-6 IMPACT */}
      <section className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              className="lg:col-span-5 space-y-5"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Terukur Nyata, Bukan Cuma Perasaan
              </p>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Standar Hafal KidStack: Benar ≤ 3 Detik, di 3 Hari Berbeda.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Ayah/Bunda tidak perlu menebak-nebak perkalian mana yang masih lemah. Setiap sesi otomatis memperbarui <strong>Peta Kemajuan 10×10</strong> secara real-time.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { g: 'Kelas 3 SD', d: 'Fondasi emas sebelum materi menumpuk.' },
                  { g: 'Kelas 4 SD', d: 'Pembagian porogapit & faktor jadi lancar.' },
                  { g: 'Kelas 5 SD', d: 'Kunci cepat pecahan, KPK & FPB.' },
                  { g: 'Kelas 6 SD', d: 'Hemat waktu saat ujian & TKA SD.' },
                ].map((c) => (
                  <motion.div
                    key={c.g}
                    whileHover={{ y: -2 }}
                    className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs"
                  >
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 mb-1">
                      <GraduationCap className="w-3.5 h-3.5" /> {c.g}
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">{c.d}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              className="lg:col-span-7"
            >
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Simulasi Transformasi 30 Hari
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {heroView === 'day0'
                        ? 'Hari ke-0: Terlihat jelas angka mana yang masih tersendat'
                        : 'Hari ke-30: ilustrasi target program, semakin banyak kotak yang lancar'}
                    </div>
                  </div>
                  <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setHeroView('day0')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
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
                      <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Lancar ≤3d
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Lambat &gt;3d
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Perlu Ulang
                    </span>
                  </div>
                  <span className="font-semibold text-blue-600">
                    Klik Hari ke-0 / ke-30 untuk melihat perubahannya
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 4: EMBEDDED 1-MINUTE INTERACTIVE DEMO + LISTENING FLASHCARD DEMO (#demo) */}
      <section id="demo" className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-y border-slate-200/70 scroll-mt-16">
        <div className="max-w-6xl mx-auto space-y-12">
          <div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              className="max-w-2xl mb-8"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
                Buktikan Sendiri Sebelum Membeli
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Coba Demo Interaktif 1 Menit (Gratis)
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                Rasakan langsung cara KidStack memangkas 100 → 15 fakta inti, tes kilat 15 detik, hingga mengalahkan Bos Angka pertama <span className="font-math font-bold text-slate-900">Kapten 56 (7 × 8)</span>.
              </p>
            </motion.div>

            <InteractiveDemo onOpenFullApp={onOpenFullApp} />
          </div>

          {/* Interactive Listening Flashcard Bonus Demo */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={fadeUp}
          >
            <ListeningFlashcardDemo />
          </motion.div>

          {/* Interactive Cambridge Primary Math Placement Demo (Modul 2) */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={fadeUp}
            className="pt-4"
          >
            <div className="max-w-2xl mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-bold mb-2">
                <GraduationCap className="w-3.5 h-3.5" /> Modul 2 Termasuk di Dalam KidStack!
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Coba Tes Level <span className="text-red-700">Kurikulum Cambridge</span> (Early Years – Stage 6)
              </h3>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5">
                Selain Perkalian 30 Hari, dalam 1 akun KidStack anak juga mendapat <strong>80+ Modul Matematika Standar Cambridge</strong>, <strong>6 Game Arena</strong>, dan <strong>Worksheet A4 Siap Cetak</strong>. Coba tes penempatan gratisnya di bawah!
              </p>
            </div>
            <InteractivePlacementDemo
              onOpenFullApp={() => onOpenFullApp()}
              onOpenCheckout={onOpenCheckout}
            />
          </motion.div>

          {/* Interactive Column Arithmetic Demo (Modul 3) */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={fadeUp}
            className="pt-4"
          >
            <ColumnMathLab demoMode />
          </motion.div>
        </div>
      </section>

      {/* SECTION 5: 2+3+5 MINUTE DAILY SESSION & 6 MISSION ZONES (#rencana) */}
      <section id="rencana" className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-16">
        <div className="max-w-6xl mx-auto space-y-12">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
          >
            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
                Struktur Sesi Harian 10 Menit
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Pola 2 + 3 + 5 Menit yang Pas dengan Daya Fokus Anak SD
              </h2>
            </div>
            <div className="lg:col-span-5 text-sm text-slate-600">
              Terstruktur otomatis dari Hari 1 sampai Hari 30. Orang tua tidak perlu pusing menyiapkan soal setiap malam.
            </div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            className="p-2 rounded-2xl bg-white border border-slate-200 shadow-xs flex overflow-hidden gap-1.5 font-bold text-xs text-white"
          >
            <div className="w-[20%] py-2.5 px-3 rounded-xl bg-blue-600 text-center truncate">
              2 mnt Pemanasan
            </div>
            <div className="w-[30%] py-2.5 px-3 rounded-xl bg-amber-500 text-center truncate">
              3 mnt Trik Cepat
            </div>
            <div className="w-[50%] py-2.5 px-3 rounded-xl bg-slate-900 text-center truncate">
              5 mnt Latihan Inti + Bos Angka
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {[
              {
                min: '2 Menit',
                title: 'Pemanasan (Spaced Repetition)',
                desc: 'Mengulang singkat fakta kemarin tepat sebelum otak mulai melupakannya.',
                color: 'bg-blue-50 border-blue-200 text-blue-700',
              },
              {
                min: '3 Menit',
                title: 'Trik Cepat (Strategi Mental)',
                desc: 'Belajar pola visual (×2, ×5, ×9, 5-6-7-8, lipat dua) agar anak paham sebelum latihan cepat.',
                color: 'bg-amber-50 border-amber-200 text-amber-800',
              },
              {
                min: '5 Menit',
                title: 'Latihan Inti + Bos Angka',
                desc: 'Menyelipkan 2–4 fakta baru di antara fakta lancar, lalu duel 3 nyawa melawan Bos Angka.',
                color: 'bg-rose-50 border-rose-200 text-rose-700',
              },
            ].map((phase) => (
              <motion.div
                key={phase.title}
                variants={fadeUp}
                whileHover={{ y: -3 }}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-card"
              >
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mb-3 ${phase.color}`}>
                  {phase.min}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1.5">{phase.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{phase.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          <div>
            <div className="flex items-center gap-2 mb-5">
              <Rocket className="w-5 h-5 text-blue-600" />
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                6 Zona Misi Petualangan (Program 30 Hari)
              </h3>
            </div>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {ISLAND_MODULES.map((mod) => (
                <motion.div
                  key={mod.id}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-card hover:border-blue-300 transition-colors flex flex-col justify-between gap-4"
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
                    <p className="text-xs text-slate-600 leading-relaxed">{mod.subtitle}</p>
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
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 6: SCIENTIFIC RESEARCH (#riset) */}
      <section id="riset" className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-y border-slate-200/70 scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="max-w-2xl mb-10"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Berbasis Riset Pendidikan
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Setiap fitur di KidStack punya dasar ilmiah yang teruji
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {RESEARCH_CITATIONS.map((r) => (
              <motion.div
                key={r.title}
                variants={fadeUp}
                className="p-6 rounded-2xl bg-slate-50/70 border border-slate-200/80"
              >
                <div className="text-xs font-bold text-blue-600 mb-1">{r.citation}</div>
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">{r.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{r.summary}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* SECTION 7: HONEST OFFER + REAL-WORLD PRICE COMPARISON (#harga) */}
      <section
        id="harga"
        ref={hargaRef}
        className="py-16 sm:py-24 px-4 sm:px-6 bg-slate-900 text-white scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Full Value Stack Breakdown */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={fadeUp}
            className="lg:col-span-7 space-y-6"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5" /> 4 Modul Lengkap + 4 Bonus Eksklusif
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Total Nilai Rp3.450.000 — Hari Ini Cukup Rp49.000 Sekali Bayar untuk 3 Anak!
              </h2>
            </div>

            <div className="space-y-3">
              {VALUE_STACK_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-400/40 transition-colors flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white leading-snug">{item.title}</h3>
                        <p className="text-xs text-slate-300 leading-relaxed mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    <span className="font-math text-xs sm:text-sm font-bold text-amber-300 shrink-0 mt-0.5">
                      {item.value}
                    </span>
                  </div>
                );
              })}

              {/* Total Value Summary Bar */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-600/25 to-emerald-500/20 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Total Nilai Seluruh Modul &amp; Bonus
                  </div>
                  <div className="text-xs text-emerald-300 font-semibold mt-0.5">
                    Semua langsung aktif dalam 1 akun · Tanpa biaya bulanan
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-math text-sm text-slate-400 line-through">Rp3.450.000</div>
                  <div className="font-math text-2xl font-extrabold text-emerald-400">
                    Hanya Rp49.000
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Rp49.000 All-in-One Offer Card */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="lg:col-span-5 lg:sticky lg:top-24"
          >
            <div className="p-7 sm:p-8 rounded-3xl bg-white text-slate-900 shadow-2xl space-y-6">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
                <div className="text-xs font-extrabold text-emerald-800 uppercase tracking-wide">
                  Promo All-in-One 4 Modul — Hemat 98%
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Dari total nilai <strong className="text-slate-900">Rp3.450.000</strong> (harga normal Rp99.000), hari ini cukup <strong className="text-emerald-700">Rp49.000 sekali bayar</strong> seumur hidup!
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    KidStack All-in-One
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-extrabold">
                    Sekali Bayar · Lifetime
                  </span>
                </div>
                <div className="flex items-baseline gap-2.5 mt-2">
                  <span className="font-math text-4xl sm:text-5xl font-extrabold text-slate-900">
                    Rp49.000
                  </span>
                  <span className="font-math text-base font-bold text-slate-400 line-through">
                    Rp3.450.000
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1.5">
                  Rp49.000 Sekali Bayar Seumur Hidup, tanpa langganan, maksimal 3 anak
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  Biaya les matematika atau bahasa Inggris umumnya Rp200.000–Rp500.000 per bulan per anak. Dengan KidStack, Bunda cukup bayar sekali <strong>Rp49.000</strong> untuk 4 modul lengkap yang bisa dipakai hingga 3 anak di rumah.
                </p>
              </div>

              <ul className="space-y-2.5 text-sm text-slate-700">
                {[
                  'Modul 1: Challenge Perkalian 30 Hari + Peta 10×10 Otomatis',
                  'Modul 2: Kurikulum Cambridge Primary (EY–Stage 6 · 80+ Modul)',
                  'Modul 3: Merdeka 24 Topik, Hitung Bersusun, 8 Game & English Kids',
                  'Modul 4: 1.000 Kartu Listening Flashcard Suara Bunda + Cetak A4',
                  '0 Iklan · Login 1 klik Google/Email · 1 akun untuk 3 anak',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2.5">
                <CheckoutCTA className="tactile-btn w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2">
                  Ambil Akses Lifetime · Rp49.000 <ArrowRight className="w-4 h-4" />
                </CheckoutCTA>
                <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Pembayaran aman di web ini via QRIS, E-Wallet &amp; VA
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 8: WhatsApp access support guarantee (no cash refund) */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-3xl mx-auto">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200 shadow-xs">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold mb-4">
              <MessageCircle className="w-3.5 h-3.5" />
              Pendampingan Akses via WhatsApp
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
              Garansi Akses Lancar &amp; Bantuan Langsung via WhatsApp
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Bingung cara mulai atau kendala buka di HP/tablet? Tim kami siap bantu sampai aplikasi berjalan lancar dan Bunda paham pola latihan 10 menitnya.
            </p>
          </div>
        </div>
      </section>

      {/*
        Testimoni asli akan ditampilkan di sini setelah 5–10 cerita orang tua terkumpul
        (format Sebelum / Yang Dilakukan / Hasilnya). Sementara itu, bukti produk
        ada di demo interaktif dan Tes 3 Detik — tanpa kartu testimoni karangan.
      */}

      {/* SECTION 9: FAQ */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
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
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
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

      {/* Final Conversion Banner */}
      <section className="px-4 sm:px-6 pb-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="max-w-5xl mx-auto rounded-3xl bg-blue-600 text-white p-8 sm:p-12 text-center shadow-elevated space-y-5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-white text-xs font-bold">
            Total Nilai Rp3.450.000 → Hari Ini Rp49.000 Sekali Bayar · Maksimal 3 Anak
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto">
            Siap dampingi anak belajar 4 modul lengkap tanpa drama &amp; tanpa les mahal?
          </h2>
          <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto">
            Perkalian 30 Hari + Cambridge Primary + Kurikulum Merdeka &amp; English + 1.000 Listening Flashcard. Cukup <strong>Rp49.000 sekali bayar</strong> seumur hidup.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <CheckoutCTA className="tactile-btn px-7 py-4 rounded-2xl bg-white hover:bg-blue-50 text-blue-700 font-extrabold text-sm shadow-md inline-flex items-center gap-2">
              Ambil Akses Lifetime · Rp49.000 <ArrowRight className="w-4 h-4" />
            </CheckoutCTA>
            <a
              href="#demo"
              className="tactile-btn px-6 py-4 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm border border-blue-500"
            >
              Coba Demo Gratis
            </a>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 sm:px-6 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 text-sm">KidStack</span>
            <span>· Produk Edukasi Digital dari</span>
            <span className="font-bold text-blue-600">FlowStack</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenLogin}
              className="font-semibold text-slate-600 hover:text-blue-600 cursor-pointer"
            >
              Masuk Anggota
            </button>
            <span>© {new Date().getFullYear()} FlowStack. Semua hak dilindungi.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
