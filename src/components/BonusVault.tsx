import React, { useState } from 'react';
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
} from 'lucide-react';
import { TRICK_CARDS, WORD_PROBLEMS, PARENT_GUIDE_SECTIONS, GRADES } from '../data/curriculum';
import { getGridStats, type ChildProfile } from '../lib/storage';
import { MultiplicationGrid } from './MultiplicationGrid';

interface BonusVaultProps {
  profile: ChildProfile;
}

type BonusTab = 'rapor' | 'panduan' | 'kartu' | 'cerita';

export const BonusVault: React.FC<BonusVaultProps> = ({ profile }) => {
  const [tab, setTab] = useState<BonusTab>('rapor');
  const [gradeFilter, setGradeFilter] = useState<number | 'all'>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const stats = getGridStats(profile.currentGrid);
  const day0Stats = getGridStats(profile.day0Grid);
  const gradeInfo = GRADES.find((g) => g.grade === profile.grade) ?? GRADES[3];

  const filteredProblems =
    gradeFilter === 'all'
      ? WORD_PROBLEMS
      : WORD_PROBLEMS.filter((wp) => wp.grade === gradeFilter);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="no-print flex flex-wrap gap-2">
        {[
          { id: 'rapor' as const, label: 'Bonus 1: Rapor & Sertifikat', icon: Award },
          { id: 'panduan' as const, label: 'Bonus 2: Panduan Ortu', icon: HeartHandshake },
          { id: 'kartu' as const, label: 'Bonus 3: 12 Kartu Trik Cepat', icon: Layers },
          { id: 'cerita' as const, label: 'Bonus 4: Bank Soal Cerita', icon: FileText },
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

      {/* BONUS 1: RAPOR PROGRES & SERTIFIKAT */}
      {tab === 'rapor' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Rapor Progres untuk Orang Tua & Guru
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                  Laporan Kelancaran Perkalian — {profile.name} (Kelas {profile.grade})
                </h3>
                <p className="text-sm text-slate-500 mt-1">{gradeInfo.schoolRelevance}</p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print tactile-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Cetak Rapor & Sertifikat
              </button>
            </div>

            {/* Day 0 vs Current Side-by-Side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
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

            {/* Printable Certificate Preview */}
            <div className="print-break-inside-avoid relative overflow-hidden rounded-3xl border-2 border-slate-900 bg-gradient-to-br from-white via-blue-50/30 to-slate-50 p-7 sm:p-10 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold uppercase tracking-widest mb-4">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                KidStack by FlowStack · Sertifikat Progres
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Diberikan dengan bangga kepada
              </p>
              <h4 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight my-2">
                {profile.name}
              </h4>
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Siswa Kelas {profile.grade} SD yang telah berlatih rutin dalam Program 30 Hari Otomatisasi Perkalian 1–10 dengan capaian{' '}
                <strong className="text-slate-900 font-math">{stats.lancar} fakta lancar (≤3 detik)</strong> dan{' '}
                <strong className="text-slate-900 font-math">{profile.tamedMonsters.length} Bos Angka</strong> berhasil ditaklukkan.
              </p>
              <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-center gap-8 text-xs text-slate-500">
                <div>
                  <div className="font-bold text-slate-900">Kurikulum 15 Fakta Inti</div>
                  <div>KidStack Education · FlowStack</div>
                </div>
                <div>
                  <div className="font-bold text-slate-900">Status Sesi</div>
                  <div>{profile.completedDays.length} / 30 Hari Selesai</div>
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

      {/* BONUS 3: 12 KARTU JURUS SIAP CETAK */}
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
    </div>
  );
};
