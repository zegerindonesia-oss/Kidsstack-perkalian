import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Gamepad2,
  Trophy,
  Sparkles,
  RotateCcw,
  Timer,
  Pizza,
  Target,
  Zap,
  Layers,
  Shield,
} from 'lucide-react';
import { playCelebrationSound, playCorrectSound, playGentleRetrySound } from '../lib/sound';

type GameId = 'pairs' | 'memory' | 'gates' | 'pizza' | 'catch' | 'balloon';

interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  ageTag: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}

const GAMES: GameMeta[] = [
  {
    id: 'pairs',
    title: 'Pasangan Angka',
    subtitle: 'Jumlahkan 2 kartu agar tepat menjadi angka target!',
    ageTag: 'SD 1–3',
    icon: Layers,
    accent: 'bg-red-700',
  },
  {
    id: 'memory',
    title: 'Cocokkan Kartu',
    subtitle: 'Latih memori angka & operasi hitung yang sepadan.',
    ageTag: 'PAUD–SD 2',
    icon: Sparkles,
    accent: 'bg-slate-900',
  },
  {
    id: 'gates',
    title: 'Gerbang Operasi',
    subtitle: 'Pilih gerbang (+ − × ÷) yang menghasilkan skor terbesar!',
    ageTag: 'SD 3–6',
    icon: Shield,
    accent: 'bg-amber-600',
  },
  {
    id: 'pizza',
    title: 'Potong Pizza',
    subtitle: 'Cocokkan irisan pizza visual dengan nilai pecahannya.',
    ageTag: 'SD 1–5',
    icon: Pizza,
    accent: 'bg-rose-600',
  },
  {
    id: 'catch',
    title: 'Tangkap Jawaban',
    subtitle: 'Pilih jawaban benar secepatnya & hindari angka jebakan!',
    ageTag: 'PAUD–SD 3',
    icon: Zap,
    accent: 'bg-emerald-600',
  },
  {
    id: 'balloon',
    title: 'Tembak Balon',
    subtitle: 'Kuis kilat 45 detik menuju Boss Round mental math!',
    ageTag: 'SD 1–6',
    icon: Target,
    accent: 'bg-red-600',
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
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
              Arena Main · Refleks Berhitung
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
              6 Mini-Game Matematika Interaktif
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Tanpa iklan, tanpa gacha, dan dirancang untuk melatih refleks mental math anak.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES.map((g) => {
            const Icon = g.icon;
            const best = highScores[g.id] ?? 0;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGame(g.id)}
                className="tactile-btn text-left bg-white rounded-3xl border border-slate-200/90 p-5 shadow-card hover:border-red-300 hover:shadow-elevated flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-11 h-11 rounded-2xl ${g.accent} text-white flex items-center justify-center shadow-xs`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {g.ageTag}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base group-hover:text-red-700 transition-colors">
                      {g.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{g.subtitle}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                    <Trophy className="w-3.5 h-3.5" /> Rekor: {best}
                  </span>
                  <span className="font-extrabold text-red-700 group-hover:translate-x-0.5 transition-transform">
                    Mainkan →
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
    <div className="max-w-2xl mx-auto space-y-4">
      <button
        type="button"
        onClick={() => setActiveGame(null)}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Arena Main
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
          subtitle="Pilih angka benar secepat mungkin dan hindari jebakan!"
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
          }, 350);
        }
      } else {
        playGentleRetrySound();
        setTimeout(() => setPicked([]), 380);
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-elevated space-y-6 text-center">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>Ronde {round}/5</span>
        <span className="font-math text-red-700">Skor: {score}</span>
      </div>
      {done ? (
        <div className="space-y-4 py-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900">Selesai! Skor {score}</h3>
          <button
            type="button"
            onClick={() => {
              setRound(1);
              setScore(0);
              setDone(false);
              setupRound(1);
            }}
            className="tactile-btn px-5 py-3 rounded-xl bg-red-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Pilih 2 kartu berjumlah</p>
            <div className="font-math text-5xl font-extrabold text-red-700 mt-1">{target}</div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {cards.map((num, idx) => {
              const active = picked.includes(idx);
              return (
                <button
                  key={`${idx}-${num}`}
                  type="button"
                  onClick={() => handlePick(idx)}
                  className={`tactile-btn py-6 rounded-2xl border-2 font-math text-2xl font-extrabold cursor-pointer ${
                    active
                      ? 'bg-red-700 border-red-700 text-white'
                      : 'bg-[#FAF9F7] border-slate-200 text-slate-900 hover:border-red-300'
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
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const isDone = matched.length === MEMORY_PAIRS.length;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-elevated space-y-5 text-center">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>Cocokkan Pasangan Soal & Hasil</span>
        <span className="font-math text-red-700">Langkah: {moves}</span>
      </div>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {cards.map((c, idx) => {
          const revealed = flipped.includes(idx) || matched.includes(c.pairId);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`tactile-btn h-20 sm:h-24 rounded-2xl border-2 font-math text-sm sm:text-base font-extrabold cursor-pointer ${
                matched.includes(c.pairId)
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                  : revealed
                    ? 'bg-white border-red-600 text-slate-900'
                    : 'bg-slate-900 border-slate-900 text-white hover:bg-red-700 hover:border-red-700'
              }`}
            >
              {revealed ? c.label : '?'}
            </button>
          );
        })}
      </div>
      {isDone && (
        <div className="pt-2 space-y-3">
          <div className="text-lg font-extrabold text-emerald-700">Hebat! Semua kartu cocok dalam {moves} langkah!</div>
          <button
            type="button"
            onClick={init}
            className="tactile-btn px-5 py-2.5 rounded-xl bg-red-700 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Acak & Main Lagi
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
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-elevated space-y-6 text-center">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>Gerbang {Math.min(step + 1, GATE_ROUNDS.length)}/{GATE_ROUNDS.length}</span>
        <span className="font-math text-red-700">Kekuatan Saat Ini: {value}</span>
      </div>

      {done ? (
        <div className="space-y-4 py-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900">Tembok Hancur! Skor Akhir: {value}</h3>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setValue(10);
            }}
            className="tactile-btn px-5 py-3 rounded-xl bg-red-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <>
          <div className="p-4 rounded-2xl bg-slate-900 text-white">
            <div className="text-xs text-slate-300 font-semibold">Nilai Bola Batu Saat Ini</div>
            <div className="font-math text-4xl font-extrabold text-amber-400 mt-1">{value}</div>
          </div>
          <p className="text-sm font-semibold text-slate-600">Pilih gerbang yang membuat nilaimu PALING BESAR!</p>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => choose('left')}
              className="tactile-btn py-8 rounded-2xl bg-red-50 hover:bg-red-100 border-2 border-red-300 font-math text-2xl font-extrabold text-red-800 cursor-pointer"
            >
              {GATE_ROUNDS[step].leftLabel}
            </button>
            <button
              type="button"
              onClick={() => choose('right')}
              className="tactile-btn py-8 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 font-math text-2xl font-extrabold text-slate-900 cursor-pointer"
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
          fill={i < num ? '#DC2626' : '#F1F5F9'}
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
      );
    }
    return (
      <svg viewBox="0 0 120 120" className="w-36 h-36 mx-auto drop-shadow-sm">
        <circle cx="60" cy="60" r="54" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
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
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-elevated space-y-6 text-center">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>Potong Pizza · {Math.min(idx + 1, PIZZA_ROUNDS.length)}/{PIZZA_ROUNDS.length}</span>
        <span className="font-math text-red-700">Skor: {score}</span>
      </div>
      {done ? (
        <div className="space-y-4 py-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900">Chef Pecahan! Skor {score}/100</h3>
          <button
            type="button"
            onClick={() => {
              setIdx(0);
              setScore(0);
            }}
            className="tactile-btn px-5 py-3 rounded-xl bg-red-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <>
          {renderPizzaSvg(round.num, round.den)}
          <p className="text-sm font-bold text-slate-700">Berapa nilai pecahan bagian pizza berwarna MERAH?</p>
          <div className="grid grid-cols-2 gap-3">
            {round.opts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswer(opt)}
                className="tactile-btn py-4 rounded-2xl border-2 border-slate-200 hover:border-red-500 bg-[#FAF9F7] font-math text-xl font-extrabold text-slate-900 cursor-pointer"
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
    return { text: `${a} ${isMul ? '×' : '+'} ${b} = ?`, ans, opts };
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
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-elevated space-y-6 text-center">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>{title} · {round}/{totalRounds}</span>
        <span className="font-math text-red-700">Skor: {score}</span>
      </div>
      {done ? (
        <div className="space-y-4 py-4">
          <Gamepad2 className="w-12 h-12 text-red-700 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900">Skor Akhir: {score}</h3>
          <button
            type="button"
            onClick={() => {
              setRound(1);
              setScore(0);
              setDone(false);
              setQ(makeQ());
            }}
            className="tactile-btn px-5 py-3 rounded-xl bg-red-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Main Lagi
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs font-medium text-slate-500">{subtitle}</p>
          <div className="font-math text-4xl font-extrabold text-slate-900 py-2">{q.text}</div>
          <div className="grid grid-cols-2 gap-3">
            {q.opts.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => pickAns(o)}
                className="tactile-btn py-5 rounded-2xl border-2 border-slate-200 hover:border-red-500 bg-[#FAF9F7] font-math text-2xl font-extrabold text-slate-900 cursor-pointer"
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

// 6. TEMBAK BALON (45-SECOND SPEED BLITZ)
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

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-elevated space-y-6 text-center">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span className="inline-flex items-center gap-1 text-red-700 font-math">
          <Timer className="w-4 h-4" /> {timeLeft} detik
        </span>
        <span className="font-math text-slate-900">Skor: {score}</span>
      </div>

      {!started ? (
        <div className="space-y-4 py-6">
          <Target className="w-12 h-12 text-red-700 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900">Tembak Balon 45 Detik</h3>
          <p className="text-sm text-slate-600 max-w-sm mx-auto">
            Jawab sebanyak mungkin soal perkalian dalam 45 detik untuk mencetak rekor Boss Level!
          </p>
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="tactile-btn px-6 py-3.5 rounded-2xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-sm cursor-pointer shadow-crimson"
          >
            Mulai Tantangan!
          </button>
        </div>
      ) : timeLeft === 0 ? (
        <div className="space-y-4 py-6">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900">Waktu Habis! Skor: {score}</h3>
          <button
            type="button"
            onClick={() => {
              setTimeLeft(45);
              setScore(0);
              setQ(makeQ());
              setStarted(true);
            }}
            className="tactile-btn px-5 py-3 rounded-xl bg-red-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Coba Pecahkan Rekor
          </button>
        </div>
      ) : (
        <>
          <div className="font-math text-5xl font-extrabold text-slate-900 py-2">{q.text} = ?</div>
          <div className="grid grid-cols-2 gap-3">
            {q.opts.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => handlePop(o)}
                className="tactile-btn py-5 rounded-full bg-red-600 hover:bg-red-700 text-white font-math text-2xl font-extrabold shadow-md cursor-pointer"
              >
                🎈 {o}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
