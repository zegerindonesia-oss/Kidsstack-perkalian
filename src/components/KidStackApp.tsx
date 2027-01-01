import React, { useState } from 'react';
import {
  Map,
  Grid3X3,
  BookOpen,
  Play,
  Sparkles,
  Users,
  Plus,
  Flame,
  Trophy,
  CheckCircle2,
  Volume2,
  VolumeX,
  ArrowLeft,
  ShieldCheck,
  LogOut,
  Pencil,
  Trash2,
  GraduationCap,
  Calculator,
  Headphones,
  ArrowRight,
  Target,
  LayoutGrid,
  Lock,
} from 'lucide-react';
import { ISLAND_MODULES, CORE_15_FACTS, getFactKey, type IslandModule } from '../data/curriculum';
import {
  createDefaultProfile,
  getCambridgeProfile,
  getGridStats,
  todayISO,
  type ChildProfile,
  type KidStackStore,
  type MasteryGrid,
} from '../lib/storage';
import { MultiplicationGrid } from './MultiplicationGrid';
import { DailySessionPlayer } from './DailySessionPlayer';
import { BonusVault } from './BonusVault';
import { CambridgeModuleHub } from '../cambridge/components/CambridgeModuleHub';
import { StudioHub } from '../studio/components/StudioHub';
import { sound } from '../lib/sound';
import { hasModule, type ModuleKey } from '../lib/modules';
import type { OfferKey } from '../lib/offers';
import { DuelMathGame } from '../studio/components/DuelMathGame';

interface KidStackAppProps {
  store: KidStackStore;
  onUpdateStore: (next: KidStackStore) => void;
  userEmail?: string | null;
  unlockedModules?: ModuleKey[];
  onOpenCheckout?: (offer: OfferKey) => void;
  onSignOut?: () => void;
  onBackToLanding: () => void;
}

type AppTab = 'home' | 'journey' | 'map' | 'duel' | 'cambridge' | 'studio' | 'flashcard' | 'bonus';

const AVATAR_COLORS = ['#2563EB', '#10B981', '#F59E0B'];

