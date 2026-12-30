import React, { useMemo, useState } from 'react';
import {
  Volume2,
  BookOpen,
  Mic,
  Gamepad2,
  Printer,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ENGLISH_THEMES,
  PRONUNCIATION_PACKS,
  speakEnglish,
  type VocabWord,
} from '../data/englishData';

type EnglishTab = 'vocab' | 'pronounce' | 'game' | 'worksheet';

export const EnglishKidsStudio: React.FC<{ childName?: string }> = ({ childName }) => {
  const [tab, setTab] = useState<EnglishTab>('vocab');
  const [themeId, setThemeId] = useState<string>(ENGLISH_THEMES[0].id);
  const [packId, setPackId] = useState<string>(PRONUNCIATION_PACKS[0].id);

  // Mini-game state (Tebak Arti / Eja Kata)
  const allWords = useMemo(() => ENGLISH_THEMES.flatMap((t) => t.words), []);
  const [gameIdx, setGameIdx] = useState<number>(0);
  const [gameScore, setGameScore] = useState<number>(0);
  const [picked, setPicked] = useState<string | null>(null);

  const currentTheme = ENGLISH_THEMES.find((t) => t.id === themeId) ?? ENGLISH_THEMES[0];
  const currentPack = PRONUNCIATION_PACKS.find((p) => p.id === packId) ?? PRONUNCIATION_PACKS[0];

  const gameWord: VocabWord = allWords[gameIdx % allWords.length];
  const gameOptions = useMemo(() => {
    const distractors = allWords
      .filter((w) => w.en !== gameWord.en)
      .sort((a, b) => a.en.localeCompare(b.en))
      .slice((gameIdx * 3) % Math.max(1, allWords.length - 4), ((gameIdx * 3) % Math.max(1, allWords.length - 4)) + 3);
    return [gameWord, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
  }, [allWords, gameWord, gameIdx]);

  const handlePickOption = (w: VocabWord) => {
    if (picked) return;
    setPicked(w.en);
    if (w.en === gameWord.en) {
      setGameScore((s) => s + 10);
      speakEnglish(gameWord.en);
    }
  };

  const handleNextWord = () => {
    setPicked(null);
    setGameIdx((i) => (i + 7) % allWords.length);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-card p-5 sm:p-8 space-y-6">
      <div className="no-print flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> English Kids Studio · 12 Tema · 8 Paket Pronunciation
          </span>
          <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Bahasa Inggris Anak — Kosakata, Pelafalan &amp; Game Seru
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Klik tombol speaker untuk mendengarkan pelafalan bahasa Inggris asli lalu ajak anak menirukan dengan percaya diri.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
          {[
            { id: 'vocab' as const, label: '12 Tema Kosakata', icon: BookOpen },
            { id: 'pronounce' as const, label: '8 Pronunciation', icon: Mic },
            { id: 'game' as const, label: 'Game Tebak Kata', icon: Gamepad2 },
            { id: 'worksheet' as const, label: 'Worksheet A4', icon: Printer },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  active ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: 12 VOCABULARY THEMES */}
      {tab === 'vocab' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {ENGLISH_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setThemeId(theme.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer inline-flex items-center gap-1.5 ${
                  themeId === theme.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{theme.emoji}</span> {theme.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentTheme.words.map((w) => (
              <div
                key={w.en}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:border-sky-300 hover:bg-white transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{w.emoji}</span>
                    <div>
                      <div className="text-lg font-extrabold text-slate-900 capitalize">{w.en}</div>
                      <div className="text-xs font-mono text-sky-600">{w.phonetic}</div>
                      <div className="text-xs font-bold text-slate-500 mt-0.5">{w.id}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakEnglish(w.en)}
                    className="tactile-btn p-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white cursor-pointer shrink-0"
                    title="Dengarkan pelafalan"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-600 italic">“{w.example}”</p>
                  <button
                    type="button"
                    onClick={() => speakEnglish(w.example)}
                    className="text-[11px] font-bold text-sky-700 hover:underline shrink-0 cursor-pointer"
                  >
                    Baca kalimat
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: 8 PRONUNCIATION PACKS */}
      {tab === 'pronounce' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {PRONUNCIATION_PACKS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPackId(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  packId === p.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.soundLabel}
              </button>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-sky-50 border border-sky-200">
            <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
              Latihan Bunyi: {currentPack.soundLabel}
            </div>
            <h4 className="text-lg font-extrabold text-slate-900 mt-0.5">{currentPack.title}</h4>
            <p className="text-sm text-slate-700 mt-1">💡 Tip Bunda: {currentPack.tip}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentPack.pairs.map((pair, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-200 bg-white grid grid-cols-2 gap-3"
              >
                <button
                  type="button"
                  onClick={() => speakEnglish(pair.a)}
                  className="tactile-btn p-4 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold text-slate-900">{pair.a}</span>
                    <Volume2 className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-xs font-semibold text-slate-600 mt-1">{pair.aId}</div>
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(pair.b)}
                  className="tactile-btn p-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold text-slate-900">{pair.b}</span>
                    <Volume2 className="w-4 h-4 text-amber-600" />
                  </div>
                  <div className="text-xs font-semibold text-slate-600 mt-1">{pair.bId}</div>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE GAME TEBAK KATA */}
      {tab === 'game' && (
        <div className="max-w-lg mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 text-center space-y-5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Game Tebak Kosakata English</span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
              Skor: {gameScore}
            </span>
          </div>

          <div className="py-4">
            <div className="text-6xl mb-3">{gameWord.emoji}</div>
            <div className="text-2xl font-extrabold text-slate-900 capitalize">{gameWord.en}</div>
            <button
              type="button"
              onClick={() => speakEnglish(gameWord.en)}
              className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-bold cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" /> Dengarkan Suara
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {gameOptions.map((opt) => {
              const isCorrect = opt.en === gameWord.en;
              const isPicked = picked === opt.en;
              return (
                <button
                  key={opt.en}
                  type="button"
                  onClick={() => handlePickOption(opt)}
                  className={`tactile-btn py-3.5 px-4 rounded-2xl border-2 text-sm font-extrabold capitalize cursor-pointer ${
                    picked
                      ? isCorrect
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : isPicked
                          ? 'bg-rose-500 border-rose-500 text-white'
                          : 'bg-white border-slate-200 text-slate-400'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-sky-400'
                  }`}
                >
                  {opt.id}
                </button>
              );
            })}
          </div>

          {picked && (
            <div className="pt-2 flex flex-col items-center gap-3">
              <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {gameWord.en} = {gameWord.id} (“{gameWord.example}”)
              </div>
              <button
                type="button"
                onClick={handleNextWord}
                className="tactile-btn inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Kata Berikutnya
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PRINTABLE ENGLISH WORKSHEET A4 */}
      {tab === 'worksheet' && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-slate-900">
                Worksheet Bahasa Inggris A4 — Tema: {currentTheme.title} ({currentTheme.enTitle})
              </h4>
              <p className="text-xs text-slate-500">
                Latihan menjodohkan &amp; menulis ulang kata bahasa Inggris{childName ? ` untuk ${childName}` : ''}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Worksheet A4
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentTheme.words.map((w, i) => (
              <div
                key={w.en}
                className="p-4 rounded-2xl border border-slate-300 bg-white flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-math text-xs font-bold text-slate-400">#{i + 1}</span>
                  <span className="text-3xl">{w.emoji}</span>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">{w.id}</div>
                    <div className="text-xs text-slate-400">Tulis bahasa Inggrisnya:</div>
                  </div>
                </div>
                <div className="w-32 border-b-2 border-dashed border-slate-400 h-7" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
