import React, { useState } from 'react';
import { Calculator, Languages, Layers, CheckCircle2, Sparkles, Lock } from 'lucide-react';
import { ColumnMathLab } from './ColumnMathLab';
import { EnglishKidsStudio } from './EnglishKidsStudio';
import { MERDEKA_PHASES } from '../data/englishData';
import { hasModule, type ModuleKey } from '../../lib/modules';
import type { OfferKey } from '../../lib/offers';

interface StudioHubProps {
  childName: string;
  childGrade: number;
  parentName?: string;
  unlockedModules?: ModuleKey[];
  onOpenCheckout?: (offer: OfferKey) => void;
}

export const StudioHub: React.FC<StudioHubProps> = ({
  childName,
  childGrade,
  unlockedModules = [],
  onOpenCheckout,
}) => {
  const canBersusun = hasModule(unlockedModules, 'hitung_bersusun');
  const canEnglish = hasModule(unlockedModules, 'english');
  const canMerdeka = hasModule(unlockedModules, 'merdeka');
  const [subTab, setSubTab] = useState<'duel' | 'column' | 'english' | 'merdeka'>(
    canBersusun ? 'column' : canEnglish ? 'english' : 'merdeka'
  );
  const [phaseId, setPhaseId] = useState<string>(
    childGrade <= 2 ? 'fase-a' : childGrade <= 4 ? 'fase-b' : 'fase-c'
  );

  const activePhase = MERDEKA_PHASES.find((p) => p.id === phaseId) ?? MERDEKA_PHASES[1];

  return (
    <div className="space-y-6">
      {/* Sub-Navigation (Apple Liquid Glass) */}
      <div className="no-print liquid-glass rounded-3xl p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'column' as const, label: 'Hitung Bersusun & Worksheet A4', icon: Calculator, locked: !canBersusun, offer: 'upsell' as const },
            { id: 'english' as const, label: 'English Kids (12 Tema)', icon: Languages, locked: !canEnglish, offer: 'upsell' as const },
            { id: 'merdeka' as const, label: '24 Topik Merdeka (Fase A–C)', icon: Layers, locked: !canMerdeka, offer: 'upsell' as const },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => (t.locked ? onOpenCheckout?.(t.offer) : setSubTab(t.id))}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
                {t.locked && <Lock className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>

        <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5" /> Modul 3 · Hitung Bersusun &amp; English
        </span>
      </div>

      {subTab === 'column' && canBersusun && <ColumnMathLab childName={childName} />}
      {subTab === 'english' && canEnglish && <EnglishKidsStudio childName={childName} />}

      {subTab === 'merdeka' && canMerdeka && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8 space-y-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Selaras Capaian Pembelajaran Kurikulum Merdeka (Kelas 1–6 SD)
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
              24 Topik Matematika SD (Fase A, B &amp; C)
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Panduan materi terstruktur agar orang tua tahu persis topik apa yang dipelajari anak di sekolah, lengkap dengan latihan hitung bersusun &amp; modul Cambridge.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {MERDEKA_PHASES.map((ph) => (
              <button
                key={ph.id}
                type="button"
                onClick={() => setPhaseId(ph.id)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  phaseId === ph.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {ph.label} ({ph.count} Topik)
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activePhase.topics.map((topic, i) => (
              <div
                key={topic.title}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:border-indigo-300 hover:bg-white transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-math text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-700">
                      Topik #{i + 1}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  </div>
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                    {topic.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{topic.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => (canBersusun ? setSubTab('column') : onOpenCheckout?.('upsell'))}
                  className="text-xs font-extrabold text-indigo-600 hover:text-indigo-700 text-left cursor-pointer"
                >
                  Latihan Hitung Bersusun →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
