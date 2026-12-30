import React, { useCallback, useEffect, useState } from 'react';
import {
  Swords,
  Trophy,
  RotateCcw,
  Play,
  FlipVertical2,
  Check,
  X,
  SlidersHorizontal,
  LogOut,
  Users,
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
        }, 680);
      }
    } else {
      sound.wrong();
      if (player === 1) {
        setP1Locked(true);
        window.setTimeout(() => setP1Locked(false), 900);
      } else {
        setP2Locked(true);
        window.setTimeout(() => setP2Locked(false), 900);
      }
    }
  };

  if (phase === 'setup') {
    return (
      <div className="game-stage rounded-[32px] p-6 sm:p-8 max-w-3xl mx-auto space-y-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-500">
              <Users className="w-3.5 h-3.5 text-slate-900" />
              Tabletop Split-Screen · 2 Pemain
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Duel Berdua
            </h3>
            <p className="text-sm text-slate-500 max-w-xl leading-relaxed">
              Letakkan HP atau tablet di tengah meja hadap-hadapan. Pemain tercepat yang menekan jawaban tepat langsung meraih poin.
            </p>
          </div>
        </div>

        {/* Player Names */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="game-well rounded-2xl p-4 space-y-2">
            <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              Pemain 1 · Sisi Bawah
            </label>
            <input
              type="text"
              maxLength={18}
              value={p1Name}
              onChange={(e) => setP1Name(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200/90 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
            />
          </div>
          <div className="game-well rounded-2xl p-4 space-y-2">
            <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
              Pemain 2 · Sisi Atas
            </label>
            <input
              type="text"
              maxLength={18}
              value={p2Name}
              onChange={(e) => setP2Name(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200/90 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600/20 focus:border-rose-600 transition-all"
            />
          </div>
        </div>

        {/* Segmented Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Operasi</div>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/60">
              {[
                { id: 'mul' as const, label: 'Kali ×' },
                { id: 'add' as const, label: 'Tambah +' },
                { id: 'sub' as const, label: 'Kurang −' },
                { id: 'mix' as const, label: 'Campur' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    mode === m.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Level</div>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/60">
              {(['mudah', 'sedang', 'sulit'] as DuelDiff[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiff(d)}
                  className={`py-2 px-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                    diff === d
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Target Poin</div>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/60">
              {[7, 10, 15].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTargetScore(t)}
                  className={`py-2 px-1.5 rounded-xl text-xs font-math font-bold transition-all cursor-pointer ${
                    targetScore === t
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-5 border-t border-slate-200/70">
          <button
            type="button"
            onClick={() => setFlipTop((v) => !v)}
            className="inline-flex items-center justify-between sm:justify-start gap-3 px-4 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 text-xs font-bold text-slate-700 cursor-pointer transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <FlipVertical2 className="w-4 h-4 text-slate-500" />
              Putar Sisi Atas 180°
            </span>
            <span
              className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                flipTop ? 'bg-slate-900 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          <button
            type="button"
            onClick={startNewGame}
            className="game-key-dark px-7 py-3.5 rounded-2xl text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> Mulai Pertandingan
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'finished') {
    const winnerName = p1Score >= targetScore ? p1Name : p2Name;
    const isP1Winner = p1Score >= targetScore;
    return (
      <div className="game-stage rounded-[32px] p-7 sm:p-10 text-center space-y-6 max-w-lg mx-auto animate-game-pop">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
          <Trophy className="w-8 h-8" />
        </div>
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
            Pertandingan Selesai
          </div>
          <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {winnerName} Menang
          </h3>
          <p className="text-sm text-slate-500">
            {isP1Winner
              ? `Refleks berhitung ${p1Name} sangat cepat dan akurat.`
              : `Pertandingan seru — ajak ${p1Name} tanding ulang ronde berikutnya.`}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div
            className={`p-4 rounded-2xl border ${
              isP1Winner
                ? 'bg-blue-50/70 border-blue-200'
                : 'bg-slate-50/80 border-slate-200/70'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              {p1Name}
            </div>
            <div className="font-math text-4xl font-extrabold text-slate-900 mt-1">{p1Score}</div>
          </div>
          <div
            className={`p-4 rounded-2xl border ${
              !isP1Winner
                ? 'bg-rose-50/70 border-rose-200'
                : 'bg-slate-50/80 border-slate-200/70'
            }`}
          >
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-rose-600" />
              {p2Name}
            </div>
            <div className="font-math text-4xl font-extrabold text-slate-900 mt-1">{p2Score}</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={startNewGame}
            className="game-key-dark flex-1 py-3.5 rounded-2xl text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="game-key px-5 py-3.5 rounded-2xl text-slate-700 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" /> Pengaturan
          </button>
        </div>
      </div>
    );
  }

  const p1Pct = Math.min(100, Math.round((p1Score / targetScore) * 100));
  const p2Pct = Math.min(100, Math.round((p2Score / targetScore) * 100));

  const renderPlayerHalf = (player: 1 | 2) => {
    const isP1 = player === 1;
    const name = isP1 ? p1Name : p2Name;
    const score = isP1 ? p1Score : p2Score;
    const locked = isP1 ? p1Locked : p2Locked;
    const wonRound = roundWinner === player;
    const lostRound = roundWinner !== null && roundWinner !== player;

    return (
      <div
        className={`relative p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors duration-200 ${
          isP1
            ? 'bg-gradient-to-b from-blue-50/45 to-white/75'
            : 'bg-gradient-to-b from-rose-50/45 to-white/75'
        } ${!isP1 && flipTop ? 'rotate-180' : ''} ${locked ? 'animate-game-shake' : ''}`}
      >
        {/* Top Player Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 border border-slate-200/80 shadow-2xs">
            <span
              className={`w-2.5 h-2.5 rounded-full ${isP1 ? 'bg-blue-600' : 'bg-rose-600'}`}
            />
            <span className="text-xs font-bold text-slate-900">{name}</span>
          </div>

          <div className="flex items-center gap-2">
            {wonRound && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold animate-game-pop">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" /> +1 Poin
              </span>
            )}
            {locked && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold">
                <X className="w-3.5 h-3.5 stroke-[2.5]" /> Tunggu
              </span>
            )}
            <div className="px-3 py-1 rounded-full bg-slate-900 text-white font-math text-xs font-bold">
              {score} <span className="text-slate-400">/ {targetScore}</span>
            </div>
          </div>
        </div>

        {/* Equation Stage */}
        <div className="text-center py-2">
          <div
            className={`font-math text-4xl sm:text-5xl font-extrabold tracking-tight transition-opacity ${
              lostRound ? 'text-slate-300' : 'text-slate-900'
            }`}
          >
            {question.text} <span className="text-slate-400 font-normal">=</span>{' '}
            <span className={isP1 ? 'text-blue-600' : 'text-rose-600'}>?</span>
          </div>
        </div>

        {/* Tactile 3D Keycap Answer Grid */}
        <div className="grid grid-cols-2 gap-3">
          {question.options.map((opt) => {
            const isCorrectShown = roundWinner !== null && opt === question.answer;
            return (
              <button
                key={opt}
                type="button"
                disabled={locked || roundWinner !== null}
                onClick={() => handleAnswer(player, opt)}
                className={`min-h-[60px] sm:min-h-[66px] rounded-2xl font-math text-2xl sm:text-3xl font-extrabold cursor-pointer transition-all ${
                  isCorrectShown
                    ? 'bg-emerald-600 text-white border border-emerald-700 border-b-4 border-b-emerald-800 shadow-md'
                    : locked
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                    : 'game-key text-slate-900'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="game-stage rounded-[32px] overflow-hidden select-none">
        {/* Player 2 (Top) */}
        {renderPlayerHalf(2)}

        {/* Center Architectural Rail + Live Score Progress */}
        <div className="bg-white/95 border-y border-slate-200/80 px-4 py-2.5 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
            <span className="font-math text-slate-500">Ronde {round}</span>
            <div className="inline-flex items-center gap-2 text-slate-900">
              <span className="text-blue-700 font-math">{p1Name} {p1Score}</span>
              <Swords className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-rose-700 font-math">{p2Score} {p2Name}</span>
            </div>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" /> Keluar
            </button>
          </div>

          {/* Dual Progress Track */}
          <div className="grid grid-cols-2 gap-1.5 h-1.5">
            <div className="rounded-full bg-slate-100 overflow-hidden flex justify-end">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${p1Pct}%` }}
              />
            </div>
            <div className="rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-rose-600 rounded-full transition-all duration-300"
                style={{ width: `${p2Pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Player 1 (Bottom) */}
        {renderPlayerHalf(1)}
      </div>
    </div>
  );
};
