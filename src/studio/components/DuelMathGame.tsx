import React, { useCallback, useEffect, useState } from 'react';
import {
  Swords,
  Trophy,
  RotateCcw,
  Play,
  FlipVertical2,
  Sparkles,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { sound } from '../../lib/sound';

type DuelMode = 'mul' | 'add' | 'sub' | 'mix';
type DuelDiff = 'mudah' | 'sedang' | 'sulit';

interface DuelQuestion {
  text: string;
  answer: number;
  options: number[];
}

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeOptions(answer: number): number[] {
  const set = new Set<number>([answer]);
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const delta = rand(-10, 10);
    const cand = answer + (delta === 0 ? 2 : delta);
    if (cand >= 0 && cand !== answer) set.add(cand);
  }
  return Array.from(set).sort(() => Math.random() - 0.5);
}

function generateDuelQuestion(mode: DuelMode, diff: DuelDiff): DuelQuestion {
  const chosen: 'mul' | 'add' | 'sub' =
    mode === 'mix' ? (['mul', 'add', 'sub'][rand(0, 2)] as 'mul' | 'add' | 'sub') : mode;

  if (chosen === 'mul') {
    const a = diff === 'mudah' ? rand(2, 5) : diff === 'sedang' ? rand(3, 8) : rand(4, 10);
    const b = diff === 'mudah' ? rand(2, 6) : diff === 'sedang' ? rand(3, 9) : rand(6, 10);
    const ans = a * b;
    return { text: `${a} × ${b}`, answer: ans, options: makeOptions(ans) };
  }

  if (chosen === 'add') {
    const max = diff === 'mudah' ? 20 : diff === 'sedang' ? 60 : 150;
    const a = rand(3, max);
    const b = rand(3, max);
    const ans = a + b;
    return { text: `${a} + ${b}`, answer: ans, options: makeOptions(ans) };
  }

  const max = diff === 'mudah' ? 25 : diff === 'sedang' ? 75 : 150;
  const b = rand(2, Math.floor(max / 2));
  const a = rand(b + 2, max);
  const ans = a - b;
  return { text: `${a} − ${b}`, answer: ans, options: makeOptions(ans) };
}

interface DuelMathGameProps {
  childName: string;
  parentName?: string;
}

