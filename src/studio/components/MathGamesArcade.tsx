import React, { useEffect, useMemo, useState } from 'react';
import {
  CloudRain,
  Zap,
  Layers,
  HelpCircle,
  ArrowUpDown,
  Target,
  CheckCheck,
  Swords,
  ArrowLeft,
  Trophy,
  RotateCcw,
  Coins,
} from 'lucide-react';
import { sound } from '../../lib/sound';
import { DuelMathGame } from './DuelMathGame';

type GameId =
  | 'menu'
  | 'duel'
  | 'hujan'
  | 'kilat'
  | 'pasangan'
  | 'misteri'
  | 'urutkan'
  | 'jumlah'
  | 'benarsalah';

type Diff = 'mudah' | 'sedang' | 'sulit';

function rInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function makeEq(diff: Diff): { q: string; a: number } {
  const op = rInt(0, 2);
  if (op === 0) {
    const a = diff === 'mudah' ? rInt(2, 5) : diff === 'sedang' ? rInt(3, 8) : rInt(5, 10);
    const b = diff === 'mudah' ? rInt(2, 6) : diff === 'sedang' ? rInt(3, 9) : rInt(6, 10);
    return { q: `${a} × ${b}`, a: a * b };
  }
  if (op === 1) {
    const max = diff === 'mudah' ? 20 : diff === 'sedang' ? 60 : 120;
    const a = rInt(4, max);
    const b = rInt(3, max);
    return { q: `${a} + ${b}`, a: a + b };
  }
  const max = diff === 'mudah' ? 25 : diff === 'sedang' ? 75 : 150;
  const b = rInt(3, Math.floor(max / 2));
  const a = rInt(b + 2, max);
  return { q: `${a} − ${b}`, a: a - b };
}

function make4Opts(ans: number): number[] {
  const set = new Set<number>([ans]);
  let g = 0;
  while (set.size < 4 && g < 40) {
    g++;
    const cand = ans + rInt(-9, 9);
    if (cand >= 0 && cand !== ans) set.add(cand);
  }
  return shuffle(Array.from(set));
}

/* ===========================
   1. HUJAN ANGKA (FALLING BUBBLES)
   =========================== */
const HujanAngkaGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const [eq, setEq] = useState(() => makeEq(diff));
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [bubbles, setBubbles] = useState<Array<{ id: number; val: number; x: number; y: number }>>([]);
  const [over, setOver] = useState(false);

  const spawnRound = (nextEq: { q: string; a: number }) => {
    const opts = make4Opts(nextEq.a);
    const lanes = [12, 36, 60, 82];
    setBubbles(
      opts.map((val, idx) => ({
        id: Date.now() + idx,
        val,
        x: lanes[idx],
        y: -rInt(0, 26),
      }))
    );
  };

  useEffect(() => {
    const initial = makeEq(diff);
    setEq(initial);
    setScore(0);
    setLives(3);
    setOver(false);
    spawnRound(initial);
  }, [diff]);

  useEffect(() => {
    if (over) return;
    const speed = diff === 'mudah' ? 1.35 : diff === 'sedang' ? 1.9 : 2.5;
    const timer = window.setInterval(() => {
      setBubbles((prev) => {
        const moved = prev.map((b) => ({ ...b, y: b.y + speed }));
        const missedCorrect = moved.some((b) => b.val === eq.a && b.y >= 92);
        if (missedCorrect) {
          sound.wrong();
          setLives((l) => {
            const nl = l - 1;
            if (nl <= 0) setOver(true);
            else {
              const next = makeEq(diff);
              setEq(next);
              spawnRound(next);
            }
            return nl;
          });
          return prev;
        }
        return moved;
      });
    }, 60);
    return () => window.clearInterval(timer);
  }, [over, eq, diff]);

  const handleCatch = (val: number) => {
    if (over) return;
    if (val === eq.a) {
      sound.correct();
      setScore((s) => s + 10);
      onAddCoins(2);
      const next = makeEq(diff);
      setEq(next);
      spawnRound(next);
    } else {
      sound.wrong();
      setLives((l) => {
        const nl = l - 1;
        if (nl <= 0) setOver(true);
        return nl;
      });
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <div className="flex items-center justify-between liquid-glass px-5 py-3.5 rounded-3xl">
        <div className="font-math text-2xl sm:text-3xl font-extrabold text-slate-900">{eq.q} = ?</div>
        <div className="flex items-center gap-2.5 text-xs font-extrabold">
          <span className="px-2.5 py-1 rounded-full bg-white/75 border border-white">{'❤️'.repeat(Math.max(0, lives))}</span>
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-700 font-math">Skor {score}</span>
        </div>
      </div>

      <div className="relative h-[390px] rounded-[34px] overflow-hidden bg-gradient-to-b from-sky-200/65 via-blue-100/55 to-indigo-200/65 backdrop-blur-2xl border-2 border-white/90 shadow-[inset_0_2px_0_rgba(255,255,255,0.95),0_20px_48px_-12px_rgba(37,99,235,0.18)] select-none">
        {over ? (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-xl flex flex-col items-center justify-center text-slate-900 p-6 text-center gap-4">
            <Trophy className="w-12 h-12 text-amber-500" />
            <div className="text-2xl font-extrabold">Hujan Selesai! Skor: {score}</div>
            <button
              type="button"
              onClick={() => {
                const next = makeEq(diff);
                setEq(next);
                setScore(0);
                setLives(3);
                setOver(false);
                spawnRound(next);
              }}
              className="tactile-btn px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer shadow-md"
            >
              <RotateCcw className="w-4 h-4" /> Main Lagi
            </button>
          </div>
        ) : (
          bubbles.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => handleCatch(b.val)}
              style={{ left: `${b.x}%`, top: `${b.y}%`, transform: 'translate(-50%, -50%)' }}
              className="absolute w-[72px] h-[72px] rounded-full bg-gradient-to-b from-white/95 to-white/65 backdrop-blur-xl hover:from-white hover:to-sky-50 border-2 border-white shadow-[inset_0_3px_6px_rgba(255,255,255,1),0_10px_24px_rgba(37,99,235,0.18)] font-math text-2xl font-extrabold text-slate-900 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            >
              {b.val}
            </button>
          ))
        )}
        <div className="absolute bottom-3 inset-x-4 text-center pointer-events-none">
          <span className="inline-block px-3.5 py-1 rounded-full bg-white/70 backdrop-blur-md border border-white text-[11px] font-bold text-slate-600">
            Tangkap gelembung kaca jawaban benar sebelum jatuh!
          </span>
        </div>
      </div>
    </div>
  );
};

/* ===========================
   2. KILAT HITUNG (45s SPRINT)
   =========================== */
const KilatHitungGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const [timeLeft, setTimeLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [eq, setEq] = useState(() => makeEq(diff));
  const opts = useMemo(() => make4Opts(eq.a), [eq]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = window.setInterval(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearInterval(t);
  }, [timeLeft]);

  const handlePick = (v: number) => {
    if (timeLeft <= 0) return;
    if (v === eq.a) {
      sound.correct();
      setScore((s) => s + 10);
      onAddCoins(2);
      setEq(makeEq(diff));
    } else {
      sound.wrong();
    }
  };

  return (
    <div className="max-w-md mx-auto liquid-glass rounded-[32px] p-6 text-center space-y-5">
      <div className="flex items-center justify-between text-xs font-extrabold">
        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-math">⏱️ {timeLeft} detik</span>
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-math">Skor: {score}</span>
      </div>
      {timeLeft <= 0 ? (
        <div className="py-6 space-y-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <div className="text-2xl font-extrabold text-slate-900">Waktu Habis! Skor: {score}</div>
          <button
            type="button"
            onClick={() => {
              setTimeLeft(45);
              setScore(0);
              setEq(makeEq(diff));
            }}
            className="tactile-btn px-6 py-3 rounded-xl bg-blue-600 text-white font-extrabold text-sm cursor-pointer"
          >
            Main Lagi
          </button>
        </div>
      ) : (
        <>
          <div className="font-math text-4xl sm:text-5xl font-extrabold text-slate-900 py-4">
            {eq.q} = ?
          </div>
          <div className="grid grid-cols-2 gap-3">
            {opts.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => handlePick(o)}
                className="tactile-btn min-h-[58px] rounded-2xl bg-slate-50 hover:bg-blue-600 hover:text-white border-2 border-slate-200 font-math text-2xl font-extrabold text-slate-900 cursor-pointer transition-colors"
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

/* ===========================
   3. PASANGAN SETARA (MATCH PAIRS)
   =========================== */
const PasanganSetaraGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const buildBoard = () => {
    const used = new Set<number>();
    const pairs: Array<{ id: string; text: string; key: number }> = [];
    let guard = 0;
    while (used.size < 4 && guard < 50) {
      guard++;
      const e = makeEq(diff);
      if (used.has(e.a)) continue;
      used.add(e.a);
      pairs.push({ id: `q-${e.a}`, text: e.q, key: e.a });
      pairs.push({ id: `a-${e.a}`, text: String(e.a), key: e.a });
    }
    return shuffle(pairs);
  };

  const [cards, setCards] = useState(buildBoard);
  const [selected, setSelected] = useState<string | null>(null);
  const [matched, setMatched] = useState<number[]>([]);

  const handleTap = (card: { id: string; key: number }) => {
    if (matched.includes(card.key)) return;
    if (!selected) {
      setSelected(card.id);
      return;
    }
    if (selected === card.id) {
      setSelected(null);
      return;
    }
    const first = cards.find((c) => c.id === selected);
    if (first && first.key === card.key) {
      sound.correct();
      onAddCoins(3);
      setMatched((m) => [...m, card.key]);
    } else {
      sound.wrong();
    }
    setSelected(null);
  };

  const allDone = matched.length >= 4;

  return (
    <div className="max-w-lg mx-auto liquid-glass rounded-[32px] p-6 space-y-5">
      <div className="flex items-center justify-between text-xs font-extrabold">
        <span className="text-slate-600">Cocokkan soal dengan hasilnya!</span>
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">{matched.length}/4 Pasang</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {cards.map((c) => {
          const isDone = matched.includes(c.key);
          const isSel = selected === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleTap(c)}
              className={`tactile-btn min-h-[72px] rounded-2xl border-2 font-math text-lg font-extrabold cursor-pointer transition-all ${
                isDone
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-700 opacity-70'
                  : isSel
                    ? 'bg-blue-600 border-blue-600 text-white scale-105'
                    : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-blue-400'
              }`}
            >
              {c.text}
            </button>
          );
        })}
      </div>
      {allDone && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => {
              sound.victory();
              setCards(buildBoard());
              setMatched([]);
              setSelected(null);
            }}
            className="tactile-btn px-6 py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-sm cursor-pointer"
          >
            🎉 Hebat! Ronde Berikutnya
          </button>
        </div>
      )}
    </div>
  );
};

/* ===========================
   4. KOTAK MISTERI (? x 7 = 56)
   =========================== */
const KotakMisteriGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const build = () => {
    const a = diff === 'mudah' ? rInt(2, 6) : diff === 'sedang' ? rInt(3, 9) : rInt(5, 10);
    const b = diff === 'mudah' ? rInt(2, 6) : diff === 'sedang' ? rInt(3, 9) : rInt(6, 10);
    return { prompt: `[ ? ] × ${b} = ${a * b}`, ans: a };
  };
  const [item, setItem] = useState(build);
  const [score, setScore] = useState(0);
  const opts = useMemo(() => make4Opts(item.ans), [item]);

  return (
    <div className="max-w-md mx-auto liquid-glass rounded-[32px] p-6 text-center space-y-5">
      <div className="flex items-center justify-between text-xs font-extrabold">
        <span className="text-indigo-700">Tebak angka di dalam kotak misteri!</span>
        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800">Skor: {score}</span>
      </div>
      <div className="font-math text-3xl sm:text-4xl font-extrabold text-slate-900 py-5 bg-indigo-50 rounded-2xl border border-indigo-200">
        {item.prompt}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {opts.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => {
              if (o === item.ans) {
                sound.correct();
                setScore((s) => s + 10);
                onAddCoins(2);
                setItem(build());
              } else {
                sound.wrong();
              }
            }}
            className="tactile-btn min-h-[58px] rounded-2xl bg-slate-50 hover:bg-indigo-600 hover:text-white border-2 border-slate-200 font-math text-2xl font-extrabold cursor-pointer"
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ===========================
   5. URUTKAN BILANGAN
   =========================== */
const UrutkanGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const build = () => {
    const max = diff === 'mudah' ? 30 : diff === 'sedang' ? 120 : 999;
    const set = new Set<number>();
    while (set.size < 5) set.add(rInt(2, max));
    return shuffle(Array.from(set));
  };
  const [nums, setNums] = useState(build);
  const [picked, setPicked] = useState<number[]>([]);
  const sorted = useMemo(() => [...nums].sort((a, b) => a - b), [nums]);

  const handleTap = (n: number) => {
    if (picked.includes(n)) return;
    if (n === sorted[picked.length]) {
      sound.correct();
      const next = [...picked, n];
      setPicked(next);
      if (next.length === nums.length) {
        onAddCoins(4);
        sound.victory();
      }
    } else {
      sound.wrong();
    }
  };

  return (
    <div className="max-w-lg mx-auto liquid-glass rounded-[32px] p-6 text-center space-y-5">
      <div className="text-sm font-extrabold text-slate-700">
        Tap angka dari yang <span className="text-blue-600">PALING KECIL</span> ke{' '}
        <span className="text-emerald-600">PALING BESAR</span>!
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        {nums.map((n) => {
          const done = picked.includes(n);
          return (
            <button
              key={n}
              type="button"
              onClick={() => handleTap(n)}
              className={`tactile-btn w-20 h-20 rounded-2xl border-2 font-math text-2xl font-extrabold cursor-pointer ${
                done
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-blue-500'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
      {picked.length === nums.length && (
        <button
          type="button"
          onClick={() => {
            setNums(build());
            setPicked([]);
          }}
          className="tactile-btn px-6 py-3 rounded-xl bg-blue-600 text-white font-extrabold text-sm cursor-pointer"
        >
          🎉 Benar Semua! Soal Baru
        </button>
      )}
    </div>
  );
};

/* ===========================
   6. CARI JUMLAHNYA (TARGET SUM)
   =========================== */
const CariJumlahGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const build = () => {
    const max = diff === 'mudah' ? 12 : diff === 'sedang' ? 25 : 50;
    const a = rInt(2, max);
    const b = rInt(2, max);
    const target = a + b;
    const pool = new Set<number>([a, b]);
    let guard = 0;
    while (pool.size < 6 && guard < 40) {
      guard++;
      const c = rInt(1, target - 1);
      if (!pool.has(c)) pool.add(c);
    }
    return { target, tiles: shuffle(Array.from(pool)) };
  };
  const [round, setRound] = useState(build);
  const [sel, setSel] = useState<number[]>([]);
  const [score, setScore] = useState(0);

  const handleTap = (idx: number) => {
    if (sel.includes(idx)) {
      setSel(sel.filter((i) => i !== idx));
      return;
    }
    const next = [...sel, idx];
    if (next.length === 2) {
      const sum = round.tiles[next[0]] + round.tiles[next[1]];
      if (sum === round.target) {
        sound.correct();
        setScore((s) => s + 10);
        onAddCoins(3);
        setRound(build());
        setSel([]);
      } else {
        sound.wrong();
        setSel([]);
      }
    } else {
      setSel(next);
    }
  };

  return (
    <div className="max-w-md mx-auto liquid-glass rounded-[32px] p-6 text-center space-y-5">
      <div className="flex items-center justify-between text-xs font-extrabold">
        <span className="text-slate-600">Pilih 2 angka yang jumlahnya pas!</span>
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">Skor: {score}</span>
      </div>
      <div className="py-4 rounded-2xl bg-amber-50 border border-amber-200">
        <div className="text-xs font-bold text-amber-800 uppercase">Target Jumlah</div>
        <div className="font-math text-5xl font-extrabold text-amber-900">{round.target}</div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {round.tiles.map((t, i) => (
          <button
            key={`${t}-${i}`}
            type="button"
            onClick={() => handleTap(i)}
            className={`tactile-btn min-h-[60px] rounded-2xl border-2 font-math text-2xl font-extrabold cursor-pointer ${
              sel.includes(i)
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-slate-50 border-slate-200 text-slate-900 hover:border-blue-400'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ===========================
   7. BENAR ATAU SALAH
   =========================== */
const BenarSalahGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const build = () => {
    const e = makeEq(diff);
    const isTrue = Math.random() > 0.5;
    const shown = isTrue ? e.a : e.a + (Math.random() > 0.5 ? 2 : -2 || 3);
    return { text: `${e.q} = ${Math.max(1, shown)}`, isTrue: shown === e.a };
  };
  const [item, setItem] = useState(build);
  const [score, setScore] = useState(0);

  const pick = (ans: boolean) => {
    if (ans === item.isTrue) {
      sound.correct();
      setScore((s) => s + 10);
      onAddCoins(2);
    } else {
      sound.wrong();
    }
    setItem(build());
  };

  return (
    <div className="max-w-md mx-auto liquid-glass rounded-[32px] p-6 text-center space-y-5">
      <div className="flex items-center justify-between text-xs font-extrabold">
        <span className="text-slate-600">Cepat! Benar atau Salah?</span>
        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">Skor: {score}</span>
      </div>
      <div className="font-math text-4xl font-extrabold text-slate-900 py-6 bg-slate-50 rounded-2xl border border-slate-200">
        {item.text}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => pick(true)}
          className="tactile-btn min-h-[60px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base cursor-pointer"
        >
          ✓ BENAR
        </button>
        <button
          type="button"
          onClick={() => pick(false)}
          className="tactile-btn min-h-[60px] rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-base cursor-pointer"
        >
          ✗ SALAH
        </button>
      </div>
    </div>
  );
};

/* ===========================
   MAIN 8-GAME ARCADE LAUNCHER
   =========================== */
interface MathGamesArcadeProps {
  childName: string;
  parentName?: string;
}

const GAMES_LIST: Array<{
  id: Exclude<GameId, 'menu'>;
  title: string;
  desc: string;
  badge: string;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'duel',
    title: 'Duel Berdua',
    desc: 'Ibu vs Anak atau Kakak vs Adik di 1 layar (hadap-hadapan!).',
    badge: '2 Pemain',
    color: 'from-rose-500 to-orange-500',
    icon: Swords,
  },
  {
    id: 'hujan',
    title: 'Hujan Angka',
    desc: 'Tangkap gelembung jawaban benar sebelum jatuh ke bawah!',
    badge: 'Favorit',
    color: 'from-sky-500 to-blue-600',
    icon: CloudRain,
  },
  {
    id: 'kilat',
    title: 'Kilat Hitung',
    desc: 'Balapan 45 detik menjawab soal hitung cepat sebanyak mungkin.',
    badge: 'Refleks',
    color: 'from-amber-500 to-orange-600',
    icon: Zap,
  },
  {
    id: 'pasangan',
    title: 'Pasangan Setara',
    desc: 'Cocokkan kartu soal dengan kartu hasilnya yang setara.',
    badge: 'Memori',
    color: 'from-emerald-500 to-teal-600',
    icon: Layers,
  },
  {
    id: 'misteri',
    title: 'Kotak Misteri',
    desc: 'Cari angka rahasia di dalam kotak [ ? ] × 7 = 56.',
    badge: 'Logika',
    color: 'from-indigo-500 to-violet-600',
    icon: HelpCircle,
  },
  {
    id: 'urutkan',
    title: 'Urutkan Bilangan',
    desc: 'Tap 5 angka acak dari paling kecil ke paling besar.',
    badge: 'Cepat',
    color: 'from-blue-500 to-cyan-600',
    icon: ArrowUpDown,
  },
  {
    id: 'jumlah',
    title: 'Cari Jumlahnya',
    desc: 'Pilih 2 angka yang jika dijumlahkan pas dengan target.',
    badge: 'Strategi',
    color: 'from-purple-500 to-pink-600',
    icon: Target,
  },
  {
    id: 'benarsalah',
    title: 'Benar atau Salah',
    desc: 'Tentukan dalam sekejap apakah jawaban di layar benar/salah!',
    badge: 'Kilat',
    color: 'from-teal-500 to-emerald-600',
    icon: CheckCheck,
  },
];

export const MathGamesArcade: React.FC<MathGamesArcadeProps> = ({ childName, parentName }) => {
  const [activeGame, setActiveGame] = useState<GameId>('menu');
  const [diff, setDiff] = useState<Diff>('sedang');
  const [coins, setCoins] = useState<number>(0);

  if (activeGame !== 'menu') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveGame('menu')}
            className="tactile-btn inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-extrabold cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" /> Pilih Game Lain (8 Game)
          </button>

          {activeGame !== 'duel' && (
            <div className="flex items-center gap-2">
              {(['mudah', 'sedang', 'sulit'] as Diff[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiff(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${
                    diff === d
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {d}
                </button>
              ))}
              <span className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-xs font-extrabold inline-flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" /> {coins}
              </span>
            </div>
          )}
        </div>

        {activeGame === 'duel' && <DuelMathGame childName={childName} parentName={parentName} />}
        {activeGame === 'hujan' && <HujanAngkaGame diff={diff} onAddCoins={(n) => setCoins((c) => c + n)} />}
        {activeGame === 'kilat' && <KilatHitungGame diff={diff} onAddCoins={(n) => setCoins((c) => c + n)} />}
        {activeGame === 'pasangan' && <PasanganSetaraGame diff={diff} onAddCoins={(n) => setCoins((c) => c + n)} />}
        {activeGame === 'misteri' && <KotakMisteriGame diff={diff} onAddCoins={(n) => setCoins((c) => c + n)} />}
        {activeGame === 'urutkan' && <UrutkanGame diff={diff} onAddCoins={(n) => setCoins((c) => c + n)} />}
        {activeGame === 'jumlah' && <CariJumlahGame diff={diff} onAddCoins={(n) => setCoins((c) => c + n)} />}
        {activeGame === 'benarsalah' && <BenarSalahGame diff={diff} onAddCoins={(n) => setCoins((c) => c + n)} />}
      </div>
    );
  }

  return (
    <div className="liquid-glass rounded-[32px] p-5 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            8 Game Hitung Lengkap · Belajar Sambil Bermain
          </span>
          <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Pilih Game Seru untuk {childName}
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Lengkap 8 game: Duel Berdua (Ibu vs Anak), Hujan Angka, Kilat Hitung, Pasangan Setara, Kotak Misteri, Urutkan Bilangan, Cari Jumlahnya &amp; Benar atau Salah!
          </p>
        </div>

        <div className="px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold inline-flex items-center gap-1.5">
          <Coins className="w-4 h-4 text-amber-500" /> {coins} Koin Sesi Ini
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {GAMES_LIST.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className="liquid-glass-card group p-5 rounded-3xl text-left flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${g.color} text-white flex items-center justify-center shadow-md`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-extrabold text-slate-700">
                    {g.badge}
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-base group-hover:text-indigo-700 transition-colors">
                    {g.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{g.desc}</p>
                </div>
              </div>
              <span className="text-xs font-extrabold text-indigo-600">Main Sekarang →</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
