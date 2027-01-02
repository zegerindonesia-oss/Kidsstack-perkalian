import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Clock,
  ChevronDown,
  LogIn,
  GraduationCap,
  Brain,
  MessageCircle,
  Lock,
} from 'lucide-react';
import { getFactKey } from '../data/curriculum';
import { createEmptyGrid, type MasteryGrid } from '../lib/storage';
import { MultiplicationGrid } from './MultiplicationGrid';
import { trackLandingViewContent } from '../lib/metaPixel';
import {
  FRONT_PRICE,
  LENGKAP_PRICE,
  UPSELL_PRICE,
  formatRupiah,
  getFrontCheckoutUrl,
  getWhatsAppUrl,
  type OfferKey,
} from '../lib/offers';

const InteractiveDemo = lazy(() =>
  import('./InteractiveDemo').then((m) => ({ default: m.InteractiveDemo }))
);
const ListeningFlashcardDemo = lazy(() =>
  import('./ListeningFlashcardDemo').then((m) => ({ default: m.ListeningFlashcardDemo }))
);
const InteractivePlacementDemo = lazy(() =>
  import('../cambridge/components/InteractivePlacementDemo').then((m) => ({
    default: m.InteractivePlacementDemo,
  }))
);
const ColumnMathLab = lazy(() =>
  import('../studio/components/ColumnMathLab').then((m) => ({ default: m.ColumnMathLab }))
);
const ModuleShowcase = lazy(() =>
  import('./ModuleShowcase').then((m) => ({ default: m.ModuleShowcase }))
);

