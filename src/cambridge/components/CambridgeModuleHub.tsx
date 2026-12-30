import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Gamepad2,
  FileText,
  BarChart3,
  Star,
  Flame,
  Play,
  CheckCircle2,
  Volume2,
  GraduationCap,
} from 'lucide-react';
import {
  CAMBRIDGE_MODULES,
  STAGES,
  STRANDS,
  TOTAL_MODULES,
  type CambridgeModule,
  type StageId,
  type StrandId,
} from '../data/curriculum';
import {
  recordActivity,
  type ChildProfile as CambridgeChildProfile,
  type TtsSpeed,
} from '../lib/storage';
import { ModulePlayer } from './ModulePlayer';
import { GameArena } from './GameArena';
import { BonusVault } from './BonusVault';
import { ParentReport } from './ParentReport';

interface CambridgeModuleHubProps {
  profile: CambridgeChildProfile;
  parentName: string;
  onUpdateProfile: (updater: (p: CambridgeChildProfile) => CambridgeChildProfile) => void;
}

export const CambridgeModuleHub: React.FC<CambridgeModuleHubProps> = ({
  profile,
  parentName,
  onUpdateProfile,
}) => {
  const [subTab, setSubTab] = useState<'modules' | 'games' | 'bonuses' | 'report'>('modules');
  const [selectedStage, setSelectedStage] = useState<StageId>(profile.stage);
  const [strandFilter, setStrandFilter] = useState<StrandId | 'all'>('all');
  const [playingModule, setPlayingModule] = useState<CambridgeModule | null>(null);

  const stageModules = useMemo(() => {
    return CAMBRIDGE_MODULES.filter(
      (m) => m.stage === selectedStage && (strandFilter === 'all' || m.strand === strandFilter)
    );
  }, [selectedStage, strandFilter]);

  const stageMeta = STAGES.find((s) => s.id === selectedStage) ?? STAGES[0];
  const totalMastered = Object.values(profile.moduleProgress).filter((m) => m.stars >= 1).length;
  const totalStars = Object.values(profile.moduleProgress).reduce((a, b) => a + b.stars, 0);

  const handleCompleteModule = (res: {
    moduleId: string;
    stars: 1 | 2 | 3;
    accuracy: number;
    correctCount: number;
    totalCount: number;
    minutesSpent: number;
  }) => {
    onUpdateProfile((p) => {
      const prevMod = p.moduleProgress[res.moduleId];
      const nextStars = Math.max(prevMod?.stars ?? 0, res.stars) as 0 | 1 | 2 | 3;
      const nextBest = Math.max(prevMod?.bestAccuracy ?? 0, res.accuracy);
      const withAct = recordActivity(p, res.totalCount, res.correctCount, res.minutesSpent);
      return {
        ...withAct,
        moduleProgress: {
          ...withAct.moduleProgress,
          [res.moduleId]: {
            stars: nextStars,
            bestAccuracy: nextBest,
            attempts: (prevMod?.attempts ?? 0) + 1,
            completedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  if (playingModule) {
    return (
      <ModulePlayer
        module={playingModule}
        childName={profile.name}
        ttsSpeed={profile.ttsSpeed}
        onChangeTtsSpeed={(sp: TtsSpeed) => onUpdateProfile((p) => ({ ...p, ttsSpeed: sp }))}
        onComplete={handleCompleteModule}
        onClose={() => setPlayingModule(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub-Navigation Bar for Cambridge Curriculum */}
      <div className="no-print bg-white rounded-2xl border border-slate-200 p-2 shadow-2xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'modules', label: `Modul Cambridge (${TOTAL_MODULES})`, icon: BookOpen },
            { id: 'games', label: 'Arena Main (6 Game)', icon: Gamepad2 },
            { id: 'bonuses', label: 'Worksheet A4 & Ebook', icon: FileText },
            { id: 'report', label: 'Rapor & Sertifikat Cambridge', icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-red-700 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </div>

        <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-extrabold">
          <GraduationCap className="w-3.5 h-3.5" /> Cambridge Primary Math (EY – Stage 6)
        </span>
      </div>

      {subTab === 'modules' && (
        <div className="space-y-6">
          {/* Hero Greeting Banner */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-elevated">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-red-700 flex items-center justify-center text-3xl shrink-0 shadow-lg shadow-red-700/30">
                {profile.avatarEmoji}
              </div>
              <div>
                <div className="text-xs font-bold text-red-300 uppercase tracking-wider">
                  Kurikulum Cambridge · {profile.name} (Usia {profile.age} Thn)
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-0.5">
                  Siap kumpulkan 3 bintang Cambridge hari ini?
                </h2>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400" /> {totalStars} Bintang
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-red-300">
                    <Flame className="w-3.5 h-3.5" /> {profile.streakDays} Hari Streak
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {totalMastered}/{TOTAL_MODULES} Modul Tuntas
                  </span>
                </div>
              </div>
            </div>

            {/* Audio Speed Control */}
            <div className="bg-white/10 border border-white/15 rounded-2xl p-3 flex items-center gap-2 self-start md:self-center">
              <Volume2 className="w-4 h-4 text-red-300 shrink-0" />
              <span className="text-xs font-bold text-slate-200 mr-1">Suara:</span>
              {(['slow', 'normal', 'fast'] as TtsSpeed[]).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => onUpdateProfile((p) => ({ ...p, ttsSpeed: sp }))}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    profile.ttsSpeed === sp
                      ? 'bg-red-700 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {sp === 'slow' ? 'Pelan' : sp === 'normal' ? 'Sedang' : 'Cepat'}
                </button>
              ))}
            </div>
          </div>

          {/* 7-Stage Selector Strip */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
              Pilih Level Cambridge Primary (Early Years – Stage 6)
            </h3>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {STAGES.map((st) => {
                const isSel = selectedStage === st.id;
                const countInStage = CAMBRIDGE_MODULES.filter((m) => m.stage === st.id).length;
                const doneInStage = CAMBRIDGE_MODULES.filter(
                  (m) => m.stage === st.id && (profile.moduleProgress[m.id]?.stars ?? 0) >= 1
                ).length;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setSelectedStage(st.id);
                      onUpdateProfile((p) => ({ ...p, stage: st.id }));
                    }}
                    className={`tactile-btn shrink-0 px-4 py-3 rounded-2xl border-2 text-left cursor-pointer transition-all ${
                      isSel
                        ? 'bg-red-700 border-red-700 text-white shadow-md shadow-red-700/25'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-red-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-math font-extrabold text-sm">{st.shortLabel}</span>
                      <span
                        className={`font-math text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          isSel ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {doneInStage}/{countInStage}
                      </span>
                    </div>
                    <div className={`text-[11px] mt-0.5 ${isSel ? 'text-red-100' : 'text-slate-500'}`}>
                      {st.ageRange}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stage Header + Strand Filter */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold text-red-700 uppercase tracking-wider">
                {stageMeta.gradeLabel} · Usia {stageMeta.ageRange}
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">{stageMeta.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">{stageMeta.tagline}</p>
            </div>

            <div className="flex flex-wrap gap-1.5 shrink-0">
              {(['all', 'number', 'geometry', 'statistics'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStrandFilter(f)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border ${
                    strandFilter === f
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {f === 'all' ? 'Semua Cabang' : STRANDS[f].name}
                </button>
              ))}
            </div>
          </div>

          {/* Modules Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stageModules.map((mod) => {
              const prog = profile.moduleProgress[mod.id];
              const stars = prog?.stars ?? 0;
              const strandInfo = STRANDS[mod.strand];
              return (
                <div
                  key={mod.id}
                  className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-card hover:border-red-300 hover:shadow-elevated transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-math text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-slate-900 text-white">
                        {mod.code}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <span
                        className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md border mb-1.5 ${strandInfo.bgClass} ${strandInfo.colorClass} ${strandInfo.borderClass}`}
                      >
                        {strandInfo.name}
                      </span>
                      <h4 className="font-extrabold text-slate-900 text-base leading-snug">
                        {mod.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">{mod.englishTitle}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPlayingModule(mod)}
                    className={`tactile-btn w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                      stars >= 1
                        ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-red-700 hover:bg-red-800 text-white shadow-xs'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {stars >= 1 ? `Ulangi (Akurasi ${prog?.bestAccuracy}%)` : 'Mulai Modul'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'games' && (
        <GameArena
          highScores={profile.gameHighScores}
          onRecordScore={(gameId, score) => {
            onUpdateProfile((p) => {
              const withAct = recordActivity(p, 5, 4, 3);
              return {
                ...withAct,
                gameHighScores: {
                  ...withAct.gameHighScores,
                  [gameId]: Math.max(withAct.gameHighScores[gameId] ?? 0, score),
                },
              };
            });
          }}
        />
      )}

      {subTab === 'bonuses' && (
        <BonusVault childName={profile.name} defaultStage={profile.stage} />
      )}

      {subTab === 'report' && (
        <ParentReport profile={profile} parentName={parentName} />
      )}
    </div>
  );
};