export const KidStackApp: React.FC<KidStackAppProps> = ({
  store,
  onUpdateStore,
  userEmail,
  unlockedModules = [],
  onOpenCheckout,
  onSignOut,
  onBackToLanding,
}) => {
  const canPerkalian = hasModule(unlockedModules, 'perkalian');
  const canBersusun = hasModule(unlockedModules, 'hitung_bersusun');
  const canCambridge = hasModule(unlockedModules, 'cambridge');
  const canEnglish = hasModule(unlockedModules, 'english') || hasModule(unlockedModules, 'merdeka');
  const canFlashcard = hasModule(unlockedModules, 'flashcard');
  const canBonus = hasModule(unlockedModules, 'bonus');

  const openLocked = (offer: OfferKey) => {
    onOpenCheckout?.(offer);
  };
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [muted, setMuted] = useState<boolean>(sound.isMuted());
  const [activeSession, setActiveSession] = useState<{
    island: IslandModule;
    day: number;
    mode: 'daily' | 'bonus';
  } | null>(null);

  // Add / Edit child modal
  const [showAddChild, setShowAddChild] = useState<boolean>(false);
  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [newName, setNewName] = useState<string>('');
  const [newGrade, setNewGrade] = useState<number>(4);
  const [newAge, setNewAge] = useState<number>(9);
  const [profileNotice, setProfileNotice] = useState<string>('');

  const activeProfile: ChildProfile =
    store.profiles.find((p) => p.id === store.activeProfileId) ?? store.profiles[0];

  const cambridgeProfile = getCambridgeProfile(activeProfile);
  const cambridgeStars = Object.values(cambridgeProfile.moduleProgress).reduce(
    (sum, m) => sum + m.stars,
    0
  );
  const cambridgeDone = Object.values(cambridgeProfile.moduleProgress).filter(
    (m) => m.stars >= 1
  ).length;

  const stats = getGridStats(activeProfile.currentGrid);
  const coreLancar = CORE_15_FACTS.filter(
    ([a, b]) => activeProfile.currentGrid[getFactKey(a, b)]?.status === 'lancar'
  ).length;

  const currentIsland =
    ISLAND_MODULES.find(
      (m) => activeProfile.currentDay >= m.dayStart && activeProfile.currentDay <= m.dayEnd
    ) ?? ISLAND_MODULES[0];

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
  };

  const handleSelectProfile = (id: string) => {
    const found = store.profiles.find((p) => p.id === id);
    onUpdateStore({ ...store, activeProfileId: id });
    if (found) {
      setProfileNotice(`Beralih ke profil ${found.name} (Kelas ${found.grade})`);
      window.setTimeout(() => setProfileNotice(''), 2400);
    }
  };

  const openAddModal = () => {
    setEditingChildId(null);
    setNewName('');
    setNewGrade(4);
    setNewAge(9);
    setShowAddChild(true);
  };

  const openEditModal = () => {
    setEditingChildId(activeProfile.id);
    setNewName(activeProfile.name);
    setNewGrade(activeProfile.grade);
    setNewAge(activeProfile.age ?? activeProfile.grade + 5);
    setShowAddChild(true);
  };

  const handleSaveChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    if (editingChildId) {
      const updated = store.profiles.map((p) =>
        p.id === editingChildId
          ? { ...p, name: newName.trim(), grade: newGrade, age: newAge }
          : p
      );
      onUpdateStore({ ...store, profiles: updated });
      setProfileNotice(`Profil ${newName.trim()} berhasil diperbarui!`);
    } else {
      if (store.profiles.length >= 3) return;
      const color = AVATAR_COLORS[store.profiles.length % AVATAR_COLORS.length];
      const created = createDefaultProfile(newName.trim(), newGrade, color, newAge);
      onUpdateStore({
        ...store,
        profiles: [...store.profiles, created],
        activeProfileId: created.id,
      });
      setProfileNotice(`Profil anak baru "${created.name}" aktif! Peta 10×10 & Sertifikatnya terpisah.`);
    }

    setNewName('');
    setEditingChildId(null);
    setShowAddChild(false);
    window.setTimeout(() => setProfileNotice(''), 3200);
  };

  const handleDeleteActiveChild = () => {
    if (store.profiles.length <= 1) return;
    const remaining = store.profiles.filter((p) => p.id !== activeProfile.id);
    onUpdateStore({
      ...store,
      profiles: remaining,
      activeProfileId: remaining[0].id,
    });
    setEditingChildId(null);
    setShowAddChild(false);
    setProfileNotice(`Profil dihapus. Beralih ke ${remaining[0].name}.`);
    window.setTimeout(() => setProfileNotice(''), 2800);
  };

  const handleSessionComplete = (updatedGrid: MasteryGrid, tamedBoss: boolean) => {
    if (!activeSession) return;
    const today = todayISO();

    const updatedProfiles = store.profiles.map((p) => {
      if (p.id !== activeProfile.id) return p;

      const isFirstSnapshot = p.completedDays.length === 0 && getGridStats(p.day0Grid).tested === 0;
      const nextCompleted =
        activeSession.mode === 'daily' && !p.completedDays.includes(activeSession.day)
          ? [...p.completedDays, activeSession.day]
          : p.completedDays;

      const nextDay =
        activeSession.mode === 'daily'
          ? Math.min(30, Math.max(p.currentDay, activeSession.day + 1))
          : p.currentDay;

      const nextMonsters =
        tamedBoss && !p.tamedMonsters.includes(activeSession.island.bossName)
          ? [...p.tamedMonsters, activeSession.island.bossName]
          : p.tamedMonsters;

      const streakInc = p.lastPlayedDate === today ? p.streakDays : p.streakDays + 1;

      return {
        ...p,
        currentDay: nextDay,
        completedDays: nextCompleted,
        streakDays: streakInc,
        lastPlayedDate: today,
        day0Grid: isFirstSnapshot ? updatedGrid : p.day0Grid,
        currentGrid: updatedGrid,
        tamedMonsters: nextMonsters,
        bonusRoundsCompleted:
          activeSession.mode === 'bonus' ? p.bonusRoundsCompleted + 1 : p.bonusRoundsCompleted,
      };
    });

    onUpdateStore({ ...store, profiles: updatedProfiles });
    setActiveSession(null);
    setActiveTab('map');
  };

  return (
    <div className="min-h-screen liquid-canvas pb-16">
      {/* Top App Bar (Apple Liquid Glass) */}
      <header className="no-print sticky top-0 z-30 bg-white/70 backdrop-blur-2xl border-b border-white/80 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToLanding}
              className="tactile-btn p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              title="Kembali ke halaman produk"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/favicon.svg"
                alt="KidStack Logo"
                className="w-9 h-9 rounded-xl shadow-xs shrink-0"
              />
              <div className="leading-tight min-w-0">
                <div className="font-extrabold text-slate-900 tracking-tight text-sm sm:text-base flex items-center gap-1.5">
                  KidStack
                  <span className="hidden xs:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80 border border-slate-200/80 text-slate-600">
                    by FlowStack
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 hidden sm:block truncate">
                  {store.parentName ? `Halo, ${store.parentName} · ` : ''}Perkalian · Duel Ibu vs Anak
                </div>
              </div>
            </div>
          </div>

          {/* Multi-child Profile Switcher (Desktop inline; Mobile shown inside glass card below for clean spacing) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl">
              {store.profiles.map((p) => {
                const isSel = p.id === activeProfile.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProfile(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSel
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: p.avatarColor }}
                    />
                    <span className="max-w-[72px] truncate">{p.name}</span>
                  </button>
                );
              })}
              {store.profiles.length < 3 && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-white transition-colors cursor-pointer"
                  title="Tambah profil anak (maks 3)"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={toggleMute}
              className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
              title={muted ? 'Nyalakan suara' : 'Matikan suara'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
            </button>

            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="tactile-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
                title={`Keluar (${userEmail ?? ''})`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Active Child Banner + Quick Edit (1 Shared Profile for All Modules) */}
        {!activeSession && (
          <div className="no-print mb-6 px-4 sm:px-5 py-3.5 rounded-3xl liquid-glass flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="w-9 h-9 rounded-xl text-white font-extrabold text-sm flex items-center justify-center shrink-0"
                style={{ backgroundColor: activeProfile.avatarColor }}
              >
                {activeProfile.name.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <div className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  Profil Aktif: {activeProfile.name}
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                    Kelas {activeProfile.grade} SD
                  </span>
                </div>
                <div className="text-xs text-slate-500">
                  {profileNotice ? (
                    <span className="text-emerald-600 font-bold">{profileNotice}</span>
                  ) : (
                    <span>
                      1 Profil untuk semua modul · Hari ke-{activeProfile.currentDay} Perkalian · Stage {cambridgeProfile.stage} Cambridge
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openEditModal}
                className="tactile-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit Profil
              </button>
              {store.profiles.length < 3 && (
                <button
                  type="button"
                  onClick={openAddModal}
                  className="tactile-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold cursor-pointer min-h-[38px]"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Anak ({store.profiles.length}/3)
                </button>
              )}
            </div>

            {/* Mobile-only Child Switcher Pills */}
            {store.profiles.length > 1 && (
              <div className="w-full sm:hidden flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-200/70">
                {store.profiles.map((p) => {
                  const isSel = p.id === activeProfile.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectProfile(p.id)}
                      className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        isSel
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-white/80 text-slate-600 border border-slate-200'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: p.avatarColor }}
                      />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeSession ? (
          <DailySessionPlayer
            island={activeSession.island}
            dayNumber={activeSession.day}
            mode={activeSession.mode}
            initialGrid={activeProfile.currentGrid}
            onComplete={handleSessionComplete}
            onExit={() => setActiveSession(null)}
          />
        ) : activeTab === 'home' ? (
          /* APPLE CINEMA-POSTER LIQUID GLASS MODULE LAUNCHER (MOBILE-FIRST HOME) */
          <div className="space-y-6 sm:space-y-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 border border-white text-blue-700 text-xs font-extrabold shadow-2xs mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> Pilih modul yang sudah terbuka
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  Mau belajar modul apa hari ini, {activeProfile.name}?
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  1 profil <strong>{activeProfile.name} (Kelas {activeProfile.grade} SD)</strong> berlaku untuk semua modul. Sentuh poster modul di bawah untuk mulai.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="px-3.5 py-2 rounded-2xl liquid-glass flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Flame className="w-4 h-4 text-amber-500" /> {activeProfile.streakDays} hari streak
                </div>
                <div className="px-3.5 py-2 rounded-2xl liquid-glass flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Trophy className="w-4 h-4 text-emerald-500" />
                  <span className="font-math">{stats.lancar}/100</span>
                </div>
              </div>
            </div>

            {/* 4 Cinema-Poster Transparent Apple Liquid Glass Module Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {/* MODUL 1: CHALLENGE PERKALIAN 30 HARI */}
              <button
                type="button"
                onClick={() => (canPerkalian ? setActiveTab('journey') : openLocked('front'))}
                className="group relative rounded-[30px] sm:rounded-[34px] overflow-hidden text-left min-h-[420px] sm:min-h-[460px] flex flex-col justify-between border-2 border-white/90 shadow-elevated cursor-pointer transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.99]"
              >
                <img
                  src="/images/hero-mom-child.webp"
                  alt="Ibu dan anak belajar perkalian bersama"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                {!canPerkalian && (
                  <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950/70 text-white text-[11px] font-extrabold">
                    <Lock className="w-3.5 h-3.5" /> Terkunci
                  </div>
                )}
                {/* Soft bottom-only cinema gradient — TOP 55% stays 100% bright & clear so faces shine! */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 via-45% to-transparent" />

                {/* Top Floating Liquid Glass Badges */}
                <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/30 backdrop-blur-xl border border-white/50 text-white text-[11px] font-extrabold tracking-wide shadow-sm">
                    <Map className="w-3.5 h-3.5 text-sky-200" /> MODUL 1 · PERKALIAN
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-slate-950/35 backdrop-blur-xl border border-white/35 text-white font-math text-[11px] font-extrabold">
                    Hari {activeProfile.currentDay} · {stats.lancar}/100
                  </span>
                </div>

                {/* Bottom Ultra-Transparent Liquid Glass Strip */}
                <div className="relative z-10 p-4 sm:p-5">
                  <div className="rounded-3xl bg-white/14 backdrop-blur-md border border-white/35 p-4 space-y-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/35 backdrop-blur-md border border-white/30 text-white text-[11px] font-extrabold">
                      <Target className="w-3 h-3 shrink-0 text-amber-300" />
                      Goal: Refleks 0–100 di bawah 3 detik
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight drop-shadow-sm">
                      Challenge Perkalian 30 Hari
                    </h2>
                    <p className="text-xs text-white/90 leading-relaxed line-clamp-2 drop-shadow-xs">
                      100 tabel diringkas jadi 15 Fakta Inti, 6 Zona Misi (10 menit/hari) &amp; Peta 10×10 otomatis.
                    </p>
                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-sky-100">
                        10 Menit/Hari · 15 Fakta Inti
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-extrabold shadow-md transition-colors">
                        {canPerkalian ? 'Mulai Belajar' : 'Buka'} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => (canPerkalian ? setActiveTab('duel') : openLocked('front'))}
                className="group relative rounded-[30px] sm:rounded-[34px] overflow-hidden text-left min-h-[220px] flex flex-col justify-between border-2 border-white/90 shadow-elevated cursor-pointer bg-slate-900 text-white p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 text-[11px] font-extrabold">
                    DUEL IBU VS ANAK
                  </span>
                  {!canPerkalian && (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950/70 text-[11px] font-extrabold">
                      <Lock className="w-3.5 h-3.5" /> Terkunci
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-extrabold">Main bareng di satu layar</h2>
                  <p className="text-xs text-slate-300 mt-1">
                    HP di tengah meja, Bunda di satu sisi, anak di sisi lain, adu cepat jawab perkalian.
                  </p>
                  <span className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-extrabold">
                    {canPerkalian ? 'Main Duel' : 'Buka'} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>

              {/* MODUL 2: KURIKULUM CAMBRIDGE PRIMARY MATH */}
              <button
                type="button"
                onClick={() => (canCambridge ? setActiveTab('cambridge') : openLocked('upsell'))}
                className="group relative rounded-[30px] sm:rounded-[34px] overflow-hidden text-left min-h-[420px] sm:min-h-[460px] flex flex-col justify-between border-2 border-white/90 shadow-elevated cursor-pointer transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.99]"
              >
                <img
                  src="/images/module-cambridge.webp"
                  alt="Ibu dan anak belajar kurikulum Cambridge"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                {!canCambridge && (
                  <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950/70 text-white text-[11px] font-extrabold">
                    <Lock className="w-3.5 h-3.5" /> Terkunci
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 via-45% to-transparent" />

                <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/30 backdrop-blur-xl border border-white/50 text-white text-[11px] font-extrabold tracking-wide shadow-sm">
                    <GraduationCap className="w-3.5 h-3.5 text-rose-200" /> MODUL 2 · CAMBRIDGE
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-slate-950/35 backdrop-blur-xl border border-white/35 text-white font-math text-[11px] font-extrabold">
                    Stage {cambridgeProfile.stage} · ⭐ {cambridgeStars}
                  </span>
                </div>

                <div className="relative z-10 p-4 sm:p-5">
                  <div className="rounded-3xl bg-white/14 backdrop-blur-md border border-white/35 p-4 space-y-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/35 backdrop-blur-md border border-white/30 text-white text-[11px] font-extrabold">
                      <Target className="w-3 h-3 shrink-0 text-amber-300" />
                      Goal: Kuasai Number, Geometry &amp; Statistics
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight drop-shadow-sm">
                      Kurikulum Cambridge Primary (EY–S6)
                    </h2>
                    <p className="text-xs text-white/90 leading-relaxed line-clamp-2 drop-shadow-xs">
                      80+ modul standar internasional (TK–Kelas 6 SD), 6 Game Arena, Worksheet A4 &amp; Sertifikat.
                    </p>
                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-rose-100">
                        {cambridgeDone} Modul Tuntas · 6 Game
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-extrabold shadow-md transition-colors">
                        {canCambridge ? 'Buka Cambridge' : 'Buka'} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>

              {/* MODUL 3: KURIKULUM MERDEKA, HITUNG BERSUSUN & ENGLISH KIDS */}
              <button
                type="button"
                onClick={() =>
                  canBersusun || canEnglish ? setActiveTab('studio') : openLocked(canPerkalian ? 'bump' : 'upsell')
                }
                className="group relative rounded-[30px] sm:rounded-[34px] overflow-hidden text-left min-h-[420px] sm:min-h-[460px] flex flex-col justify-between border-2 border-white/90 shadow-elevated cursor-pointer transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.99]"
              >
                <img
                  src="/images/module-merdeka.webp"
                  alt="Ibu dan anak belajar hitung bersusun dan bahasa Inggris"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                {!(canBersusun || canEnglish) && (
                  <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950/70 text-white text-[11px] font-extrabold">
                    <Lock className="w-3.5 h-3.5" /> Terkunci
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 via-45% to-transparent" />

                <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/30 backdrop-blur-xl border border-white/50 text-white text-[11px] font-extrabold tracking-wide shadow-sm">
                    <Calculator className="w-3.5 h-3.5 text-indigo-200" /> MODUL 3 · MERDEKA &amp; ENGLISH
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-slate-950/35 backdrop-blur-xl border border-white/35 text-white font-math text-[11px] font-extrabold">
                    8 Game · 24 Topik
                  </span>
                </div>

                <div className="relative z-10 p-4 sm:p-5">
                  <div className="rounded-3xl bg-white/14 backdrop-blur-md border border-white/35 p-4 space-y-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/35 backdrop-blur-md border border-white/30 text-white text-[11px] font-extrabold">
                      <Target className="w-3 h-3 shrink-0 text-amber-300" />
                      Goal: Lancar Hitung Bersusun, Game &amp; English
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight drop-shadow-sm">
                      Hitung Bersusun, Merdeka &amp; English
                    </h2>
                    <p className="text-xs text-white/90 leading-relaxed line-clamp-2 drop-shadow-xs">
                      Lab Hitung Bersusun, 24 Topik Merdeka &amp; 12 Tema English. Duel Ibu vs Anak ada di modul Perkalian.
                    </p>
                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-indigo-100">
                        ⚔️ Duel Berdua · 🌧️ Hujan Angka
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-extrabold shadow-md transition-colors">
                        {canBersusun || canEnglish ? 'Buka Studio' : 'Buka'} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>

              {/* MODUL 4: 1.000 LISTENING FLASHCARD FOKUS ANAK */}
              <button
                type="button"
                onClick={() => (canFlashcard ? setActiveTab('flashcard') : openLocked('upsell'))}
                className="group relative rounded-[30px] sm:rounded-[34px] overflow-hidden text-left min-h-[420px] sm:min-h-[460px] flex flex-col justify-between border-2 border-white/90 shadow-elevated cursor-pointer transition-all duration-300 hover:-translate-y-1.5 active:scale-[0.99]"
              >
                <img
                  src="/images/module-flashcard.webp"
                  alt="Ibu dan anak berpelukan hangat bermain Listening Flashcard"
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-[center_42%] transition-transform duration-700 group-hover:scale-105"
                />
                {!canFlashcard && (
                  <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950/70 text-white text-[11px] font-extrabold">
                    <Lock className="w-3.5 h-3.5" /> Terkunci
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 via-45% to-transparent" />

                <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/30 backdrop-blur-xl border border-white/50 text-white text-[11px] font-extrabold tracking-wide shadow-sm">
                    <Headphones className="w-3.5 h-3.5 text-emerald-200" /> MODUL 4 · FOKUS ANAK
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-slate-950/35 backdrop-blur-xl border border-white/35 text-white font-math text-[11px] font-extrabold">
                    1.000 Kartu · 🔊 Suara Bunda
                  </span>
                </div>

                <div className="relative z-10 p-4 sm:p-5">
                  <div className="rounded-3xl bg-white/14 backdrop-blur-md border border-white/35 p-4 space-y-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/35 backdrop-blur-md border border-white/30 text-white text-[11px] font-extrabold">
                      <Target className="w-3 h-3 shrink-0 text-amber-300" />
                      Goal: Latih Fokus, Daya Simak &amp; Kedekatan Ibu–Anak
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight drop-shadow-sm">
                      1.000 Listening Flashcard Suara Bunda
                    </h2>
                    <p className="text-xs text-white/90 leading-relaxed line-clamp-2 drop-shadow-xs">
                      1.000 kartu tanya-jawab lisan (5 kategori fokus, Level 1–3) dengan suara Bunda natural &amp; cetak A4.
                    </p>
                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-emerald-100">
                        5 Kategori · Level 1–3 · Cetak A4
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl bg-white/90 hover:bg-white text-slate-900 text-xs font-extrabold shadow-md transition-colors">
                        {canFlashcard ? 'Buka Flashcard' : 'Buka'} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            </div>

            {/* Cinema-Poster Banner: Ruang Orang Tua, Rapor & Sertifikat */}
            <button
              type="button"
              onClick={() => (canBonus ? setActiveTab('bonus') : openLocked('upsell'))}
              className="group relative w-full rounded-[28px] overflow-hidden text-left border-2 border-white/85 shadow-elevated cursor-pointer transition-all duration-300 hover:-translate-y-1 active:scale-[0.99]"
            >
              <img
                src="/images/module-parent.webp"
                alt="Ibu dan anak tos bahagia"
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover object-[center_42%] transition-transform duration-700 group-hover:scale-105"
              />
              {!canBonus && (
                <div className="absolute top-4 right-4 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-950/70 text-white text-[11px] font-extrabold">
                  <Lock className="w-3.5 h-3.5" /> Terkunci
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-900/45 to-slate-900/15" />
              <div className="relative z-10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/30 text-white flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                      Bonus &amp; Laporan Orang Tua
                    </div>
                    <div className="text-base sm:text-lg font-extrabold text-white">
                      Ruang Orang Tua, Rapor Guru &amp; Sertifikat Cetak {activeProfile.name}
                    </div>
                    <div className="text-xs text-slate-200 mt-0.5">
                      Cetak Rapor Progres Perkalian, Sertifikat Kelulusan, Panduan Tanpa Marah, 12 Kartu Trik A4 &amp; Bank Soal Cerita.
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center justify-center gap-1.5 px-5 py-3 min-h-[44px] rounded-xl bg-white text-slate-900 group-hover:bg-amber-50 text-xs font-extrabold shadow-md shrink-0">
                  {canBonus ? 'Buka Ruang Ortu' : 'Buka'} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>
          </div>
        ) : (
          <>
            {/* Focused Module Top Bar with "← Semua Modul" Back Pill */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('home')}
                  className="tactile-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl liquid-glass text-slate-800 hover:text-blue-700 text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  <LayoutGrid className="w-4 h-4 text-blue-600" />
                  ← Semua Modul
                </button>

                {(activeTab === 'journey' || activeTab === 'map') && (
                  <div className="inline-flex bg-white/80 backdrop-blur-md p-1 rounded-2xl border border-white shadow-xs gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('journey')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                        activeTab === 'journey'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Map className="w-4 h-4" /> Misi 30 Hari
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('map')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                        activeTab === 'map'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Grid3X3 className="w-4 h-4" /> Peta 10×10
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <div className="px-3.5 py-2 rounded-2xl liquid-glass flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Flame className="w-4 h-4 text-amber-500" />
                  <span>{activeProfile.streakDays} hari beruntun</span>
                </div>
                <div className="px-3.5 py-2 rounded-2xl liquid-glass flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Trophy className="w-4 h-4 text-emerald-500" />
                  <span className="font-math">{stats.lancar}/100 lancar</span>
                </div>
              </div>
            </div>

            {/* TAB 1: 30-DAY ISLAND JOURNEY */}
            {activeTab === 'journey' && canPerkalian && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Today's Hero Session + Island List */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Today's Action Card */}
                  <div className="p-6 sm:p-7 rounded-3xl bg-slate-900 text-white shadow-elevated relative overflow-hidden">
                    <div className="relative z-10">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-bold">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          0 Iklan · Bebas Distraksi · 10 Menit/Hari
                        </span>
                        <span className="font-math text-xs font-bold text-slate-300">
                          {activeProfile.name} · Kelas {activeProfile.grade}
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                        Hari ke-{activeProfile.currentDay}: {currentIsland.name}
                      </h2>
                      <p className="text-sm text-slate-300 mt-1.5 max-w-lg leading-relaxed">
                        {currentIsland.subtitle}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSession({
                              island: currentIsland,
                              day: activeProfile.currentDay,
                              mode: 'daily',
                            })
                          }
                          className="tactile-btn px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          Mulai Sesi 10 Menit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSession({
                              island: currentIsland,
                              day: activeProfile.currentDay,
                              mode: 'bonus',
                            })
                          }
                          className="tactile-btn px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          Misi Ekstra Harian
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 6 Islands Curriculum List */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 px-1">
                      6 Zona Misi (Program 30 Hari)
                    </h3>
                    {ISLAND_MODULES.map((mod) => {
                      const isCurrent =
                        activeProfile.currentDay >= mod.dayStart &&
                        activeProfile.currentDay <= mod.dayEnd;
                      const isTamed = activeProfile.tamedMonsters.includes(mod.bossName);
                      return (
                        <div
                          key={mod.id}
                          className={`p-5 rounded-2xl bg-white border transition-all ${
                            isCurrent
                              ? 'border-blue-500 ring-2 ring-blue-500/15 shadow-card'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span
                                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                                  style={{ backgroundColor: mod.accentColor }}
                                >
                                  {mod.daysLabel}
                                </span>
                                <span className="text-xs font-semibold text-slate-400">
                                  {mod.progressLabel}
                                </span>
                                {isTamed && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Bos Tuntas
                                  </span>
                                )}
                              </div>
                              <h4 className="text-base font-extrabold text-slate-900">{mod.name}</h4>
                              <p className="text-xs text-slate-600">{mod.subtitle}</p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setActiveSession({
                                  island: mod,
                                  day: mod.dayStart,
                                  mode: 'daily',
                                })
                              }
                              className="tactile-btn px-4 py-2 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-bold cursor-pointer shrink-0"
                            >
                              Mulai Zona
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Live 10x10 Mastery Snapshot */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-card">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">
                          Peta Perkalian {activeProfile.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Otomatis terisi setiap selesai sesi
                        </p>
                      </div>
                      <span className="font-math text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {coreLancar}/15 Inti
                      </span>
                    </div>

                    <MultiplicationGrid mode="mastery" grid={activeProfile.currentGrid} compact />

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 text-center">
                      <div>
                        <div className="font-math text-lg font-extrabold text-emerald-600">
                          {stats.lancar}
                        </div>
                        <div className="text-[11px] text-slate-500">Lancar ≤3d</div>
                      </div>
                      <div>
                        <div className="font-math text-lg font-extrabold text-amber-500">
                          {stats.lambat}
                        </div>
                        <div className="text-[11px] text-slate-500">Lambat &gt;3d</div>
                      </div>
                      <div>
                        <div className="font-math text-lg font-extrabold text-rose-500">
                          {stats.salah}
                        </div>
                        <div className="text-[11px] text-slate-500">Perlu Ulang</div>
                      </div>
                    </div>
                  </div>

                  {/* Multi-child info card */}
                  <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-start gap-3">
                    <Users className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-700 leading-relaxed">
                      <strong className="text-slate-900">
                        Satu akses untuk 3 anak ({store.profiles.length}/3 terpakai).
                      </strong>{' '}
                      Setiap anak punya Peta 10×10 dan jadwal 30 hari sendiri yang tersimpan otomatis di perangkat ini.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: FULL 10x10 MAP & DIAGNOSTICS */}
            {activeTab === 'map' && canPerkalian && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                      Peta Diagnostik 10×10 — {activeProfile.name}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Definisi hafal KidStack: benar dalam ≤ 3 detik di 3 hari yang berbeda. Arahkan kursor ke kotak untuk detail waktu terbaik.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                      <div className="font-math text-xl font-extrabold text-emerald-700">
                        {stats.lancar}/100
                      </div>
                      <div className="text-[11px] font-semibold text-emerald-700/80">Lancar</div>
                    </div>
                    <div className="px-4 py-2 rounded-2xl bg-blue-50 border border-blue-200 text-center">
                      <div className="font-math text-xl font-extrabold text-blue-700">
                        {stats.fullyMastered3Days}/100
                      </div>
                      <div className="text-[11px] font-semibold text-blue-700/80">Hafal 3 Hari</div>
                    </div>
                  </div>
                </div>

                <MultiplicationGrid mode="mastery" grid={activeProfile.currentGrid} />
              </div>
            )}

            {activeTab === 'duel' && canPerkalian && (
              <DuelMathGame childName={activeProfile.name} parentName={store.parentName} />
            )}

            {/* TAB 3: KURIKULUM CAMBRIDGE PRIMARY MATH (EY - STAGE 6) */}
            {activeTab === 'cambridge' && canCambridge && (
              <CambridgeModuleHub
                key={activeProfile.id}
                profile={getCambridgeProfile(activeProfile)}
                parentName={store.parentName ?? ''}
                onUpdateProfile={(updater) => {
                  const updatedProfiles = store.profiles.map((p) => {
                    if (p.id !== activeProfile.id) return p;
                    const currentCam = getCambridgeProfile(p);
                    return {
                      ...p,
                      cambridge: updater(currentCam),
                    };
                  });
                  onUpdateStore({ ...store, profiles: updatedProfiles });
                }}
              />
            )}

            {/* TAB 4: STUDIO HITUNG BERSUSUN, MERDEKA 24 TOPIK & ENGLISH KIDS */}
            {activeTab === 'studio' && (canBersusun || canEnglish) && (
              <StudioHub
                key={activeProfile.id}
                childName={activeProfile.name}
                childGrade={activeProfile.grade}
                parentName={store.parentName}
                unlockedModules={unlockedModules}
                onOpenCheckout={onOpenCheckout}
              />
            )}

            {/* MODUL 4: 1.000 LISTENING FLASHCARD FOKUS (DIRECT LAUNCH) */}
            {activeTab === 'flashcard' && canFlashcard && (
              <BonusVault
                key={`${activeProfile.id}-listening`}
                profile={activeProfile}
                parentName={store.parentName}
                initialTab="listening"
              />
            )}

            {/* RUANG ORANG TUA, RAPOR & SERTIFIKAT */}
            {activeTab === 'bonus' && canBonus && (
              <BonusVault
                key={`${activeProfile.id}-rapor`}
                profile={activeProfile}
                parentName={store.parentName}
                initialTab="rapor"
              />
            )}
          </>
        )}
      </main>

      {/* Add / Edit Child Modal */}
      {showAddChild && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveChild}
            className="bg-white rounded-3xl border border-slate-200 shadow-elevated max-w-sm w-full p-6 space-y-4"
          >
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingChildId ? 'Edit Profil Anak' : 'Tambah Profil Anak'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Hingga 3 anak dalam satu akses KidStack, masing-masing dengan Peta 10×10, Rapor, dan Sertifikat terpisah.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Anak</label>
                <input
                  type="text"
                  required
                  maxLength={24}
                  placeholder="Contoh: Nadia"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Usia</label>
                <input
                  type="number"
                  required
                  min={5}
                  max={14}
                  value={newAge}
                  onChange={(e) => setNewAge(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold font-math focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Kelas SD</label>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setNewGrade(g);
                      setNewAge(g + 6);
                    }}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      newGrade === g
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    Kelas {g}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              {editingChildId && store.profiles.length > 1 ? (
                <button
                  type="button"
                  onClick={handleDeleteActiveChild}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddChild(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Simpan Profil
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
