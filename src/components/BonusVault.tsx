import React, { useEffect, useState, useMemo } from 'react';
import {
  Printer,
  Award,
  BookOpen,
  Layers,
  FileText,
  CheckCircle2,
  Eye,
  EyeOff,
  XCircle,
  HeartHandshake,
  Headphones,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Volume2,
  Square,
  Loader2,
  LayoutGrid,
  CreditCard,
} from 'lucide-react';
import { TRICK_CARDS, WORD_PROBLEMS, PARENT_GUIDE_SECTIONS, GRADES } from '../data/curriculum';
import {
  LISTENING_FLASHCARDS,
  type ListeningCategory,
} from '../data/listeningFlashcards';
import { getGridStats, type ChildProfile } from '../lib/storage';
import { speakFlashcard, stopFlashcardSpeech, type TtsStatus } from '../lib/tts';
import { MultiplicationGrid } from './MultiplicationGrid';

export type BonusTab = 'rapor' | 'panduan' | 'kartu' | 'cerita' | 'listening';

interface BonusVaultProps {
  profile: ChildProfile;
  parentName?: string;
  initialTab?: BonusTab;
}

const LISTENING_CATEGORIES: Array<'Semua' | ListeningCategory> = [
  'Semua',
  'Posisi & Ruang',
  'Urutan & Waktu',
  'Hitung Cepat Lisan',
  'Fokus & Detail',
  'Logika & Perbandingan',
];

