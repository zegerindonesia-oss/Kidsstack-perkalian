import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Trophy,
  Sparkles,
  RotateCcw,
  Timer,
  Pizza,
  Target,
  Zap,
  Layers,
  Shield,
  ArrowUpRight,
  Check,
  Play,
} from 'lucide-react';
import { playCelebrationSound, playCorrectSound, playGentleRetrySound } from '../lib/sound';

type GameId = 'pairs' | 'memory' | 'gates' | 'pizza' | 'catch' | 'balloon';

interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  ageTag: string;
  icon: React.FC<{ className?: string }>;
}

const GAMES: GameMeta[] = [
  {
    id: 'pairs',
    title: 'Pasangan Angka',
    subtitle: 'Jumlahkan 2 kartu agar tepat menjadi angka target.',
    ageTag: 'SD 1–3',
    icon: Layers,
  },
  {
    id: 'memory',
    title: 'Cocokkan Kartu',
    subtitle: 'Latih memori angka dan operasi hitung yang sepadan.',
    ageTag: 'PAUD–SD 2',
    icon: Sparkles,
  },
  {
    id: 'gates',
    title: 'Gerbang Operasi',
    subtitle: 'Pilih gerbang (+ − × ÷) yang menghasilkan skor terbesar.',
    ageTag: 'SD 3–6',
    icon: Shield,
  },
  {
    id: 'pizza',
    title: 'Potong Pizza',
    subtitle: 'Cocokkan irisan pizza visual dengan nilai pecahannya.',
    ageTag: 'SD 1–5',
    icon: Pizza,
  },
  {
    id: 'catch',
    title: 'Tangkap Jawaban',
    subtitle: 'Pilih jawaban tepat secepatnya dan hindari jebakan.',
    ageTag: 'PAUD–SD 3',
    icon: Zap,
  },
  {
    id: 'balloon',
    title: 'Target 45 Detik',
    subtitle: 'Kuis kilat 45 detik menuju skor tertinggi mental math.',
    ageTag: 'SD 1–6',
    icon: Target,
  },
];

interface GameArenaProps {
  highScores: Record<string, number>;
  onRecordScore: (gameId: string, score: number) => void;
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const GameArena: React.FC<GameArenaProps> = ({ highScores, onRecordScore }) => {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);