interface LandingPageProps {
  isLoggedIn?: boolean;
  onOpenLogin: () => void;
  onOpenCheckout: (offer?: OfferKey) => void;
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

const GRADE_PAINS = [
  {
    grade: 'Kelas 3–4',
    title: 'Masih ngitung pakai jari',
    desc: 'Ditanya 7 × 8 atau 6 × 7, anak diam dulu. PR jadi lama, dan Bunda ikut tegang.',
  },
  {
    grade: 'Kelas 5',
    title: 'Pecahan, KPK, FPB jadi berat',
    desc: 'Materi baru berdiri di atas perkalian. Kalau fakta dasarnya masih tersendat, anak cepat lelah.',
  },
  {
    grade: 'Kelas 6',
    title: 'Ujian terasa lebih lama',
    desc: 'Soal campuran butuh hitungan yang tidak macet di perkalian dasar. Latihan rutin membantu anak lebih tenang.',
  },
];

const RESEARCH = [
  {
    title: 'Pola dulu, baru latihan cepat',
    citation: 'Woodward (2006), Learning Disability Quarterly, 29(4)',
    href: 'https://journals.sagepub.com/doi/10.2307/30035554',
    summary:
      'Pada 58 siswa kelas 4, kelompok yang diajari strategi perkalian plus latihan berwaktu umumnya lebih baik pada soal lanjutan dibanding kelompok yang hanya di-drill. KidStack memakai urutan yang sama: kenalkan pola, baru latih menjawab.',
  },
  {
    title: 'Sedikit fakta baru, disisipkan pelan-pelan',
    citation: 'Burns, Zaslofsky, Maki & Kwong (2016), Assessment for Effective Intervention, 41(3)',
    href: 'https://journals.sagepub.com/doi/10.1177/1534508415593529',
    summary:
      'Studi pada 55 siswa kelas 3–4 untuk perkalian 6, 7, dan 8 menemukan rata-rata anak menyerap sekitar 4 fakta baru dalam satu sesi. Karena itu sesi KidStack hanya menyelipkan sedikit fakta baru di antara yang sudah dikenali.',
  },
  {
    title: 'Anak menjawab sendiri, bukan cuma melihat',
    citation: 'Zaslofsky, Scholin, Burns & Varma (2016), Journal of School Psychology, 55',
    href: 'https://doi.org/10.1016/j.jsp.2016.01.001',
    summary:
      'Pada 103 siswa kelas 4–5, meminta anak menghasilkan jawaban sendiri memberi efek besar pada daya ingat kombinasi perkalian. Di KidStack, anak mengetik atau memilih jawabannya, bukan hanya membaca tabel.',
  },
  {
    title: 'Kelancaran perkalian terkait pecahan',
    citation: 'Resnick et al. (2016), Developmental Psychology, 52(5)',
    href: 'https://doi.org/10.1037/dev0000102',
    summary:
      'Dalam studi longitudinal kelas 4–6, kelancaran perkalian di awal studi ikut memprediksi perkembangan pemahaman pecahan. Ini alasan perkalian dilatih sebagai fondasi, bukan janji nilai ujian.',
  },
];

const FAQS = [
  {
    q: 'Cocok untuk anak kelas berapa?',
    a: 'Paling pas untuk kelas 3–6 SD. Kelas 2 bisa mencoba dengan pendampingan Bunda. Kelas 1 sebaiknya menguatkan penjumlahan dan pengurangan dulu. Satu akses untuk maksimal 3 anak.',
  },
  {
    q: 'KidStack untuk siapa, dan bukan untuk siapa?',
    a: 'Untuk Bunda yang ingin latihan perkalian 10 menit di rumah, tanpa iklan. Bukan pengganti sekolah atau les, dan bukan untuk yang mencari hasil instan dalam semalam.',
  },
  {
    q: 'Anak saya sudah les, tapi perkaliannya masih belum nempel.',
    a: 'KidStack bisa jadi latihan tambahan di rumah: pola dulu, lalu jawab cepat. Kecepatan tiap anak berbeda.',
  },
  {
    q: 'Kenapa hanya sekitar 10 menit sehari?',
    a: 'Satu sesi berisi pemanasan, jurus, dan latihan inti. Sesi pendek lebih mudah dijalani rutin daripada maraton yang bikin anak bosan.',
  },
  {
    q: 'Aman untuk anak?',
    a: 'Tanpa iklan, tanpa kotak hadiah acak. Nama dan kelas anak dipakai untuk peta progres di akun orang tua. Bunda login sendiri setelah pembayaran.',
  },
  {
    q: 'Bisa dibuka di HP saja?',
    a: 'Bisa di HP, tablet, atau komputer. Tidak perlu install. 0 iklan dan sekali bayar.',
  },
  {
    q: 'Apa bedanya paket Rp49.000 dan paket lengkap Rp69.000?',
    a: 'Rp49.000 membuka 30 Hari Kuasai Perkalian dan Duel Ibu vs Anak. Rp69.000 membuka semua modul. Kalau Bunda sudah membeli paket Rp49.000, modul sisanya bisa dibuka dengan upgrade Rp29.000.',
  },
  {
    q: 'Bagaimana cara login setelah pembayaran?',
    a: 'Buka kembali website KidStack, klik Masuk, lalu login pakai akun Google atau email yang sama dengan saat membayar.',
  },
  {
    q: 'Bagaimana kalau saya kesulitan membuka akses setelah bayar?',
    a: 'Chat WhatsApp KidStack. Tim siap mendampingi sampai aplikasi berjalan di HP Bunda.',
  },
];

function DemoFallback() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
      Menyiapkan demo...
    </div>
  );
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isLoggedIn = false,
  onOpenLogin,
  onOpenCheckout,
  onOpenFullApp,
}) => {
  const { day0, day30 } = useMemo(() => buildIllustrationGrids(), []);
  const [heroView, setHeroView] = useState<'day0' | 'day30'>('day0');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showStickyBuy, setShowStickyBuy] = useState(false);
  const [showExtraDemos, setShowExtraDemos] = useState(false);
  const [showModules, setShowModules] = useState(false);
  const modulAnchorRef = useRef<HTMLDivElement>(null);
  const mayarCheckoutUrl = getFrontCheckoutUrl();
  const hargaRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const priceLabel = formatRupiah(FRONT_PRICE);
  const lengkapLabel = formatRupiah(LENGKAP_PRICE);
  const upgradeLabel = formatRupiah(UPSELL_PRICE);
  const separateTotal = FRONT_PRICE + UPSELL_PRICE;
  const lengkapSaves = separateTotal > LENGKAP_PRICE ? separateTotal - LENGKAP_PRICE : 0;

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

    const heroEl = heroRef.current;
    const stickyObserver =
      heroEl &&
      new IntersectionObserver(
        ([entry]) => {
          setShowStickyBuy(!entry.isIntersecting);
        },
        { threshold: 0.15 }
      );
    if (heroEl && stickyObserver) stickyObserver.observe(heroEl);

    const modulEl = modulAnchorRef.current;
    const modulObserver =
      modulEl &&
      new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) setShowModules(true);
        },
        { rootMargin: '400px' }
      );
    if (modulEl && modulObserver) modulObserver.observe(modulEl);

    return () => {
      modulObserver?.disconnect();
      window.removeEventListener('scroll', maybeTrack);
      observer?.disconnect();
      stickyObserver?.disconnect();
    };
  }, []);

  const CheckoutCTA: React.FC<{
    className?: string;
    offer?: OfferKey;
    children: React.ReactNode;
  }> = ({ className, offer = 'front', children }) =>
    mayarCheckoutUrl ? (
      <button
        type="button"
        onClick={() => onOpenCheckout(offer)}
        className={`${className ?? ''} cursor-pointer`}
      >
        {children}
      </button>
    ) : (
      <a href="#harga" className={className}>
        {children}
      </a>
    );

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-slate-900 overflow-x-hidden pb-24 sm:pb-0">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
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
            <a href="#peta" className="hover:text-blue-600 transition-colors">
              Peta Progres
            </a>
            <a href="#modul" className="hover:text-blue-600 transition-colors">
              Modul lainnya
            </a>
            <a href="#demo" className="hover:text-blue-600 transition-colors">
              Demo
            </a>
            <a href="#harga" className="hover:text-blue-600 transition-colors">
              Harga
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

      <section
        ref={heroRef}
        className="relative pt-10 pb-14 sm:pt-16 sm:pb-20 px-4 sm:px-6 bg-gradient-to-b from-white via-[#F8FAFC] to-[#FAFAF9]"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              Untuk Bunda anak SD · 0 iklan
            </div>

            <h1 className="text-[2rem] sm:text-[42px] font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Bunda tanya 7 × 8, kok anak diam dulu lalu mulai ngitung jari?
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              PR jadi lama. Suasana malam ikut tegang. Pelan-pelan anak bisa merasa, “aku memang
              susah matematika.”
            </p>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <p className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                Anak Bunda bukan tidak mampu. Seringnya dia disuruh menghafal 100 kotak sekaligus.
              </p>
              <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                Yang perlu dikenali dulu jauh lebih sedikit: pola, lalu 15 fakta inti. Program
                intinya <strong>30 Hari Kuasai Perkalian</strong>, sekitar 10 menit sehari.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#demo"
                className="tactile-btn px-6 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 inline-flex items-center gap-2"
              >
                Coba Demo 1 Menit Gratis <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#harga"
                className="tactile-btn px-6 py-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-sm inline-flex items-center gap-2 shadow-xs"
              >
                Lihat harga
              </a>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 font-semibold">
              Sekali bayar, bisa untuk 3 anak · Buka di HP tanpa install
            </p>
            <p className="text-xs font-bold text-emerald-700">0 iklan · sekali bayar {priceLabel}</p>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-[28px] overflow-hidden border border-slate-200/90 shadow-elevated bg-slate-100 aspect-[4/3]">
              <img
                src="/images/pain-homework.webp"
                alt="Anak SD diam lama saat ditanya perkalian, jarinya mulai menghitung"
                width={800}
                height={533}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-3 text-xs text-slate-500 leading-relaxed">
              Momen yang sering Bunda lihat: soal sudah dibaca, tapi jawaban belum keluar. Anak
              masih menghitung dulu.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-2">
              Perkalian adalah fondasi
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Yang macet di kelas atas sering berawal dari fakta dasar yang belum lancar.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {GRADE_PAINS.map((item) => (
              <div key={item.grade} className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 mb-2">
                  <GraduationCap className="w-3.5 h-3.5" /> {item.grade}
                </div>
                <h3 className="font-extrabold text-slate-900 mb-1">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="peta" className="py-16 sm:py-20 px-4 sm:px-6 scroll-mt-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Yang Bunda pegang
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Peta 10×10: hari ke-0 dibanding hari ke-30.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Bunda tidak perlu menebak perkalian mana yang masih lemah. Setiap sesi memperbarui
              peta. Ini ilustrasi, bukan hasil anak tertentu. Peta asli dibuat dari latihan anak
              Bunda sendiri.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Di KidStack, satu fakta dianggap lancar jika dijawab benar dalam 3 detik atau kurang,
              pada 3 hari yang berbeda. Jadi bukan “hafal hari ini, lupa besok.”
            </p>
          </div>
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="text-sm font-extrabold text-slate-900">
                  {heroView === 'day0'
                    ? 'Hari ke-0: terlihat angka mana yang masih tersendat'
                    : 'Hari ke-30: ilustrasi peta setelah latihan rutin'}
                </div>
                <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setHeroView('day0')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      heroView === 'day0' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    Hari ke-0
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroView('day30')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      heroView === 'day30' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    Hari ke-30
                  </button>
                </div>
              </div>
              <MultiplicationGrid mode="mastery" grid={heroView === 'day0' ? day0 : day30} compact />
            </div>
          </div>
        </div>
      </section>

      <section id="demo" className="py-16 sm:py-20 px-4 sm:px-6 scroll-mt-16">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Coba dulu sebelum beli
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Mainkan cuplikan hari pertama. Sekitar 1 menit.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Tanpa daftar. Bunda bisa lihat cara anak menjawab, lalu peta perkaliannya.
            </p>
          </div>
          <Suspense fallback={<DemoFallback />}>
            <InteractiveDemo onOpenFullApp={onOpenFullApp} />
          </Suspense>

          <button
            type="button"
            onClick={() => setShowExtraDemos((v) => !v)}
            className="tactile-btn px-5 py-3 rounded-2xl bg-white border border-slate-200 text-sm font-bold text-slate-700 cursor-pointer"
          >
            {showExtraDemos ? 'Sembunyikan demo lainnya' : 'Lihat demo lainnya'}
          </button>

          {showExtraDemos && (
            <div className="space-y-10">
              <Suspense fallback={<DemoFallback />}>
                <ListeningFlashcardDemo />
              </Suspense>
              <Suspense fallback={<DemoFallback />}>
                <InteractivePlacementDemo
                  onOpenFullApp={() => onOpenFullApp()}
                  onOpenCheckout={() => onOpenCheckout('front')}
                />
              </Suspense>
              <Suspense fallback={<DemoFallback />}>
                <ColumnMathLab demoMode />
              </Suspense>
            </div>
          )}
        </div>
      </section>

      <section id="rencana" className="py-16 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Sesi harian
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Sekitar 10 menit, urutannya sama setiap hari
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                min: '2 menit',
                title: 'Pemanasan',
                desc: 'Mengulang singkat fakta yang kemarin sudah dikenali, sebelum anak mulai lupa.',
              },
              {
                min: '3 menit',
                title: 'Jurus',
                desc: 'Mengenalkan pola visual dulu, misalnya ×2, ×5, ×9, supaya anak paham sebelum dilatih cepat.',
              },
              {
                min: '5 menit',
                title: 'Latihan inti',
                desc: 'Menyelipkan sedikit fakta baru di antara yang sudah lancar, lalu menutup dengan tantangan singkat.',
              },
            ].map((phase) => (
              <div key={phase.title} className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 mb-3">
                  {phase.min}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mb-1.5">{phase.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{phase.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="riset" className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Kenapa cara ini masuk akal
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              KidStack merangkum prinsip riset belajar ke dalam latihan harian.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {RESEARCH.map((r) => (
              <div key={r.title} className="p-6 rounded-2xl bg-white border border-slate-200/80">
                <a
                  href={r.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-blue-600 mb-1 inline-block hover:underline"
                >
                  {r.citation}
                </a>
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">{r.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{r.summary}</p>
              </div>
            ))}
          </div>
          <div className="p-5 rounded-2xl bg-slate-900 text-white flex items-start gap-3.5">
            <Brain className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-sm leading-relaxed text-slate-200">
              Catatan jujur: kecepatan tiap anak berbeda. KidStack tidak menjanjikan anak pasti
              hafal dalam jumlah hari tertentu. Peta 10×10 yang menunjukkan progres apa adanya.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200">
            <h3 className="font-extrabold text-slate-900 mb-2">Cocok untuk</h3>
            <ul className="text-sm text-slate-700 space-y-2">
              <li>Bunda anak kelas 3–6 yang PR perkaliannya sering jadi lama</li>
              <li>Yang ingin latihan sekitar 10 menit, tanpa iklan</li>
              <li>Yang mau melihat peta mana yang sudah lancar</li>
            </ul>
          </div>
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
            <h3 className="font-extrabold text-slate-900 mb-2">Kurang cocok untuk</h3>
            <ul className="text-sm text-slate-700 space-y-2">
              <li>Kelas 1 yang masih perlu fondasi tambah-kurang</li>
              <li>Yang mencari pengganti sekolah atau les</li>
              <li>Yang mengharapkan hasil instan dalam semalam</li>
            </ul>
          </div>
        </div>
      </section>

      <div ref={modulAnchorRef} id="modul" className="scroll-mt-16">
        {showModules ? (
          <Suspense fallback={<DemoFallback />}>
            <ModuleShowcase />
          </Suspense>
        ) : (
          <div className="py-16 text-center text-sm text-slate-500">Modul dimuat saat Bunda menggulir ke bagian ini.</div>
        )}
      </div>

      <section
        id="harga"
        ref={hargaRef}
        className="py-16 sm:py-24 px-4 sm:px-6 bg-slate-900 text-white scroll-mt-16"
      >
        <div className="max-w-5xl mx-auto mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-300 mb-3">Semua dalam 1 aplikasi</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              ['Perkalian 30 Hari', `Termasuk ${priceLabel}`],
              ['Duel Ibu vs Anak', `Termasuk ${priceLabel}`],
              ['Hitung Bersusun', `Paket lengkap ${lengkapLabel}`],
              ['Cambridge, English, Merdeka, Flashcard, rapor', `Paket lengkap ${lengkapLabel}`],
            ].map(([name, status]) => (
              <div key={name} className="rounded-2xl bg-white/5 border border-white/10 px-3 py-3">
                <div className="text-xs font-extrabold text-white leading-snug">{name}</div>
                <div className="text-[11px] text-slate-300 mt-1">{status}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-7 sm:p-8 rounded-3xl bg-white text-slate-900 shadow-2xl space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                30 Hari Kuasai Perkalian
              </span>
              <div className="flex items-baseline gap-2.5 mt-2">
                <span className="font-math text-4xl sm:text-5xl font-extrabold text-slate-900">
                  {priceLabel}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-2">
                Sekali bayar, tanpa langganan, untuk maksimal 3 anak.
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                '30 Hari Kuasai Perkalian + Peta 10×10',
                'Duel Ibu vs Anak, jawab di bawah 3 detik',
                'Sesi sekitar 10 menit sehari',
                '0 iklan · 1 akun untuk 3 anak',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5">
              <CheckoutCTA className="tactile-btn w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2">
                Ambil Akses · {priceLabel} <ArrowRight className="w-4 h-4" />
              </CheckoutCTA>
              <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Pembayaran aman via QRIS, E-Wallet & VA
              </p>
            </div>
          </div>

          <div className="p-7 sm:p-8 rounded-3xl bg-white text-slate-900 shadow-2xl space-y-6 ring-2 ring-blue-500">
            <div>
              <span className="inline-flex px-2.5 py-1 rounded-full bg-blue-600 text-white text-[11px] font-extrabold">
                Paling lengkap
              </span>
              <span className="block text-xs font-bold uppercase tracking-wider text-blue-600 mt-3">
                Paket lengkap semua modul
              </span>
              <div className="flex items-baseline gap-2.5 mt-2">
                <span className="font-math text-4xl sm:text-5xl font-extrabold text-slate-900">
                  {lengkapLabel}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-2">
                Semua modul dalam 1 aplikasi, sekali bayar, untuk maksimal 3 anak.
              </p>
              {lengkapSaves > 0 && (
                <p className="text-xs text-slate-600 leading-relaxed mt-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
                  Beli terpisah: {priceLabel} + upgrade {upgradeLabel} = {formatRupiah(separateTotal)}.
                  Paket lengkap {lengkapLabel}, hemat {formatRupiah(lengkapSaves)}.
                </p>
              )}
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                'Semua isi paket Rp49.000',
                'Hitung Bersusun, Cambridge Primary Math, English Kids',
                'Kurikulum Merdeka dan Listening Flashcard',
                'Rapor, sertifikat, dan panduan orang tua',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5">
              <CheckoutCTA
                offer="lengkap"
                className="tactile-btn w-full py-4 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2"
              >
                Ambil paket lengkap · {lengkapLabel} <ArrowRight className="w-4 h-4" />
              </CheckoutCTA>
              <p className="text-[11px] text-center text-slate-400">
                Sudah beli Rp49.000? Upgrade {upgradeLabel} dari dalam aplikasi.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-3xl mx-auto">
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-50 border border-slate-200">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold mb-4">
              <MessageCircle className="w-3.5 h-3.5" />
              Pendampingan Akses via WhatsApp
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
              Garansi Akses Lancar & Bantuan Langsung via WhatsApp
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
              Masih bingung cara mulai? Chat kami di WhatsApp, kami bantu sampai bisa dipakai.
            </p>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="tactile-btn inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold"
            >
              <MessageCircle className="w-4 h-4" />
              Chat WhatsApp KidStack
            </a>
          </div>
        </div>
      </section>

      <div id="testimoni" hidden aria-hidden="true" />

      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-center mb-8">
            Pertanyaan yang Sering Ditanyakan
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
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

      <section className="px-4 sm:px-6 pb-20">
        <div className="max-w-5xl mx-auto rounded-3xl bg-blue-600 text-white p-8 sm:p-12 text-center shadow-elevated space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-white text-xs font-bold">
            {priceLabel} sekali bayar untuk 3 anak · 0 iklan
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto">
            Coba dulu. Kalau cocok, mulai latihan perkalian 10 menit malam ini.
          </h2>
          <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto">
            Demo 1 menit tanpa daftar. Mulai dari {priceLabel}, atau ambil paket lengkap {lengkapLabel}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <CheckoutCTA className="tactile-btn px-7 py-4 rounded-2xl bg-white hover:bg-blue-50 text-blue-700 font-extrabold text-sm shadow-md inline-flex items-center gap-2">
              Ambil Akses · {priceLabel} <ArrowRight className="w-4 h-4" />
            </CheckoutCTA>
            <CheckoutCTA
              offer="lengkap"
              className="tactile-btn px-7 py-4 rounded-2xl bg-blue-800 hover:bg-blue-900 text-white font-extrabold text-sm border border-blue-400 inline-flex items-center gap-2"
            >
              Paket lengkap · {lengkapLabel} <ArrowRight className="w-4 h-4" />
            </CheckoutCTA>
            <a
              href="#demo"
              className="tactile-btn px-6 py-4 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm border border-blue-500"
            >
              Coba Demo Gratis
            </a>
          </div>
        </div>
      </section>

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

      {showStickyBuy && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 p-3 bg-white/95 border-t border-slate-200">
          <CheckoutCTA className="tactile-btn w-full py-3.5 px-4 rounded-2xl bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center gap-2">
            <Lock className="w-4 h-4" />
            {priceLabel} · sekali bayar untuk 3 anak — Ambil Akses
          </CheckoutCTA>
        </div>
      )}
    </div>
  );
};