export const BonusVault: React.FC<BonusVaultProps> = ({
  profile,
  parentName,
  initialTab = 'rapor',
}) => {
  const [tab, setTab] = useState<BonusTab>(initialTab);
  const [gradeFilter, setGradeFilter] = useState<number | 'all'>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Listening Flashcard state
  const [lfCategory, setLfCategory] = useState<'Semua' | ListeningCategory>('Semua');
  const [lfLevel, setLfLevel] = useState<'all' | 1 | 2 | 3>('all');
  const [lfSearch, setLfSearch] = useState<string>('');
  const [lfIndex, setLfIndex] = useState<number>(0);
  const [lfPage, setLfPage] = useState<number>(0);
  const [lfShowAnswer, setLfShowAnswer] = useState<boolean>(true);
  const [lfViewMode, setLfViewMode] = useState<'card' | 'grid'>('card');
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>('idle');

  const stats = getGridStats(profile.currentGrid);
  const day0Stats = getGridStats(profile.day0Grid);
  const gradeInfo = GRADES.find((g) => g.grade === profile.grade) ?? GRADES[3];

  const filteredProblems =
    gradeFilter === 'all'
      ? WORD_PROBLEMS
      : WORD_PROBLEMS.filter((wp) => wp.grade === gradeFilter);

  const filteredListening = useMemo(() => {
    const q = lfSearch.trim().toLowerCase();
    return LISTENING_FLASHCARDS.filter((c) => {
      const catOk = lfCategory === 'Semua' || c.category === lfCategory;
      const lvlOk = lfLevel === 'all' || c.level === lfLevel;
      const qOk =
        !q ||
        c.code.toLowerCase().includes(q) ||
        c.statement.toLowerCase().includes(q) ||
        c.question.toLowerCase().includes(q);
      return catOk && lvlOk && qOk;
    });
  }, [lfCategory, lfLevel, lfSearch]);

  const PAGE_SIZE = 20;
  const totalPages = Math.max(1, Math.ceil(filteredListening.length / PAGE_SIZE));
  const pagedListening = filteredListening.slice(lfPage * PAGE_SIZE, (lfPage + 1) * PAGE_SIZE);

  const activeListeningCard =
    filteredListening[lfIndex % Math.max(1, filteredListening.length)] ?? LISTENING_FLASHCARDS[0];

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePrintCertificateOnly = () => {
    document.body.classList.add('printing-certificate');
    window.print();
    window.setTimeout(() => {
      document.body.classList.remove('printing-certificate');
    }, 400);
  };

  useEffect(() => {
    stopFlashcardSpeech();
    return () => stopFlashcardSpeech();
  }, [activeListeningCard.id, tab]);

  const handleSpeakCard = () => {
    if (ttsStatus === 'playing' || ttsStatus === 'loading') {
      stopFlashcardSpeech();
      setTtsStatus('idle');
      return;
    }
    void speakFlashcard(activeListeningCard.statement, activeListeningCard.question, setTtsStatus);
  };

  const certSerial = useMemo(() => {
    const num = Math.abs(
      Array.from(profile.id).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
    )
      .toString()
      .slice(0, 6)
      .padStart(6, '0');
    return `KS-${new Date().getFullYear()}-${num}`;
  }, [profile.id]);

  const formattedDate = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="no-print flex flex-wrap gap-2">
        {[
          { id: 'rapor' as const, label: 'Bonus 1: Rapor & Sertifikat', icon: Award },
          { id: 'panduan' as const, label: 'Bonus 2: Panduan Ortu', icon: HeartHandshake },
          { id: 'kartu' as const, label: 'Bonus 3: 12 Kartu Trik Cepat', icon: Layers },
          { id: 'cerita' as const, label: 'Bonus 4: Bank Soal Cerita', icon: FileText },
          { id: 'listening' as const, label: 'Bonus 5: 1.000 Listening Flashcard', icon: Headphones },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`tactile-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* BONUS 1: RAPOR PROGRES & SERTIFIKAT PROFESIONAL */}
      {tab === 'rapor' && (
        <div className="space-y-6">
          {/* Rapor Perbandingan (disembunyikan saat cetak sertifikat saja) */}
          <div className="hide-on-cert-print bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Rapor Progres untuk Orang Tua & Guru
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                  Laporan Kelancaran Perkalian — {profile.name} (Kelas {profile.grade})
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  {parentName ? `Orang Tua / Pendamping: ${parentName} · ` : ''}
                  {gradeInfo.schoolRelevance}
                </p>
              </div>
              <div className="no-print flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintCertificateOnly}
                  className="tactile-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold cursor-pointer shadow-xs"
                >
                  <Award className="w-4 h-4" /> Cetak Sertifikat Saja
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="tactile-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  <Printer className="w-4 h-4" /> Cetak Rapor Lengkap
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-slate-700">Peta Hari ke-0 (Awal)</span>
                  <span className="font-math text-xs font-bold text-slate-500">
                    {day0Stats.lancar}/100 lancar
                  </span>
                </div>
                <MultiplicationGrid mode="mastery" grid={profile.day0Grid} compact />
              </div>

              <div className="p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-emerald-900">
                    Peta Hari ke-{profile.currentDay} (Terkini)
                  </span>
                  <span className="font-math text-xs font-bold text-emerald-700">
                    {stats.lancar}/100 lancar
                  </span>
                </div>
                <MultiplicationGrid mode="mastery" grid={profile.currentGrid} compact />
              </div>
            </div>
          </div>

          {/* FORMAL PRINTABLE ACHIEVEMENT CERTIFICATE */}
          <div
            id="printable-certificate"
            className="print-break-inside-avoid relative bg-[#FFFDF7] rounded-2xl p-3 sm:p-5 shadow-elevated border border-amber-300/80"
          >
            {/* Outer Navy Frame */}
            <div className="relative border-[5px] border-[#0F172A] rounded-xl p-2 sm:p-3">
              {/* Inner Gold Ornate Frame */}
              <div className="relative border-2 border-[#D97706] rounded-lg px-6 py-8 sm:px-12 sm:py-12 bg-gradient-to-b from-[#FFFDF7] via-[#FFFFFF] to-[#FEF9EC] text-center overflow-hidden">
                {/* Corner Gold Flourishes */}
                <div className="absolute top-3 left-3 w-8 h-8 border-t-4 border-l-4 border-[#D97706] rounded-tl-sm" />
                <div className="absolute top-3 right-3 w-8 h-8 border-t-4 border-r-4 border-[#D97706] rounded-tr-sm" />
                <div className="absolute bottom-3 left-3 w-8 h-8 border-b-4 border-l-4 border-[#D97706] rounded-bl-sm" />
                <div className="absolute bottom-3 right-3 w-8 h-8 border-b-4 border-r-4 border-[#D97706] rounded-br-sm" />

                {/* Top Official Crest */}
                <div className="flex flex-col items-center">
                  <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0F172A] text-white text-[11px] font-bold uppercase tracking-[0.2em] mb-4">
                    <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                    KidStack by FlowStack · Sertifikat Resmi
                    <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                  </div>

                  <h2
                    className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight"
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                  >
                    SERTIFIKAT KELULUSAN
                  </h2>
                  <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-[#B45309] mt-1.5">
                    Program 30 Hari Otomatisasi Perkalian 1–10
                  </p>
                </div>

                {/* Divider */}
                <div className="flex items-center justify-center gap-3 my-6">
                  <div className="h-[1px] w-20 bg-amber-400" />
                  <Award className="w-5 h-5 text-amber-600" />
                  <div className="h-[1px] w-20 bg-amber-400" />
                </div>

                {/* Recipient */}
                <p className="text-xs sm:text-sm text-slate-500 italic">
                  Dengan bangga diberikan kepada:
                </p>
                <div
                  className="text-4xl sm:text-5xl font-bold text-[#1E3A8A] my-3 pb-2 border-b-2 border-amber-300/80 inline-block px-8"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  {profile.name}
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">
                  Siswa Kelas {profile.grade} SD
                  {profile.age ? ` (${profile.age} Tahun)` : ''}
                  {parentName ? ` · Didampingi oleh ${parentName}` : ''}
                </p>

                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed mt-4">
                  Atas ketekunan, fokus, dan pencapaian luar biasa dalam menyelesaikan latihan rutin perkalian 1–10 berbasis strategi mental dan standar refleks cepat (≤ 3 detik).
                </p>

                {/* Metrics Strip */}
                <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto my-7">
                  <div className="py-3 px-2 rounded-xl bg-white border border-amber-200 shadow-2xs">
                    <div className="font-math text-xl sm:text-2xl font-extrabold text-emerald-700">
                      {stats.lancar}/100
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                      Fakta Lancar
                    </div>
                  </div>
                  <div className="py-3 px-2 rounded-xl bg-white border border-amber-200 shadow-2xs">
                    <div className="font-math text-xl sm:text-2xl font-extrabold text-blue-700">
                      {profile.completedDays.length}/30
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                      Hari Tuntas
                    </div>
                  </div>
                  <div className="py-3 px-2 rounded-xl bg-white border border-amber-200 shadow-2xs">
                    <div className="font-math text-xl sm:text-2xl font-extrabold text-amber-700">
                      {profile.tamedMonsters.length}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                      Bos Angka Tuntas
                    </div>
                  </div>
                </div>

                {/* Signatures & Gold Seal */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-end pt-4 mt-4 border-t border-amber-200/70">
                  <div className="text-center">
                    <div className="h-10 flex items-end justify-center font-semibold text-slate-400 italic text-xs">
                      {formattedDate}
                    </div>
                    <div className="h-[1.5px] bg-slate-300 w-44 mx-auto my-2" />
                    <div className="text-xs font-extrabold text-slate-900">
                      {parentName || 'Orang Tua / Pendamping'}
                    </div>
                    <div className="text-[11px] text-slate-500">Pendamping Belajar di Rumah</div>
                  </div>

                  {/* Gold Seal SVG */}
                  <div className="flex flex-col items-center justify-center">
                    <svg width="74" height="74" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                      <circle cx="40" cy="40" r="34" fill="#F59E0B" />
                      <circle cx="40" cy="40" r="28" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" strokeDasharray="4 3" />
                      <circle cx="40" cy="40" r="20" fill="#D97706" />
                      <path d="M32 40L37.5 45.5L49 34" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="font-math text-[10px] font-bold text-slate-400 mt-1">
                      NO. {certSerial}
                    </span>
                  </div>

                  <div className="text-center">
                    <div
                      className="h-10 flex items-end justify-center text-lg font-bold text-[#1E3A8A] italic"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                    >
                      FlowStack Edu
                    </div>
                    <div className="h-[1.5px] bg-slate-300 w-44 mx-auto my-2" />
                    <div className="text-xs font-extrabold text-slate-900">
                      Tim Kurikulum KidStack
                    </div>
                    <div className="text-[11px] text-slate-500">KidStack by FlowStack</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BONUS 2: PANDUAN ORANG TUA */}
      {tab === 'panduan' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Bonus 2 · Panduan Orang Tua
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
              Dampingi 10 Menit Tanpa Marah
            </h3>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Skrip praktis menghadapi jawaban salah, menjaga suasana tetap aman bagi memori anak, dan menyambungkan latihan ke PR sekolah.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {PARENT_GUIDE_SECTIONS.map((sec) => (
              <div key={sec.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-extrabold text-slate-900">{sec.title}</h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
                    {sec.badge}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80 text-sm">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 mb-1">
                      <XCircle className="w-3.5 h-3.5" /> Hindari kalimat ini
                    </div>
                    <p className="text-rose-950 italic">{sec.dontSay}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-sm">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Ganti dengan ini
                    </div>
                    <p className="text-emerald-950 font-medium">{sec.doSay}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Kenapa berhasil:</strong> {sec.why}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BONUS 3: 12 KARTU TRIK CEPAT SIAP CETAK */}
      {tab === 'kartu' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Bonus 3 · 12 Kartu Trik Cepat Siap Cetak
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                Tempel di Meja Belajar atau Kulkas
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Cetak halaman ini (A4) untuk membantu anak mengingat pola mental tanpa menghitung jari.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print tactile-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Cetak 12 Kartu (A4)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TRICK_CARDS.map((card) => (
              <div
                key={card.id}
                className="print-break-inside-avoid p-5 rounded-2xl border border-slate-200 bg-slate-50/40 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-math text-xs font-bold text-slate-400">
                      KARTU #{String(card.number).padStart(2, '0')}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">
                      {card.tag}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-slate-900 text-base mb-2">{card.title}</h4>
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 font-math text-sm font-bold text-blue-700 text-center mb-3">
                    {card.formula}
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {card.steps.map((s) => (
                      <li key={s} className="leading-relaxed">
                        • {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/80 font-math text-xs font-bold text-slate-800">
                  Contoh: {card.example}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BONUS 4: BANK SOAL CERITA PERKALIAN */}
      {tab === 'cerita' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Bonus 4 · Bank Soal Cerita Perkalian
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                Latihan Konteks Ujian Sekolah (Kelas 3–6)
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              {(['all', 3, 4, 5, 6] as const).map((g) => (
                <button
                  key={String(g)}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    gradeFilter === g
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {g === 'all' ? 'Semua' : `Kelas ${g}`}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProblems.map((wp) => {
              const revealed = Boolean(revealedIds[wp.id]);
              return (
                <div
                  key={wp.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/40 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                        Kelas {wp.grade} · {wp.topic}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500 font-semibold">
                        <BookOpen className="w-3.5 h-3.5" /> {wp.trickUsed}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-800 leading-relaxed">
                      {wp.question}
                    </p>
                  </div>

                  <div>
                    {revealed ? (
                      <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                        <div className="font-math font-extrabold text-emerald-800 text-sm">
                          Jawaban: {wp.a} × {wp.b} = {wp.answer} {wp.unit}
                        </div>
                        <p className="text-emerald-900 leading-relaxed">{wp.explanation}</p>
                      </div>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => toggleReveal(wp.id)}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      {revealed ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> Sembunyikan pembahasan
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Lihat jawaban & triknya
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* BONUS 5: 100 LISTENING FLASHCARD (MELATIH FOKUS & DAYA SIMAK ANAK) */}
      {tab === 'listening' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8 space-y-6">
          <div className="no-print flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Bonus 5 · 1.000 Kartu Listening Flashcard
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                Latihan Fokus, Daya Simak & Memori Kerja Anak
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-2xl">
                Cara pakai: Orang tua membacakan <strong>Pernyataan</strong> di sebelah kiri dengan jelas, lalu ajukan <strong>Pertanyaan</strong> di sebelah kanan tanpa memperlihatkan layar ke anak.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setLfViewMode('card')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    lfViewMode === 'card' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" /> Mode Kartu
                </button>
                <button
                  type="button"
                  onClick={() => setLfViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    lfViewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> Semua ({filteredListening.length})
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLfViewMode('grid');
                  window.setTimeout(() => window.print(), 150);
                }}
                className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Cetak Kartu (A4)
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap gap-1.5">
              {LISTENING_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setLfCategory(cat);
                    setLfIndex(0);
                    setLfPage(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    lfCategory === cat
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {(['all', 1, 2, 3] as const).map((lvl) => (
                <button
                  key={String(lvl)}
                  type="button"
                  onClick={() => {
                    setLfLevel(lvl);
                    setLfIndex(0);
                    setLfPage(0);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    lfLevel === lvl
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {lvl === 'all' ? 'Semua Level' : `Level ${lvl}`}
                </button>
              ))}
            </div>
          </div>

          {/* MODE 1: INTERACTIVE SINGLE FLASHCARD (Persis Model Kartu 2 Kolom) */}
          {lfViewMode === 'card' && (
            <div className="max-w-3xl mx-auto space-y-5">
              <div className="rounded-[28px] p-3 sm:p-4 bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 shadow-elevated">
                {/* Card Top Header */}
                <div className="flex items-center justify-between gap-2 px-2 pb-3">
                  <span className="px-4 py-1.5 rounded-full bg-white text-slate-900 text-xs sm:text-sm font-extrabold shadow-2xs">
                    {activeListeningCard.topicLabel}
                  </span>
                  <span className="px-4 py-1.5 rounded-full bg-white/95 text-slate-900 font-math text-xs sm:text-sm font-extrabold shadow-2xs">
                    {activeListeningCard.code} – Level {activeListeningCard.level}
                  </span>
                </div>

                {/* Inner Two-Column Card Body */}
                <div className="bg-white rounded-[22px] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 md:divide-x md:divide-slate-200 min-h-[240px]">
                  <div className="flex flex-col justify-between">
                    <div>
                      <div className="text-sm font-extrabold text-slate-900 mb-3">Pernyataan:</div>
                      <p className="text-lg sm:text-xl font-semibold text-slate-800 leading-relaxed">
                        {activeListeningCard.statement}
                      </p>
                    </div>
                  </div>

                  <div className="md:pl-6 flex flex-col justify-between gap-5">
                    <div>
                      <div className="text-sm font-extrabold text-slate-900 mb-3">Pertanyaan:</div>
                      <p className="text-lg sm:text-xl font-semibold text-slate-800 leading-relaxed">
                        {activeListeningCard.question}
                      </p>
                    </div>

                    <div>
                      {lfShowAnswer ? (
                        <div className="px-4 py-2.5 rounded-full bg-emerald-500 text-white text-sm font-extrabold text-center shadow-xs">
                          Jawaban: {activeListeningCard.answer}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setLfShowAnswer(true)}
                          className="w-full px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          Klik untuk lihat jawaban
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Brand */}
                <div className="text-center pt-2.5 text-[11px] font-bold text-emerald-950/80">
                  KidStack Listening Flashcard · by FlowStack
                </div>
              </div>

              {/* Card Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setLfIndex((i) => (i - 1 + filteredListening.length) % filteredListening.length)
                    }
                    className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Sebelumnya
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLfIndex((i) => (i + 1) % filteredListening.length)
                    }
                    className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Berikutnya <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLfIndex(Math.floor(Math.random() * filteredListening.length))
                    }
                    className="tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" /> Acak
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSpeakCard}
                    className={`tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      ttsStatus === 'playing'
                        ? 'bg-rose-50 border-rose-200 text-rose-700'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    }`}
                  >
                    {ttsStatus === 'loading' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Menyiapkan Suara...
                      </>
                    ) : ttsStatus === 'playing' ? (
                      <>
                        <Square className="w-3 h-3 fill-current" /> Hentikan Suara
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" /> Bacakan Suara Bunda
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLfShowAnswer((v) => !v)}
                    className="tactile-btn px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                  >
                    {lfShowAnswer ? 'Sembunyikan Jawaban' : 'Tampilkan Jawaban'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-slate-500">
                <span className="font-math">
                  Kartu {(lfIndex % Math.max(1, filteredListening.length)) + 1} dari {filteredListening.length}
                </span>
                <input
                  type="text"
                  placeholder="Cari kode (LF0250) atau kata..."
                  value={lfSearch}
                  onChange={(e) => {
                    setLfSearch(e.target.value);
                    setLfIndex(0);
                    setLfPage(0);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
                />
              </div>
            </div>
          )}

          {/* MODE 2: PRINTABLE / PAGINATED CARDS GRID (20 kartu/halaman agar ringan saat cetak A4) */}
          {lfViewMode === 'grid' && (
            <div className="space-y-4">
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  placeholder="Cari dari 1.000 kartu (kode LF0050 / kata)..."
                  value={lfSearch}
                  onChange={(e) => {
                    setLfSearch(e.target.value);
                    setLfPage(0);
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-72"
                />
                <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                  <button
                    type="button"
                    disabled={lfPage === 0}
                    onClick={() => setLfPage((p) => Math.max(0, p - 1))}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    ← Hal. Sebelumnya
                  </button>
                  <span className="font-math">
                    Hal {lfPage + 1} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={lfPage + 1 >= totalPages}
                    onClick={() => setLfPage((p) => Math.min(totalPages - 1, p + 1))}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    Hal. Berikutnya →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pagedListening.map((card, idx) => (
                  <div
                    key={card.id}
                    onClick={() => {
                      setLfIndex(lfPage * PAGE_SIZE + idx);
                      setLfViewMode('card');
                    }}
                    className="print-break-inside-avoid rounded-2xl p-2.5 bg-emerald-500/90 cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
                  >
                    <div className="flex items-center justify-between px-1.5 pb-2 text-[11px] font-extrabold">
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-slate-900">
                        {card.topicLabel}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-slate-900 font-math">
                        {card.code} – Level {card.level}
                      </span>
                    </div>
                    <div className="bg-white rounded-xl p-3.5 grid grid-cols-2 gap-3 divide-x divide-slate-200 text-xs">
                      <div>
                        <div className="font-extrabold text-slate-900 mb-1">Pernyataan:</div>
                        <p className="text-slate-700 leading-snug">{card.statement}</p>
                      </div>
                      <div className="pl-3 flex flex-col justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-slate-900 mb-1">Pertanyaan:</div>
                          <p className="text-slate-700 leading-snug">{card.question}</p>
                        </div>
                        <div className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-extrabold text-center">
                          Jawaban: {card.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