  if (!activeGame) {
    return (
      <div className="game-stage rounded-[32px] p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Cambridge Arena · Refleks Mental Math
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              6 Mini-Game Matematika
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Tanpa iklan dan dirancang khusus untuk melatih ketepatan serta kecepatan berhitung.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES.map((g, idx) => {
            const Icon = g.icon;
            const best = highScores[g.id] ?? 0;
            const isHero = idx === 0;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGame(g.id)}
                className={`group rounded-[26px] p-5 text-left flex flex-col justify-between gap-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${
                  isHero
                    ? 'bg-slate-900 text-white shadow-elevated'
                    : 'bg-white/90 hover:bg-white border border-slate-200/80 hover:border-slate-300 shadow-2xs hover:shadow-card'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ${
                        isHero
                          ? 'bg-white/10 text-white border border-white/15'
                          : 'bg-slate-100 group-hover:bg-slate-900 text-slate-700 group-hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        isHero
                          ? 'bg-white/10 text-slate-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {g.ageTag}
                    </span>
                  </div>
                  <div>
                    <h3
                      className={`font-bold text-base tracking-tight ${
                        isHero ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {g.title}
                    </h3>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        isHero ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {g.subtitle}
                    </p>
                  </div>
                </div>

                <div
                  className={`pt-3 border-t flex items-center justify-between text-xs ${
                    isHero ? 'border-white/10' : 'border-slate-100'
                  }`}
                >
                  <span
                    className={`inline-flex items-center gap-1.5 font-math font-bold ${
                      isHero ? 'text-amber-300' : 'text-amber-600'
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" /> {best}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-bold ${
                      isHero
                        ? 'text-white'
                        : 'text-slate-600 group-hover:text-blue-600'
                    }`}
                  >
                    Mainkan <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <button
        type="button"
        onClick={() => setActiveGame(null)}
        className="game-key inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Arena Main
      </button>

      {activeGame === 'pairs' && (
        <PairsGame onFinish={(s) => onRecordScore('pairs', s)} />
      )}
      {activeGame === 'memory' && (
        <MemoryGame onFinish={(s) => onRecordScore('memory', s)} />
      )}
      {activeGame === 'gates' && (
        <GatesGame onFinish={(s) => onRecordScore('gates', s)} />
      )}
      {activeGame === 'pizza' && (
        <PizzaGame onFinish={(s) => onRecordScore('pizza', s)} />
      )}
      {activeGame === 'catch' && (
        <QuickQuizGame
          title="Tangkap Jawaban"
          subtitle="Pilih angka benar secepat mungkin dan hindari jebakan."
          totalRounds={8}
          onFinish={(s) => onRecordScore('catch', s)}
        />
      )}
      {activeGame === 'balloon' && (
        <BalloonSpeedGame onFinish={(s) => onRecordScore('balloon', s)} />
      )}
    </div>
  );
};

// 1. PASANGAN ANGKA
const PairsGame: React.FC<{ onFinish: (score: number) => void }> = ({ onFinish }) => {
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState(10);
  const [cards, setCards] = useState<number[]>([3, 7, 4, 6, 2, 9]);
  const [picked, setPicked] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState(false);

  const setupRound = (r: number) => {
    const t = r <= 2 ? 10 : r <= 4 ? 15 : 20;
    const a = rand(2, t - 2);
    const b = t - a;
    const pool = [a, b, rand(1, t - 1), rand(1, t - 1), rand(1, t - 1), rand(1, t - 1)];
    setTarget(t);
    setCards(pool.sort(() => Math.random() - 0.5));
    setPicked([]);
  };

  useEffect(() => {
    setupRound(1);
  }, []);

  const handlePick = (idx: number) => {
    if (picked.includes(idx) || done) return;
    const next = [...picked, idx];
    setPicked(next);
    if (next.length === 2) {
      const sum = cards[next[0]] + cards[next[1]];
      if (sum === target) {
        playCorrectSound();
        const nextScore = score + 20;
        setScore(nextScore);
        if (round >= 5) {
          playCelebrationSound();
          setDone(true);
          onFinish(nextScore);
        } else {
          setTimeout(() => {
            setRound((r) => r + 1);
            setupRound(round + 1);
          }, 340);
        }
      } else {
        playGentleRetrySound();
        setErr(true);
        setTimeout(() => {
          setPicked([]);
          setErr(false);
        }, 360);
      }
    }
  };

  return (
    <div
      className={`game-stage rounded-[32px] p-6 sm:p-8 space-y-6 ${
        err ? 'animate-game-shake' : ''
      }`}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-500 font-math">Ronde {round} / 5</span>
          <span className="px-3 py-1 rounded-full bg-slate-900 text-white font-math">{score}</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${(round / 5) * 100}%` }}
          />
        </div>
      </div>

      {done ? (
        <div className="space-y-4 py-5 text-center animate-game-pop">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Selesai
            </div>
            <h3 className="font-math text-3xl font-extrabold text-slate-900 mt-1">
              Skor {score}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setRound(1);
              setScore(0);
              setDone(false);
              setupRound(1);
            }}
            className="game-key-dark px-6 py-3 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <>
          <div className="game-well rounded-2xl py-5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Pilih 2 kartu berjumlah
            </p>
            <div className="font-math text-5xl font-extrabold text-blue-600 mt-1">{target}</div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {cards.map((num, idx) => {
              const active = picked.includes(idx);
              return (
                <button
                  key={`${idx}-${num}`}
                  type="button"
                  onClick={() => handlePick(idx)}
                  className={`min-h-[68px] rounded-2xl font-math text-2xl font-extrabold cursor-pointer transition-all ${
                    active
                      ? 'bg-blue-600 text-white border border-blue-700 border-b-4 border-b-blue-800 shadow-md -translate-y-0.5'
                      : 'game-key text-slate-900'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

// 2. COCOKKAN KARTU (MEMORY)
interface MemCard {
  id: number;
  pairId: number;
  label: string;
}

const MEMORY_PAIRS = [
  ['3 + 4', '7'],
  ['2 × 5', '10'],
  ['½ dari 8', '4'],
  ['12 − 3', '9'],
];

const MemoryGame: React.FC<{ onFinish: (score: number) => void }> = ({ onFinish }) => {
  const [cards, setCards] = useState<MemCard[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const init = () => {
    const deck: MemCard[] = [];
    MEMORY_PAIRS.forEach((p, idx) => {
      deck.push({ id: idx * 2, pairId: idx, label: p[0] });
      deck.push({ id: idx * 2 + 1, pairId: idx, label: p[1] });
    });
    setCards(deck.sort(() => Math.random() - 0.5));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  useEffect(() => {
    init();
  }, []);

  const handleFlip = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(cards[idx].pairId)) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const a = cards[next[0]];
      const b = cards[next[1]];
      if (a.pairId === b.pairId) {
        playCorrectSound();
        const nextMatched = [...matched, a.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === MEMORY_PAIRS.length) {
          playCelebrationSound();
          onFinish(Math.max(40, 120 - moves * 5));
        }
      } else {
        playGentleRetrySound();
        setTimeout(() => setFlipped([]), 620);
      }
    }
  };

  const isDone = matched.length === MEMORY_PAIRS.length;

  return (
    <div className="game-stage rounded-[32px] p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="text-slate-500">Cocokkan Pasangan Soal &amp; Hasil</span>
        <span className="px-3 py-1 rounded-full bg-slate-900 text-white font-math">
          {moves} Langkah
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {cards.map((c, idx) => {
          const isMatched = matched.includes(c.pairId);
          const revealed = flipped.includes(idx) || isMatched;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`h-20 sm:h-24 rounded-2xl font-math text-sm sm:text-base font-extrabold cursor-pointer transition-all ${
                isMatched
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 scale-95'
                  : revealed
                  ? 'bg-white border-2 border-blue-600 text-slate-900 shadow-sm'
                  : 'game-key-dark text-slate-400 hover:text-white'
              }`}
            >
              {isMatched ? <Check className="w-5 h-5 mx-auto" /> : revealed ? c.label : '?'}
            </button>
          );
        })}
      </div>
      {isDone && (
        <div className="pt-2 text-center space-y-3 animate-game-pop">
          <div className="text-base font-extrabold text-emerald-700">
            Semua pasangan cocok dalam {moves} langkah!
          </div>
          <button
            type="button"
            onClick={init}
            className="game-key-dark px-5 py-2.5 rounded-2xl text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Acak &amp; Main Lagi
          </button>
        </div>
      )}
    </div>
  );
};

// 3. GERBANG OPERASI (MATH GATE RUNNER)
interface GatePair {
  leftLabel: string;
  leftFn: (v: number) => number;
  rightLabel: string;
  rightFn: (v: number) => number;
}

const GATE_ROUNDS: GatePair[] = [
  { leftLabel: '+ 12', leftFn: (v) => v + 12, rightLabel: '× 2', rightFn: (v) => v * 2 },
  { leftLabel: '× 3', leftFn: (v) => v * 3, rightLabel: '+ 25', rightFn: (v) => v + 25 },
  { leftLabel: '− 10', leftFn: (v) => v - 10, rightLabel: '÷ 2', rightFn: (v) => Math.floor(v / 2) },
  { leftLabel: '+ 40', leftFn: (v) => v + 40, rightLabel: '× 2', rightFn: (v) => v * 2 },
  { leftLabel: '+ 30', leftFn: (v) => v + 30, rightLabel: '× 1.5', rightFn: (v) => Math.round(v * 1.5) },
];

const GatesGame: React.FC<{ onFinish: (score: number) => void }> = ({ onFinish }) => {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState(10);
  const done = step >= GATE_ROUNDS.length;

  const choose = (side: 'left' | 'right') => {
    const g = GATE_ROUNDS[step];
    const leftVal = g.leftFn(value);
    const rightVal = g.rightFn(value);
    const chosenVal = side === 'left' ? leftVal : rightVal;
    const isOptimal = chosenVal >= Math.max(leftVal, rightVal);
    if (isOptimal) playCorrectSound();
    else playGentleRetrySound();

    setValue(chosenVal);
    const nextStep = step + 1;
    setStep(nextStep);
    if (nextStep >= GATE_ROUNDS.length) {
      playCelebrationSound();
      onFinish(chosenVal);
    }
  };

  return (
    <div className="game-stage rounded-[32px] p-6 sm:p-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-500 font-math">
            Gerbang {Math.min(step + 1, GATE_ROUNDS.length)} / {GATE_ROUNDS.length}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-900 text-white font-math">
            Nilai {value}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${(Math.min(step, GATE_ROUNDS.length) / GATE_ROUNDS.length) * 100}%` }}
          />
        </div>
      </div>

      {done ? (
        <div className="space-y-4 py-5 text-center animate-game-pop">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Gerbang Tuntas
            </div>
            <h3 className="font-math text-3xl font-extrabold text-slate-900 mt-1">
              Skor Akhir {value}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setValue(10);
            }}
            className="game-key-dark px-6 py-3 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <>
          <div className="p-6 rounded-2xl bg-slate-900 text-white text-center shadow-elevated">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Nilai Saat Ini
            </div>
            <div className="font-math text-5xl font-extrabold text-white mt-1">{value}</div>
          </div>
          <p className="text-xs font-bold text-slate-500 text-center">
            Pilih gerbang yang menghasilkan nilai paling besar
          </p>
          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => choose('left')}
              className="game-key py-8 rounded-2xl font-math text-2xl font-extrabold text-slate-900 cursor-pointer"
            >
              {GATE_ROUNDS[step].leftLabel}
            </button>
            <button
              type="button"
              onClick={() => choose('right')}
              className="game-key py-8 rounded-2xl font-math text-2xl font-extrabold text-slate-900 cursor-pointer"
            >
              {GATE_ROUNDS[step].rightLabel}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// 4. POTONG PIZZA (VISUAL SVG FRACTIONS)
const PIZZA_ROUNDS = [
  { num: 1, den: 2, opts: ['1/2', '1/4', '1/3', '3/4'] },
  { num: 1, den: 4, opts: ['1/4', '1/2', '3/4', '2/3'] },
  { num: 3, den: 4, opts: ['3/4', '1/4', '2/4', '3/6'] },
  { num: 2, den: 6, opts: ['2/6', '3/6', '1/4', '4/6'] },
  { num: 5, den: 8, opts: ['5/8', '3/8', '4/8', '6/8'] },
];

const PizzaGame: React.FC<{ onFinish: (score: number) => void }> = ({ onFinish }) => {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const done = idx >= PIZZA_ROUNDS.length;
  const round = PIZZA_ROUNDS[idx];

  const renderPizzaSvg = (num: number, den: number) => {
    const slices = [];
    for (let i = 0; i < den; i++) {
      const startAngle = (i * 2 * Math.PI) / den - Math.PI / 2;
      const endAngle = ((i + 1) * 2 * Math.PI) / den - Math.PI / 2;
      const x1 = 60 + 50 * Math.cos(startAngle);
      const y1 = 60 + 50 * Math.sin(startAngle);
      const x2 = 60 + 50 * Math.cos(endAngle);
      const y2 = 60 + 50 * Math.sin(endAngle);
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      const d = `M 60 60 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;
      slices.push(
        <path
          key={i}
          d={d}
          fill={i < num ? '#2563EB' : '#F1F5F9'}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
      );
    }
    return (
      <svg viewBox="0 0 120 120" className="w-36 h-36 mx-auto drop-shadow-sm">
        <circle cx="60" cy="60" r="54" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="2" />
        {slices}
      </svg>
    );
  };

  const handleAnswer = (ans: string) => {
    const correct = `${round.num}/${round.den}`;
    const nextScore = ans === correct ? score + 20 : score;
    if (ans === correct) playCorrectSound();
    else playGentleRetrySound();
    setScore(nextScore);
    if (idx + 1 >= PIZZA_ROUNDS.length) {
      playCelebrationSound();
      setIdx(idx + 1);
      onFinish(nextScore);
    } else {
      setIdx(idx + 1);
    }
  };

  return (
    <div className="game-stage rounded-[32px] p-6 sm:p-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-500 font-math">
            Pecahan {Math.min(idx + 1, PIZZA_ROUNDS.length)} / {PIZZA_ROUNDS.length}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-900 text-white font-math">{score}</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${(Math.min(idx, PIZZA_ROUNDS.length) / PIZZA_ROUNDS.length) * 100}%` }}
          />
        </div>
      </div>

      {done ? (
        <div className="space-y-4 py-5 text-center animate-game-pop">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Pecahan Tuntas
            </div>
            <h3 className="font-math text-3xl font-extrabold text-slate-900 mt-1">
              Skor {score} / 100
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setIdx(0);
              setScore(0);
            }}
            className="game-key-dark px-6 py-3 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <>
          <div className="game-well rounded-2xl py-6 text-center space-y-3">
            {renderPizzaSvg(round.num, round.den)}
            <p className="text-xs font-bold text-slate-600">
              Berapa nilai pecahan bagian berwarna biru?
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {round.opts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswer(opt)}
                className="game-key min-h-[60px] rounded-2xl font-math text-xl font-extrabold text-slate-900 cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// 5. TANGKAP JAWABAN (QUICK QUIZ)
const QuickQuizGame: React.FC<{ title: string; subtitle: string; totalRounds: number; onFinish: (score: number) => void }> = ({
  title,
  subtitle,
  totalRounds,
  onFinish,
}) => {
  const makeQ = () => {
    const a = rand(3, 14);
    const b = rand(2, 9);
    const isMul = Math.random() > 0.5;
    const ans = isMul ? a * b : a + b;
    const opts = Array.from(new Set([ans, ans + 2, Math.max(1, ans - 2), ans + 5])).sort(() => Math.random() - 0.5);
    return { text: `${a} ${isMul ? '×' : '+'} ${b}`, ans, opts };
  };

  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [q, setQ] = useState(makeQ);
  const [done, setDone] = useState(false);

  const pickAns = (val: number) => {
    const nextScore = val === q.ans ? score + 15 : score;
    if (val === q.ans) playCorrectSound();
    else playGentleRetrySound();
    setScore(nextScore);
    if (round >= totalRounds) {
      playCelebrationSound();
      setDone(true);
      onFinish(nextScore);
    } else {
      setRound((r) => r + 1);
      setQ(makeQ());
    }
  };

  return (
    <div className="game-stage rounded-[32px] p-6 sm:p-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-500 font-math">
            {title} · {round} / {totalRounds}
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-900 text-white font-math">{score}</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${(round / totalRounds) * 100}%` }}
          />
        </div>
      </div>

      {done ? (
        <div className="space-y-4 py-5 text-center animate-game-pop">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Selesai
            </div>
            <h3 className="font-math text-3xl font-extrabold text-slate-900 mt-1">
              Skor {score}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setRound(1);
              setScore(0);
              setDone(false);
              setQ(makeQ());
            }}
            className="game-key-dark px-6 py-3 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <>
          <div className="game-well rounded-2xl py-7 text-center space-y-1.5">
            <p className="text-xs font-medium text-slate-500">{subtitle}</p>
            <div className="font-math text-4xl sm:text-5xl font-extrabold text-slate-900">
              {q.text} <span className="text-slate-400 font-normal">=</span>{' '}
              <span className="text-blue-600">?</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {q.opts.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => pickAns(o)}
                className="game-key min-h-[64px] rounded-2xl font-math text-2xl font-extrabold text-slate-900 cursor-pointer"
              >
                {o}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// 6. TARGET 45 DETIK (SPEED BLITZ)
const BalloonSpeedGame: React.FC<{ onFinish: (score: number) => void }> = ({ onFinish }) => {
  const makeQ = () => {
    const a = rand(2, 12);
    const b = rand(2, 9);
    const ans = a * b;
    const opts = Array.from(new Set([ans, ans + a, Math.max(2, ans - b), ans + 3])).sort(() => Math.random() - 0.5);
    return { text: `${a} × ${b}`, ans, opts };
  };

  const [timeLeft, setTimeLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [q, setQ] = useState(makeQ);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started || timeLeft <= 0) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          playCelebrationSound();
          onFinish(score);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, timeLeft, score, onFinish]);

  const handlePop = (val: number) => {
    if (val === q.ans) {
      playCorrectSound();
      setScore((s) => s + 10);
    } else {
      playGentleRetrySound();
    }
    setQ(makeQ());
  };

  const pct = Math.round((timeLeft / 45) * 100);

  return (
    <div className="game-stage rounded-[32px] p-6 sm:p-8 space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-math ${
              timeLeft <= 10
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Timer className="w-3.5 h-3.5" /> {timeLeft}d
          </span>
          <span className="px-3 py-1 rounded-full bg-slate-900 text-white font-math">{score}</span>
        </div>
        {started && (
          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                timeLeft <= 10 ? 'bg-rose-500' : 'bg-blue-600'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>

      {!started ? (
        <div className="space-y-4 py-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-900 flex items-center justify-center mx-auto">
            <Target className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Target 45 Detik
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1">
              Jawab sebanyak mungkin soal perkalian dalam 45 detik untuk mencetak rekor mental math.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="game-key-dark px-7 py-3.5 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> Mulai Tantangan
          </button>
        </div>
      ) : timeLeft === 0 ? (
        <div className="space-y-4 py-6 text-center animate-game-pop">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Waktu Habis
            </div>
            <h3 className="font-math text-3xl font-extrabold text-slate-900 mt-1">
              Skor {score}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setTimeLeft(45);
              setScore(0);
              setQ(makeQ());
              setStarted(true);
            }}
            className="game-key-dark px-6 py-3 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Pecahkan Rekor
          </button>
        </div>
      ) : (
        <>
          <div className="game-well rounded-2xl py-8 text-center font-math text-5xl font-extrabold text-slate-900">
            {q.text} <span className="text-slate-400 font-normal">=</span>{' '}
            <span className="text-blue-600">?</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {q.opts.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => handlePop(o)}
                className="game-key min-h-[66px] rounded-2xl font-math text-2xl font-extrabold text-slate-900 cursor-pointer"
              >
                {o}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
