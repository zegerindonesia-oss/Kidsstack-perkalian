import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Clock,
  ChevronDown,
  LogIn,
  GraduationCap,
  AlertCircle,
  Brain,
  MessageCircle,
  Lock,
} from 'lucide-react';
import { ISLAND_MODULES, RESEARCH_CITATIONS, getFactKey } from '../data/curriculum';
import { createEmptyGrid, type MasteryGrid } from '../lib/storage';
import { MultiplicationGrid } from './MultiplicationGrid';
import { DuelHeroPreview } from './DuelHeroPreview';
import { trackLandingViewContent } from '../lib/metaPixel';
import {
  FRONT_PRICE,
  formatRupiah,
  getFrontCheckoutUrl,
  getWhatsAppUrl,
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
    title: 'Hafalan kaku vs main bareng',
    desc: 'Setoran hafalan terasa seperti ulangan. Main di satu layar membuat anak mau mencoba lagi.',
  },
  {
    title: 'Drama malam hari & takut iklan HP',
    desc: 'Menemani PR sering bikin Bunda terpancing emosi, sementara game belajar biasa penuh iklan.',
  },
];

const FAQS = [
  {
    q: 'Cocok untuk anak kelas berapa?',
    a: 'Paket utama KidStack adalah latihan perkalian untuk anak SD, terutama kelas 3–6. Kelas 2 bisa dengan pendampingan Bunda. Satu akses untuk maksimal 3 anak.',
  },
  {
    q: 'Anak saya sudah les, tapi perkaliannya masih belum nempel. KidStack bedanya apa?',
    a: 'KidStack dipakai sebentar tiap hari, sekitar 10 menit, dengan pola dan pengulangan. Bisa jadi latihan tambahan di rumah, bukan pengganti sekolah atau les.',
  },
  {
    q: 'Anak saya gampang bosan kalau disuruh belajar.',
    a: 'Latihannya berbentuk misi dan game, dan ada mode main berdua bareng Bunda di satu layar. Bunda bisa coba dulu di demo 1 menit.',
  },
  {
    q: 'Cara ngajarin perkalian di sekolah sekarang beda dengan waktu saya sekolah dulu.',
    a: 'KidStack mengajarkan pola dulu (15 fakta inti), lalu melatih anak menjawab cepat. Bunda nggak perlu jago matematika untuk mendampingi.',
  },
  {
    q: 'Kenapa hanya 10 menit sehari? Apakah benar cukup?',
    a: 'Latihan singkat tapi konsisten setiap hari lebih mudah dijaga daripada maraton 1–2 jam yang bikin anak bosan.',
  },
  {
    q: 'Bisa dibuka di HP saja?',
    a: 'Bisa dibuka di HP, tablet, maupun komputer. 0 iklan dan sekali bayar.',
  },
  {
    q: 'Bagaimana cara login setelah pembayaran?',
    a: 'Buka kembali website KidStack, klik Masuk, lalu login pakai akun Google atau email yang sama dengan saat membayar.',
  },
  {
    q: 'Bagaimana kalau saya kesulitan membuka akses setelah bayar?',
    a: 'Chat WhatsApp KidStack. Tim siap mendampingi sampai aplikasi berjalan lancar di HP Bunda.',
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
  const mayarCheckoutUrl = getFrontCheckoutUrl();
  const hargaRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const priceLabel = formatRupiah(FRONT_PRICE);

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

    return () => {
      window.removeEventListener('scroll', maybeTrack);
      observer?.disconnect();
      stickyObserver?.disconnect();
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
            <a href="#duel" className="hover:text-blue-600 transition-colors">
              Main Bareng
            </a>
            <a href="#demo" className="hover:text-blue-600 transition-colors">
              Demo Gratis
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
        className="relative pt-10 pb-16 sm:pt-16 sm:pb-24 px-4 sm:px-6 bg-gradient-to-b from-white via-[#F8FAFC] to-[#FAFAF9]"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              Latihan perkalian buat anak SD · 0 iklan
            </div>

            <h1 className="text-4xl sm:text-[44px] font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Belajar perkalian nggak harus kayak setoran hafalan.{' '}
              <span className="text-blue-600">Ajak anak main bareng di satu layar.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Taruh HP atau tablet di tengah meja, Bunda di satu sisi, anak di sisi lain, terus adu
              cepat jawab. Anak ngerasa lagi main, dan Bunda bisa lihat perkalian mana yang sudah
              lancar.
            </p>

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
                Lihat Harga {priceLabel}
              </a>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 font-semibold">
              Sekali bayar, bisa untuk 3 anak · Buka di HP tanpa install
            </p>
            <p className="text-xs font-bold text-emerald-700">0 iklan · sekali bayar {priceLabel}</p>
          </div>

          <div className="lg:col-span-6 relative space-y-4">
            <div className="relative rounded-[28px] overflow-hidden border border-slate-200/90 shadow-elevated bg-slate-100 aspect-[4/3]">
              <img
                src="/images/hero-mom-child.webp"
                alt="Ibu dan anak main perkalian bareng di satu layar"
                width={800}
                height={533}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <DuelHeroPreview />
          </div>
        </div>
      </section>

      <section id="duel" className="py-12 px-4 sm:px-6 bg-white border-y border-slate-200/70 scroll-mt-16">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Duel Ibu vs Anak</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Main bareng, bukan disuruh hafalan.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Ibu dan anak adu cepat jawab perkalian di satu layar. Setiap selesai main, peta 10×10
            langsung menunjukkan mana yang sudah lancar dan mana yang masih perlu diulang.
          </p>
        </div>
      </section>

      <section id="masalah" className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 relative">
            <div className="rounded-[28px] overflow-hidden border border-slate-200 shadow-elevated bg-slate-100 aspect-[4/4.2]">
              <img
                src="/images/pain-homework.webp"
                alt="Anak SD sedang bingung menghitung jari saat mengerjakan PR perkalian"
                width={800}
                height={533}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 border border-slate-200 rounded-2xl p-3.5 shadow-card flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="text-xs leading-snug">
                <span className="font-extrabold text-slate-900 block">
                  "7 × 8 berapa ya… kemarin kan baru dihafal?"
                </span>
                <span className="text-slate-500">Situasi yang sering muncul saat menemani PR perkalian.</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-600 mb-2">
                Yang sering Bunda alami
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Pernahkah malam-malam menemani PR perkalian, ujung-ujungnya ikut emosi?
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {PAIN_POINTS.map((p, i) => (
                <div
                  key={p.title}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80"
                >
                  <span className="font-math text-xs font-extrabold text-rose-500">0{i + 1}</span>
                  <h3 className="font-extrabold text-slate-900 text-sm mt-1 mb-1">{p.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 text-white flex items-start gap-3.5">
              <Brain className="w-6 h-6 text-blue-400 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed text-slate-200">
                <strong className="text-white block mb-0.5">
                  Masalahnya sering di caranya, bukan karena anak kurang pintar.
                </strong>
                Anak disuruh menghafal 100 angka sekaligus tanpa pola. KidStack meringkas 100 tabel
                menjadi 15 fakta inti dan melatihnya 10 menit sehari.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Terukur, bukan cuma perasaan
              </p>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Standar latihan KidStack: benar ≤ 3 detik, di 3 hari berbeda.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Bunda tidak perlu menebak perkalian mana yang masih lemah. Setiap sesi memperbarui
                Peta Kemajuan 10×10.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { g: 'Kelas 3 SD', d: 'Fondasi sebelum materi menumpuk.' },
                  { g: 'Kelas 4 SD', d: 'Pembagian dan faktor jadi lebih ringan.' },
                  { g: 'Kelas 5 SD', d: 'Membantu pecahan, KPK, dan FPB.' },
                  { g: 'Kelas 6 SD', d: 'Latihan rutin menjelang ujian.' },
                ].map((c) => (
                  <div key={c.g} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 mb-1">
                      <GraduationCap className="w-3.5 h-3.5" /> {c.g}
                    </div>
                    <p className="text-xs text-slate-600 leading-snug">{c.d}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Simulasi peta 30 hari
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {heroView === 'day0'
                        ? 'Hari ke-0: terlihat angka mana yang masih tersendat'
                        : 'Hari ke-30: ilustrasi target program'}
                    </div>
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
        </div>
      </section>

      <section id="demo" className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-16">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Coba dulu sebelum beli
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Demo 1 menit tanpa daftar
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Bunda bisa lihat sendiri cara anak menjawab, dan peta perkaliannya.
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
                  onOpenCheckout={onOpenCheckout}
                />
              </Suspense>
              <Suspense fallback={<DemoFallback />}>
                <ColumnMathLab demoMode />
              </Suspense>
            </div>
          )}
        </div>
      </section>

      <section id="rencana" className="py-16 sm:py-24 px-4 sm:px-6 bg-white border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto space-y-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Program 30 hari
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Pola 2 + 3 + 5 menit, sekitar 10 menit sehari
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ISLAND_MODULES.map((mod) => (
              <div key={mod.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: mod.accentColor }}
                >
                  {mod.daysLabel}
                </span>
                <h4 className="text-base font-extrabold text-slate-900 mt-2 mb-1">{mod.name}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{mod.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="riset" className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-8">
            Setiap fitur di KidStack punya dasar riset pendidikan
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {RESEARCH_CITATIONS.map((r) => (
              <div key={r.title} className="p-6 rounded-2xl bg-white border border-slate-200/80">
                <div className="text-xs font-bold text-blue-600 mb-1">{r.citation}</div>
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">{r.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{r.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="harga"
        ref={hargaRef}
        className="py-16 sm:py-24 px-4 sm:px-6 bg-slate-900 text-white scroll-mt-16"
      >
        <div className="max-w-3xl mx-auto">
          <div className="p-7 sm:p-8 rounded-3xl bg-white text-slate-900 shadow-2xl space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Kids Math · 30 Hari Kuasai Perkalian
              </span>
              <div className="flex items-baseline gap-2.5 mt-2">
                <span className="font-math text-4xl sm:text-5xl font-extrabold text-slate-900">
                  {priceLabel}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-2">
                {priceLabel} — sekali bayar, tanpa langganan, untuk maksimal 3 anak.
              </p>
              <p className="text-xs text-slate-600 leading-relaxed mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                Biaya les matematika umumnya dibayar tiap bulan. KidStack cukup dibayar sekali.
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                'Perkalian 30 Hari + Peta 10×10',
                'Duel Ibu vs Anak di satu layar',
                '0 iklan · sekali bayar · 1 akun untuk 3 anak',
                'Login 1 klik Google/Email',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-emerald-700 text-center">
                0 iklan. Sekali bayar {priceLabel}, nggak ada biaya bulanan.
              </p>
              <CheckoutCTA className="tactile-btn w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2">
                Ambil Akses · {priceLabel} <ArrowRight className="w-4 h-4" />
              </CheckoutCTA>
              <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Pembayaran aman via QRIS, E-Wallet & VA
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

      {/* Hidden slot: isi hanya dengan testimoni asli. Jangan tampilkan kartu karangan. */}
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
            Siap ajak anak main perkalian bareng di satu layar?
          </h2>
          <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto">
            Coba demo 1 menit dulu. Kalau cocok, akses {priceLabel} sekali bayar.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <CheckoutCTA className="tactile-btn px-7 py-4 rounded-2xl bg-white hover:bg-blue-50 text-blue-700 font-extrabold text-sm shadow-md inline-flex items-center gap-2">
              Ambil Akses · {priceLabel} <ArrowRight className="w-4 h-4" />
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
