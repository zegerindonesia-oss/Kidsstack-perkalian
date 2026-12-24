import React, { useState } from 'react';
import { User, Users, GraduationCap, Target, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { OnboardingTrio } from './MonsterArtwork';

interface OnboardingScreenProps {
  initialParentName?: string;
  initialChildName?: string;
  initialGrade?: number;
  userEmail?: string | null;
  onComplete: (data: {
    parentName: string;
    childName: string;
    grade: number;
    age: number;
    goal: string;
    avatarColor: string;
  }) => void;
}

const GOALS = [
  'Hafal perkalian 1–10 tanpa hitung jari',
  'Lancar PR pembagian, pecahan & KPK/FPB',
  'Persiapan ujian sekolah & TKA kelas 6',
  'Membangun rutinitas belajar 10 menit tanpa drama',
];

const COLORS = [
  { hex: '#2563EB', label: 'Biru' },
  { hex: '#10B981', label: 'Hijau' },
  { hex: '#F59E0B', label: 'Kuning' },
  { hex: '#F43F5E', label: 'Merah' },
  { hex: '#6366F1', label: 'Indigo' },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  initialParentName = '',
  initialChildName = '',
  initialGrade = 4,
  userEmail,
  onComplete,
}) => {
  const [parentName, setParentName] = useState<string>(initialParentName);
  const [childName, setChildName] = useState<string>(initialChildName === 'Raka' ? '' : initialChildName);
  const [grade, setGrade] = useState<number>(initialGrade >= 1 && initialGrade <= 6 ? initialGrade : 4);
  const [age, setAge] = useState<number>(Math.max(6, initialGrade + 6));
  const [goal, setGoal] = useState<string>(GOALS[0]);
  const [avatarColor, setAvatarColor] = useState<string>('#2563EB');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentName.trim() || !childName.trim()) return;
    onComplete({
      parentName: parentName.trim(),
      childName: childName.trim(),
      grade,
      age,
      goal,
      avatarColor,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-6 sm:p-9">
        <div className="text-center mb-6">
          <OnboardingTrio />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mt-2 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Selamat Datang di KidStack by FlowStack
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Lengkapi Profil Orang Tua & Anak
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Data ini dipakai untuk mempersonalisasi Peta 10×10, Rapor Guru, dan Sertifikat Kelulusan anak Anda.
          </p>
          {userEmail && (
            <div className="mt-2 text-xs font-semibold text-slate-400">
              Masuk sebagai: {userEmail}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Nama Orang Tua */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Nama Orang Tua / Pendamping
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                maxLength={40}
                placeholder="Contoh: Bunda Ayu / Ayah Budi"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Nama Anak & Usia */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Panggilan Anak (Profil Utama)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={28}
                  placeholder="Contoh: Nadia atau Raka"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Usia Anak (Tahun)
              </label>
              <input
                type="number"
                required
                min={5}
                max={14}
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 font-math focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Kelas SD */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
              <GraduationCap className="w-4 h-4 text-blue-600" /> Kelas SD Saat Ini
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGrade(g);
                    setAge(g + 6);
                  }}
                  className={`tactile-btn py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    grade === g
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  Kelas {g}
                </button>
              ))}
            </div>
          </div>

          {/* Target Belajar */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
              <Target className="w-4 h-4 text-blue-600" /> Target Utama 30 Hari ke Depan
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {GOALS.map((g) => {
                const active = goal === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`tactile-btn p-3 rounded-xl border text-left text-xs font-semibold flex items-start gap-2 cursor-pointer ${
                      active
                        ? 'bg-blue-50 border-blue-500 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        active ? 'text-blue-600' : 'text-slate-300'
                      }`}
                    />
                    <span>{g}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Warna Avatar */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-slate-700">Warna Profil Anak</span>
            <div className="flex items-center gap-2">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setAvatarColor(c.hex)}
                  aria-label={c.label}
                  className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                    avatarColor === c.hex ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="tactile-btn w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer"
          >
            Simpan Profil & Mulai Hari ke-1 <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[11px] text-center text-slate-400">
            Anda bisa menambah hingga 3 profil anak di dalam dashboard kapan saja.
          </p>
        </form>
      </div>
    </div>
  );
};
