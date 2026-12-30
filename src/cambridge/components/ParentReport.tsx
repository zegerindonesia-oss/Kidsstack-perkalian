import React from 'react';
import {
  Award,
  Download,
  Flame,
  Printer,
  CheckCircle2,
  BarChart3,
  Star,
  BookOpen,
} from 'lucide-react';
import { CAMBRIDGE_MODULES, STAGES, STRANDS, TOTAL_MODULES, type StrandId } from '../data/curriculum';
import type { ChildProfile } from '../lib/storage';

interface ParentReportProps {
  profile: ChildProfile;
  parentName: string;
}

export const ParentReport: React.FC<ParentReportProps> = ({ profile, parentName }) => {
  const masteredIds = Object.entries(profile.moduleProgress)
    .filter(([, p]) => p.stars >= 1)
    .map(([id]) => id);
  const totalStars = Object.values(profile.moduleProgress).reduce((acc, p) => acc + p.stars, 0);
  const accuracy =
    profile.totalAnswered > 0
      ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100)
      : 0;

  // Build 7-day bar chart data
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = d.toLocaleDateString('id-ID', { weekday: 'short' });
    const found = profile.dailyActivity.find((a) => a.date === iso);
    return {
      iso,
      label,
      questions: found?.questionsAnswered ?? 0,
      minutes: found?.minutesSpent ?? 0,
    };
  });

  const maxQ = Math.max(10, ...last7Days.map((d) => d.questions));

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progres-cambridge-${profile.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const certSerial = `CB-FS-${profile.stage}-${profile.id.slice(-4).toUpperCase()}`;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
            Laporan Orang Tua · Pantau dalam 2 Menit
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Rapor Progres {profile.name}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Ekspor Backup JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-extrabold shadow-crimson cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak Rapor & Sertifikat
          </button>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Akurasi</div>
          <div className="font-math text-3xl font-extrabold text-emerald-600 mt-1">{accuracy}%</div>
          <div className="text-xs text-slate-500 mt-0.5">{profile.totalCorrect}/{profile.totalAnswered} soal benar</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Modul Dikuasai</div>
          <div className="font-math text-3xl font-extrabold text-red-700 mt-1">
            {masteredIds.length}
            <span className="text-base text-slate-400 font-bold">/{TOTAL_MODULES}</span>
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Kerangka EY – Stage 6</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Bintang</div>
          <div className="font-math text-3xl font-extrabold text-amber-500 mt-1 flex items-center gap-1.5">
            <Star className="w-6 h-6 fill-amber-400 text-amber-400" /> {totalStars}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Target 3 bintang/modul</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Streak Harian</div>
          <div className="font-math text-3xl font-extrabold text-slate-900 mt-1 flex items-center gap-1.5">
            <Flame className="w-6 h-6 text-red-600" /> {profile.streakDays} hr
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Konsisten 15–20 mnt/hari</div>
        </div>
      </div>

      {/* 7-Day Activity & Strand Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-red-700" /> Aktivitas 7 Hari Terakhir
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">Jumlah soal/hari</span>
          </div>
          <div className="h-40 flex items-end justify-between gap-2 pt-4">
            {last7Days.map((d) => {
              const pct = Math.max(8, Math.round((d.questions / maxQ) * 100));
              return (
                <div key={d.iso} className="flex-1 flex flex-col items-center gap-2">
                  <span className="font-math text-[11px] font-bold text-slate-600">{d.questions}</span>
                  <div className="w-full max-w-[34px] h-24 bg-slate-100 rounded-xl flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-t-xl transition-all ${
                        d.questions > 0 ? 'bg-red-700' : 'bg-slate-200'
                      }`}
                      style={{ height: `${d.questions > 0 ? pct : 10}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-red-700" /> Penguasaan 3 Cabang Materi Cambridge
          </h3>
          <div className="space-y-3.5">
            {(['number', 'geometry', 'statistics'] as StrandId[]).map((sid) => {
              const info = STRANDS[sid];
              const mods = CAMBRIDGE_MODULES.filter((m) => m.strand === sid);
              const doneCount = mods.filter((m) => (profile.moduleProgress[m.id]?.stars ?? 0) >= 1).length;
              const pct = Math.round((doneCount / mods.length) * 100);
              return (
                <div key={sid} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-800">{info.name} ({info.englishName})</span>
                    <span className="font-math text-red-700">
                      {doneCount}/{mods.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-red-700 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FAF9F7] border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-900">Saran Pendampingan:</strong> Ajak {profile.name} menyelesaikan 1 modul per hari secara berurutan pada Stage aktif ({profile.stage}), lalu rayakan setiap 3 bintang!
          </div>
        </div>
      </div>

      {/* Stage Coverage Summary */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
        <h3 className="font-extrabold text-slate-900 text-sm">Peta Penguasaan Per Stage (EY – Stage 6)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {STAGES.map((st) => {
            const mods = CAMBRIDGE_MODULES.filter((m) => m.stage === st.id);
            const doneCount = mods.filter((m) => (profile.moduleProgress[m.id]?.stars ?? 0) >= 1).length;
            const isActive = profile.stage === st.id;
            return (
              <div
                key={st.id}
                className={`p-3 rounded-2xl border text-center ${
                  isActive
                    ? 'bg-red-50 border-red-300'
                    : 'bg-[#FAF9F7] border-slate-200'
                }`}
              >
                <div className="font-math text-xs font-extrabold text-red-700">{st.id}</div>
                <div className="text-[11px] font-bold text-slate-600 mt-0.5">{st.ageRange}</div>
                <div className="font-math text-lg font-extrabold text-slate-900 mt-1">
                  {doneCount}/{mods.length}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Printable Official Certificate */}
      <div className="print-break-inside-avoid bg-white rounded-3xl border-4 border-double border-red-700/80 p-8 sm:p-10 text-center space-y-5 shadow-elevated">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-extrabold uppercase tracking-widest">
          <Award className="w-4 h-4" /> Sertifikat Pencapaian Resmi
        </div>

        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Cambridge Math by FlowStack · cambridge.flowstack
          </div>
          <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {profile.name}
          </h3>
          <p className="text-sm text-slate-600">
            Putra/Putri dari <strong className="text-slate-900">{parentName || 'Ayah & Bunda'}</strong> · Level Aktif: <strong>{profile.stage}</strong>
          </p>
        </div>

        <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
          Telah menunjukkan dedikasi luar biasa dalam mempelajari kerangka Matematika Primer standar Cambridge dengan capaian <strong className="text-slate-900">{masteredIds.length} modul dikuasai</strong>, <strong className="text-slate-900">{totalStars} bintang</strong>, dan akurasi rata-rata <strong className="text-emerald-700">{accuracy}%</strong>.
        </p>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> Terverifikasi FlowStack Education
          </span>
          <span className="font-math font-bold text-slate-700">No. Seri: {certSerial}</span>
        </div>
      </div>
    </div>
  );
};