export const DuelMathGame: React.FC<DuelMathGameProps> = ({ childName, parentName }) => {
  const [p1Name, setP1Name] = useState<string>(childName || 'Anak');
  const [p2Name, setP2Name] = useState<string>(parentName || 'Bunda');
  const [mode, setMode] = useState<DuelMode>('mul');
  const [diff, setDiff] = useState<DuelDiff>('sedang');
  const [targetScore, setTargetScore] = useState<number>(10);
  const [flipTop, setFlipTop] = useState<boolean>(true);

  const [phase, setPhase] = useState<'setup' | 'playing' | 'finished'>('setup');
  const [p1Score, setP1Score] = useState<number>(0);
  const [p2Score, setP2Score] = useState<number>(0);
  const [round, setRound] = useState<number>(1);
  const [question, setQuestion] = useState<DuelQuestion>(() => generateDuelQuestion('mul', 'sedang'));
  const [roundWinner, setRoundWinner] = useState<null | 1 | 2>(null);
  const [p1Locked, setP1Locked] = useState<boolean>(false);
  const [p2Locked, setP2Locked] = useState<boolean>(false);

  useEffect(() => {
    setP1Name(childName || 'Anak');
  }, [childName]);

  const startNewGame = useCallback(() => {
    setP1Score(0);
    setP2Score(0);
    setRound(1);
    setRoundWinner(null);
    setP1Locked(false);
    setP2Locked(false);
    setQuestion(generateDuelQuestion(mode, diff));
    setPhase('playing');
  }, [mode, diff]);

  const handleAnswer = (player: 1 | 2, value: number) => {
    if (phase !== 'playing' || roundWinner !== null) return;
    if (player === 1 && p1Locked) return;
    if (player === 2 && p2Locked) return;

    if (value === question.answer) {
      sound.correct();
      setRoundWinner(player);
      const nextP1 = player === 1 ? p1Score + 1 : p1Score;
      const nextP2 = player === 2 ? p2Score + 1 : p2Score;
      setP1Score(nextP1);
      setP2Score(nextP2);

      if (nextP1 >= targetScore || nextP2 >= targetScore) {
        window.setTimeout(() => {
          sound.victory();
          setPhase('finished');
        }, 650);
      } else {
        window.setTimeout(() => {
          setRound((r) => r + 1);
          setRoundWinner(null);
          setP1Locked(false);
          setP2Locked(false);
          setQuestion(generateDuelQuestion(mode, diff));
        }, 700);
      }
    } else {
      sound.wrong();
      if (player === 1) {
        setP1Locked(true);
        window.setTimeout(() => setP1Locked(false), 950);
      } else {
        setP2Locked(true);
        window.setTimeout(() => setP2Locked(false), 950);
      }
    }
  };

  if (phase === 'setup') {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-extrabold mb-2">
              <Swords className="w-3.5 h-3.5" /> Game 2 Pemain · Ibu vs Anak / Kakak vs Adik
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Duel Berdua di 1 Layar!
            </h3>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Taruh HP atau tablet di tengah meja — hadap-hadapan bareng anak! Siapa paling cepat tap jawaban benar langsung dapat poin. Belajar jadi serasa main game bareng!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200">
            <label className="block text-xs font-extrabold text-blue-800 mb-1.5">
              Pemain 1 (Sisi Bawah)
            </label>
            <input
              type="text"
              maxLength={18}
              value={p1Name}
              onChange={(e) => setP1Name(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-blue-200 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200">
            <label className="block text-xs font-extrabold text-rose-800 mb-1.5">
              Pemain 2 (Sisi Atas)
            </label>
            <input
              type="text"
              maxLength={18}
              value={p2Name}
              onChange={(e) => setP2Name(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-rose-200 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <div className="text-xs font-extrabold text-slate-700 mb-2">Jenis Soal</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'mul' as const, label: 'Perkalian ×' },
                { id: 'add' as const, label: 'Tambah +' },
                { id: 'sub' as const, label: 'Kurang −' },
                { id: 'mix' as const, label: 'Campuran' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    mode === m.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold text-slate-700 mb-2">Tingkat Kesulitan</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['mudah', 'sedang', 'sulit'] as DuelDiff[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiff(d)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border capitalize cursor-pointer ${
                    diff === d
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold text-slate-700 mb-2">Target Menang</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[7, 10, 15].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTargetScore(t)}
                  className={`py-2 px-2 rounded-xl text-xs font-math font-extrabold border cursor-pointer ${
                    targetScore === t
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {t} Poin
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setFlipTop((v) => !v)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
              flipTop
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <FlipVertical2 className="w-4 h-4" />
            Putar Sisi Atas 180° (Hadap-hadapan di HP/Tablet): {flipTop ? 'AKTIF' : 'NONAKTIF'}
          </button>

          <button
            type="button"
            onClick={startNewGame}
            className="tactile-btn w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-rose-600 hover:from-blue-700 hover:to-rose-700 text-white text-sm font-extrabold shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> Mulai Duel Sekarang!
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'finished') {
    const winnerName = p1Score >= targetScore ? p1Name : p2Name;
    const isP1Winner = p1Score >= targetScore;
    return (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated p-6 sm:p-10 text-center space-y-6 max-w-xl mx-auto">
        <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-500 flex items-center justify-center mx-auto shadow-md">
          <Trophy className="w-10 h-10" />
        </div>
        <div>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Duel Selesai · Ayo Tos! 🙌
          </span>
          <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            🎉 {winnerName} Menang!
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            {isP1Winner
              ? `Hebat banget ${p1Name}! Cepat dan tepat!`
              : `Seru banget! Ayo ajak ${p1Name} tanding ulang!`}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
            <div className="text-xs font-bold text-blue-700">{p1Name}</div>
            <div className="font-math text-4xl font-extrabold text-blue-900 mt-1">{p1Score}</div>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
            <div className="text-xs font-bold text-rose-700">{p2Name}</div>
            <div className="font-math text-4xl font-extrabold text-rose-900 mt-1">{p2Score}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={startNewGame}
            className="tactile-btn px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-md"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi (Rematch!)
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="tactile-btn px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer"
          >
            Ubah Pengaturan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto rounded-[32px] overflow-hidden border-4 border-slate-900 shadow-2xl bg-slate-900 select-none">
      {/* TOP HALF — PEMAIN 2 (BUNDA / KAKAK) */}
      <div
        className={`p-5 sm:p-6 bg-gradient-to-br from-rose-500 via-rose-600 to-orange-500 text-white transition-transform ${
          flipTop ? 'rotate-180' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-extrabold">
            {p2Name}
          </span>
          <span className="font-math text-2xl font-extrabold">
            {p2Score} <span className="text-sm font-semibold opacity-80">/ {targetScore}</span>
          </span>
        </div>

        <div className="text-center py-3">
          <div className="font-math text-4xl sm:text-5xl font-extrabold tracking-tight drop-shadow-sm">
            {question.text} = ?
          </div>
          <div className="h-6 mt-1 flex items-center justify-center text-xs font-extrabold">
            {roundWinner === 2 && (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-400 text-slate-950">
                <CheckCircle2 className="w-3.5 h-3.5" /> +1 Poin untuk {p2Name}!
              </span>
            )}
            {p2Locked && (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-slate-950/60 text-amber-200">
                <XCircle className="w-3.5 h-3.5" /> Kurang tepat — tunggu sebentar!
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-2">
          {question.options.map((opt) => (
            <button
              key={`p2-${opt}`}
              type="button"
              disabled={p2Locked || roundWinner !== null}
              onClick={() => handleAnswer(2, opt)}
              className={`tactile-btn min-h-[58px] rounded-2xl font-math text-2xl sm:text-3xl font-extrabold shadow-md cursor-pointer transition-all ${
                roundWinner !== null && opt === question.answer
                  ? 'bg-emerald-400 text-slate-950 scale-[1.03]'
                  : p2Locked
                    ? 'bg-white/30 text-white/60 cursor-not-allowed'
                    : 'bg-white text-slate-900 hover:bg-rose-50 active:scale-95'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* CENTER DIVIDER BAR */}
      <div className="bg-slate-950 px-4 py-2.5 flex items-center justify-between text-white text-xs font-bold">
        <span className="font-math text-slate-400">Ronde #{round}</span>
        <span className="text-amber-300 font-extrabold inline-flex items-center gap-1.5">
          <Swords className="w-3.5 h-3.5" /> {p1Name} {p1Score} — {p2Score} {p2Name}
        </span>
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold cursor-pointer"
        >
          Keluar
        </button>
      </div>

      {/* BOTTOM HALF — PEMAIN 1 (ANAK) */}
      <div className="p-5 sm:p-6 bg-gradient-to-br from-blue-600 via-blue-600 to-emerald-500 text-white">
        <div className="flex items-center justify-between mb-3">
          <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-extrabold">
            {p1Name}
          </span>
          <span className="font-math text-2xl font-extrabold">
            {p1Score} <span className="text-sm font-semibold opacity-80">/ {targetScore}</span>
          </span>
        </div>

        <div className="text-center py-3">
          <div className="font-math text-4xl sm:text-5xl font-extrabold tracking-tight drop-shadow-sm">
            {question.text} = ?
          </div>
          <div className="h-6 mt-1 flex items-center justify-center text-xs font-extrabold">
            {roundWinner === 1 && (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-300 text-slate-950">
                <CheckCircle2 className="w-3.5 h-3.5" /> +1 Poin untuk {p1Name}!
              </span>
            )}
            {p1Locked && (
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-slate-950/60 text-amber-200">
                <XCircle className="w-3.5 h-3.5" /> Kurang tepat — tunggu sebentar!
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-2">
          {question.options.map((opt) => (
            <button
              key={`p1-${opt}`}
              type="button"
              disabled={p1Locked || roundWinner !== null}
              onClick={() => handleAnswer(1, opt)}
              className={`tactile-btn min-h-[58px] rounded-2xl font-math text-2xl sm:text-3xl font-extrabold shadow-md cursor-pointer transition-all ${
                roundWinner !== null && opt === question.answer
                  ? 'bg-emerald-300 text-slate-950 scale-[1.03]'
                  : p1Locked
                    ? 'bg-white/30 text-white/60 cursor-not-allowed'
                    : 'bg-white text-slate-900 hover:bg-blue-50 active:scale-95'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
