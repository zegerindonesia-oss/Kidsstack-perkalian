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
  Heart,
  Clock,
  Flame,
  Check,
  X,
  ArrowUpRight,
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

/* Shared Heart Lives Indicator (Zero Emojis) */
const LivesHearts: React.FC<{ lives: number; max?: number }> = ({ lives, max = 3 }) => (
  <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80">
    {Array.from({ length: max }).map((_, idx) => (
      <Heart
        key={idx}
        className={`w-3.5 h-3.5 transition-all ${
          idx < lives
            ? 'text-rose-500 fill-rose-500 scale-100'
            : 'text-slate-200 fill-slate-200 scale-90'
        }`}
      />
    ))}
  </div>
);

/* ===========================
   1. HUJAN ANGKA (FALLING GLASS ORBS)
   =========================== */
const HujanAngkaGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const [eq, setEq] = useState(() => makeEq(diff));
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [bubbles, setBubbles] = useState<Array<{ id: number; val: number; x: number; y: number }>>([]);
  const [over, setOver] = useState(false);
  const [flash, setFlash] = useState<'ok' | 'err' | null>(null);

  const spawnRound = (nextEq: { q: string; a: number }) => {
    const opts = make4Opts(nextEq.a);
    const lanes = [14, 38, 62, 86];
    setBubbles(
      opts.map((val, idx) => ({
        id: Date.now() + idx,
        val,
        x: lanes[idx],
        y: -rInt(2, 26),
      }))
    );
  };

  useEffect(() => {
    const initial = makeEq(diff);
    setEq(initial);
    setScore(0);
    setStreak(0);
    setLives(3);
    setOver(false);
    spawnRound(initial);
  }, [diff]);

  useEffect(() => {
    if (over) return;
    const speed = diff === 'mudah' ? 1.3 : diff === 'sedang' ? 1.85 : 2.45;
    const timer = window.setInterval(() => {
      setBubbles((prev) => {
        const moved = prev.map((b) => ({ ...b, y: b.y + speed }));
        const missedCorrect = moved.some((b) => b.val === eq.a && b.y >= 92);
        if (missedCorrect) {
          sound.wrong();
          setStreak(0);
          setFlash('err');
          window.setTimeout(() => setFlash(null), 320);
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
      setStreak((st) => st + 1);
      onAddCoins(2);
      setFlash('ok');
      window.setTimeout(() => setFlash(null), 260);
      const next = makeEq(diff);
      setEq(next);
      spawnRound(next);
    } else {
      sound.wrong();
      setStreak(0);
      setFlash('err');
      window.setTimeout(() => setFlash(null), 320);
      setLives((l) => {
        const nl = l - 1;
        if (nl <= 0) setOver(true);
        return nl;
      });
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-3.5">
      {/* Unified HUD Header */}
      <div
        className={`game-stage px-5 py-4 rounded-[26px] flex items-center justify-between gap-3 transition-all ${
          flash === 'ok'
            ? 'ring-2 ring-emerald-500/50'
            : flash === 'err'
            ? 'ring-2 ring-rose-500/50 animate-game-shake'
            : ''
        }`}
      >
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Tangkap Jawaban
          </div>
          <div className="font-math text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {eq.q} <span className="text-slate-400 font-normal">=</span>{' '}
            <span className="text-blue-600">?</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 font-math text-xs font-bold animate-game-pop">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {streak}
            </span>
          )}
          <LivesHearts lives={lives} />
          <div className="px-3 py-1.5 rounded-full bg-slate-900 text-white font-math text-xs font-bold">
            {score}
          </div>
        </div>
      </div>

      {/* Frosted Sky Arena */}
      <div className="relative h-[400px] rounded-[32px] overflow-hidden bg-gradient-to-b from-slate-100/90 via-sky-50/75 to-blue-100/65 backdrop-blur-2xl border border-white shadow-[inset_0_2px_0_rgba(255,255,255,1),0_20px_48px_-16px_rgba(15,23,42,0.12)] select-none">
        {/* Subtle Architectural Lane Guides */}
        <div className="absolute inset-0 grid grid-cols-4 pointer-events-none opacity-40">
          <div className="border-r border-slate-300/40" />
          <div className="border-r border-slate-300/40" />
          <div className="border-r border-slate-300/40" />
          <div />
        </div>

        {over ? (
          <div className="absolute inset-0 bg-white/85 backdrop-blur-xl flex flex-col items-center justify-center text-slate-900 p-6 text-center gap-4 animate-game-pop">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Sesi Selesai
              </div>
              <div className="font-math text-3xl font-extrabold text-slate-900 mt-0.5">
                Skor {score}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = makeEq(diff);
                setEq(next);
                setScore(0);
                setStreak(0);
                setLives(3);
                setOver(false);
                spawnRound(next);
              }}
              className="game-key-dark px-6 py-3 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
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
              className="game-orb absolute w-[70px] h-[70px] rounded-full font-math text-2xl font-extrabold text-slate-900 flex items-center justify-center cursor-pointer active:scale-90 transition-transform hover:border-blue-400"
            >
              {b.val}
            </button>
          ))
        )}

        <div className="absolute bottom-3 inset-x-4 flex justify-center pointer-events-none">
          <span className="px-3.5 py-1 rounded-full bg-white/80 backdrop-blur-md border border-slate-200/70 text-[11px] font-semibold text-slate-500">
            Sentuh gelembung jawaban sebelum melewati garis bawah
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
  const [streak, setStreak] = useState(0);
  const [eq, setEq] = useState(() => makeEq(diff));
  const [flash, setFlash] = useState<'ok' | 'err' | null>(null);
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
      setStreak((st) => st + 1);
      onAddCoins(2);
      setFlash('ok');
      window.setTimeout(() => setFlash(null), 200);
      setEq(makeEq(diff));
    } else {
      sound.wrong();
      setStreak(0);
      setFlash('err');
      window.setTimeout(() => setFlash(null), 280);
    }
  };

  const pct = Math.round((timeLeft / 45) * 100);

  return (
    <div
      className={`max-w-md mx-auto game-stage rounded-[32px] p-6 sm:p-7 space-y-6 ${
        flash === 'err' ? 'animate-game-shake' : ''
      }`}
    >
      {/* HUD */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-math ${
              timeLeft <= 10
                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Clock className="w-3.5 h-3.5" /> {timeLeft}d
          </span>
          <div className="flex items-center gap-2">
            {streak >= 2 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-math">
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {streak}
              </span>
            )}
            <span className="px-3 py-1 rounded-full bg-slate-900 text-white font-math">
              {score}
            </span>
          </div>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              timeLeft <= 10 ? 'bg-rose-500' : 'bg-blue-600'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {timeLeft <= 0 ? (
        <div className="py-6 text-center space-y-4 animate-game-pop">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-7 h-7" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Waktu Habis
            </div>
            <div className="font-math text-3xl font-extrabold text-slate-900 mt-1">
              Skor {score}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setTimeLeft(45);
              setScore(0);
              setStreak(0);
              setEq(makeEq(diff));
            }}
            className="game-key-dark px-6 py-3 rounded-2xl text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Ulangi 45 Detik
          </button>
        </div>
      ) : (
        <>
          <div
            className={`game-well rounded-2xl py-8 text-center transition-colors ${
              flash === 'ok' ? 'ring-2 ring-emerald-500/40' : ''
            }`}
          >
            <div className="font-math text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
              {eq.q} <span className="text-slate-400 font-normal">=</span>{' '}
              <span className="text-blue-600">?</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {opts.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => handlePick(o)}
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

/* ===========================
   3. PASANGAN SETARA (MATCHING)
   =========================== */
const PasanganSetaraGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const buildDeck = () => {
    const pairs: Array<{ id: string; key: number; label: string; matched: boolean }> = [];
    const used = new Set<number>();
    while (used.size < 4) {
      const e = makeEq(diff);
      if (!used.has(e.a)) {
        used.add(e.a);
        pairs.push({ id: `q-${e.a}`, key: e.a, label: e.q, matched: false });
        pairs.push({ id: `a-${e.a}`, key: e.a, label: String(e.a), matched: false });
      }
    }
    return shuffle(pairs);
  };

  const [cards, setCards] = useState(buildDeck);
  const [selected, setSelected] = useState<string[]>([]);
  const [rounds, setRounds] = useState(0);

  const handleTap = (id: string) => {
    const card = cards.find((c) => c.id === id);
    if (!card || card.matched || selected.includes(id) || selected.length >= 2) return;
    const nextSel = [...selected, id];
    setSelected(nextSel);
    if (nextSel.length === 2) {
      const c1 = cards.find((c) => c.id === nextSel[0])!;
      const c2 = cards.find((c) => c.id === nextSel[1])!;
      if (c1.key === c2.key) {
        sound.correct();
        onAddCoins(3);
        const updated = cards.map((c) =>
          c.key === c1.key ? { ...c, matched: true } : c
        );
        setCards(updated);
        setSelected([]);
        if (updated.every((c) => c.matched)) {
          setRounds((r) => r + 1);
          window.setTimeout(() => setCards(buildDeck()), 650);
        }
      } else {
        sound.wrong();
        window.setTimeout(() => setSelected([]), 450);
      }
    }
  };

  return (
    <div className="max-w-lg mx-auto game-stage rounded-[32px] p-6 sm:p-7 space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Memori &amp; Kesetaraan
          </div>
          <div className="text-sm font-bold text-slate-700 mt-0.5">
            Pilih 2 kartu soal dan hasil yang sama
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-slate-900 text-white font-math text-xs font-bold">
          {rounds} Ronde
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {cards.map((c) => {
          const isSel = selected.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleTap(c.id)}
              disabled={c.matched}
              className={`min-h-[82px] rounded-2xl font-math text-lg font-extrabold transition-all cursor-pointer ${
                c.matched
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-600/70 scale-95'
                  : isSel
                  ? 'bg-blue-600 text-white border border-blue-700 border-b-4 border-b-blue-800 shadow-md -translate-y-0.5'
                  : 'game-key text-slate-900'
              }`}
            >
              {c.matched ? <Check className="w-5 h-5 mx-auto" /> : c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ===========================
   4. KOTAK MISTERI ([ ? ] × b = c)
   =========================== */
const KotakMisteriGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const build = () => {
    const a = diff === 'mudah' ? rInt(2, 6) : diff === 'sedang' ? rInt(3, 9) : rInt(4, 10);
    const b = diff === 'mudah' ? rInt(2, 6) : diff === 'sedang' ? rInt(3, 9) : rInt(5, 10);
    return { text: `? × ${b} = ${a * b}`, b, result: a * b, ans: a, opts: make4Opts(a) };
  };
  const [q, setQ] = useState(build);
  const [score, setScore] = useState(0);
  const [err, setErr] = useState(false);

  const pick = (v: number) => {
    if (v === q.ans) {
      sound.correct();
      setScore((s) => s + 10);
      onAddCoins(2);
      setQ(build());
    } else {
      sound.wrong();
      setErr(true);
      window.setTimeout(() => setErr(false), 300);
    }
  };

  return (
    <div
      className={`max-w-md mx-auto game-stage rounded-[32px] p-6 sm:p-7 space-y-6 ${
        err ? 'animate-game-shake' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Logika Aljabar Awal
          </div>
          <div className="text-sm font-bold text-slate-700 mt-0.5">
            Temukan angka di dalam kotak
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-slate-900 text-white font-math text-xs font-bold">
          {score}
        </span>
      </div>

      <div className="game-well rounded-2xl py-7 flex items-center justify-center gap-3 font-math text-4xl font-extrabold text-slate-900">
        <span className="w-14 h-14 rounded-2xl bg-blue-600/10 border-2 border-dashed border-blue-500 text-blue-600 flex items-center justify-center">
          ?
        </span>
        <span className="text-slate-400 font-normal">×</span>
        <span>{q.b}</span>
        <span className="text-slate-400 font-normal">=</span>
        <span>{q.result}</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {q.opts.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => pick(o)}
            className="game-key min-h-[62px] rounded-2xl font-math text-2xl font-extrabold text-slate-900 cursor-pointer"
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
};

/* ===========================
   5. URUTKAN BILANGAN (ASCENDING)
   =========================== */
const UrutkanGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const build = () => {
    const max = diff === 'mudah' ? 30 : diff === 'sedang' ? 99 : 250;
    const set = new Set<number>();
    while (set.size < 5) set.add(rInt(2, max));
    return shuffle(Array.from(set));
  };
  const [nums, setNums] = useState(build);
  const [picked, setPicked] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [err, setErr] = useState(false);

  const sorted = useMemo(() => [...nums].sort((a, b) => a - b), [nums]);

  const handleTap = (n: number) => {
    if (picked.includes(n)) return;
    const expected = sorted[picked.length];
    if (n === expected) {
      sound.correct();
      const next = [...picked, n];
      setPicked(next);
      if (next.length === nums.length) {
        setScore((s) => s + 15);
        onAddCoins(3);
        window.setTimeout(() => {
          setNums(build());
          setPicked([]);
        }, 480);
      }
    } else {
      sound.wrong();
      setErr(true);
      window.setTimeout(() => setErr(false), 300);
    }
  };

  return (
    <div
      className={`max-w-lg mx-auto game-stage rounded-[32px] p-6 sm:p-7 space-y-6 ${
        err ? 'animate-game-shake' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Urutan Bilangan
          </div>
          <div className="text-sm font-bold text-slate-700 mt-0.5">
            Ketuk dari paling kecil ke paling besar
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-slate-900 text-white font-math text-xs font-bold">
          {score}
        </span>
      </div>

      {/* Sequence Slots */}
      <div className="grid grid-cols-5 gap-2">
        {nums.map((_, i) => (
          <div
            key={i}
            className={`h-11 rounded-xl flex items-center justify-center font-math text-base font-extrabold transition-all ${
              picked[i] !== undefined
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 animate-game-pop'
                : 'game-well text-slate-300'
            }`}
          >
            {picked[i] ?? i + 1}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-2.5">
        {nums.map((n) => {
          const done = picked.includes(n);
          return (
            <button
              key={n}
              type="button"
              disabled={done}
              onClick={() => handleTap(n)}
              className={`min-h-[68px] rounded-2xl font-math text-xl font-extrabold cursor-pointer transition-all ${
                done
                  ? 'bg-slate-100 text-slate-300 border border-slate-200/60 scale-95'
                  : 'game-key text-slate-900'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ===========================
   6. CARI JUMLAHNYA (NUMBER BONDS)
   =========================== */
const CariJumlahGame: React.FC<{ diff: Diff; onAddCoins: (n: number) => void }> = ({
  diff,
  onAddCoins,
}) => {
  const build = () => {
    const target = diff === 'mudah' ? rInt(10, 20) : diff === 'sedang' ? rInt(20, 50) : rInt(50, 120);
    const a = rInt(2, Math.floor(target / 2));
    const b = target - a;
    const pool = [a, b];
    while (pool.length < 6) {
      const cand = rInt(2, target - 1);
      if (!pool.includes(cand)) pool.push(cand);
    }
    return { target, pool: shuffle(pool) };
  };
  const [round, setRound] = useState(build);
  const [sel, setSel] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [err, setErr] = useState(false);

  const handleTap = (idx: number) => {
    if (sel.includes(idx)) {
      setSel(sel.filter((i) => i !== idx));
      return;
    }
    const next = [...sel, idx];
    setSel(next);
    if (next.length === 2) {
      const sum = round.pool[next[0]] + round.pool[next[1]];
      if (sum === round.target) {
        sound.correct();
        setScore((s) => s + 15);
        onAddCoins(3);
        window.setTimeout(() => {
          setRound(build());
          setSel([]);
        }, 380);
      } else {
        sound.wrong();
        setErr(true);
        window.setTimeout(() => {
          setSel([]);
          setErr(false);
        }, 380);
      }
    }
  };

  return (
    <div
      className={`max-w-md mx-auto game-stage rounded-[32px] p-6 sm:p-7 space-y-6 ${
        err ? 'animate-game-shake' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Strategi Penjumlahan
          </div>
          <div className="text-sm font-bold text-slate-700 mt-0.5">
            Pilih 2 angka yang berjumlah tepat
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-slate-900 text-white font-math text-xs font-bold">
          {score}
        </span>
      </div>

      <div className="game-well rounded-2xl py-5 text-center">
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Target Jumlah
        </div>
        <div className="font-math text-5xl font-extrabold text-blue-600 mt-0.5">
          {round.target}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {round.pool.map((n, idx) => {
          const isSel = sel.includes(idx);
          return (
            <button
              key={`${idx}-${n}`}
              type="button"
              onClick={() => handleTap(idx)}
              className={`min-h-[64px] rounded-2xl font-math text-2xl font-extrabold cursor-pointer transition-all ${
                isSel
                  ? 'bg-blue-600 text-white border border-blue-700 border-b-4 border-b-blue-800 shadow-md -translate-y-0.5'
                  : 'game-key text-slate-900'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ===========================
   7. BENAR ATAU SALAH (TRUE/FALSE)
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
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'err' | null>(null);

  const pick = (ans: boolean) => {
    if (ans === item.isTrue) {
      sound.correct();
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
      onAddCoins(2);
      setFlash('ok');
    } else {
      sound.wrong();
      setStreak(0);
      setFlash('err');
    }
    window.setTimeout(() => setFlash(null), 240);
    setItem(build());
  };

  return (
    <div
      className={`max-w-md mx-auto game-stage rounded-[32px] p-6 sm:p-7 space-y-6 ${
        flash === 'err' ? 'animate-game-shake' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Cek Cepat
          </div>
          <div className="text-sm font-bold text-slate-700 mt-0.5">
            Apakah persamaan ini benar?
          </div>
        </div>
        <div className="flex items-center gap-2">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-math text-xs font-bold">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {streak}
            </span>
          )}
          <span className="px-3 py-1.5 rounded-full bg-slate-900 text-white font-math text-xs font-bold">
            {score}
          </span>
        </div>
      </div>

      <div
        className={`game-well rounded-2xl py-8 text-center font-math text-4xl font-extrabold text-slate-900 transition-all ${
          flash === 'ok' ? 'ring-2 ring-emerald-500/40' : ''
        }`}
      >
        {item.text}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => pick(true)}
          className="min-h-[62px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 border border-emerald-700 border-b-4 border-b-emerald-800 active:translate-y-[3px] active:border-b text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <Check className="w-4 h-4 stroke-[2.5]" /> Benar
        </button>
        <button
          type="button"
          onClick={() => pick(false)}
          className="min-h-[62px] rounded-2xl bg-rose-600 hover:bg-rose-700 border border-rose-700 border-b-4 border-b-rose-800 active:translate-y-[3px] active:border-b text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          <X className="w-4 h-4 stroke-[2.5]" /> Salah
        </button>
      </div>
    </div>
  );
};

/* ===========================
   MAIN 8-GAME BENTO ARCADE LAUNCHER
   =========================== */
interface MathGamesArcadeProps {
  childName: string;
  parentName?: string;
}

const OTHER_GAMES: Array<{
  id: Exclude<GameId, 'menu' | 'duel' | 'hujan'>;
  title: string;
  desc: string;
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'kilat',
    title: 'Kilat Hitung',
    desc: 'Sprint 45 detik menjawab soal hitung cepat sebanyak mungkin.',
    tag: 'Refleks',
    icon: Zap,
  },
  {
    id: 'pasangan',
    title: 'Pasangan Setara',
    desc: 'Cocokkan kartu operasi hitung dengan kartu hasilnya.',
    tag: 'Memori',
    icon: Layers,
  },
  {
    id: 'misteri',
    title: 'Kotak Misteri',
    desc: 'Temukan angka tersembunyi di dalam persamaan perkalian.',
    tag: 'Logika',
    icon: HelpCircle,
  },
  {
    id: 'urutkan',
    title: 'Urutkan Bilangan',
    desc: 'Susun 5 bilangan acak dari terkecil hingga terbesar.',
    tag: 'Fokus',
    icon: ArrowUpDown,
  },
  {
    id: 'jumlah',
    title: 'Cari Jumlahnya',
    desc: 'Pilih 2 bilangan yang jika dijumlahkan pas dengan target.',
    tag: 'Strategi',
    icon: Target,
  },
  {
    id: 'benarsalah',
    title: 'Benar atau Salah',
    desc: 'Putuskan dalam sekejap apakah persamaan di layar tepat.',
    tag: 'Kilat',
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
            className="game-key inline-flex items-center gap-2 px-4 py-2 rounded-xl text-slate-800 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Semua Game (8)
          </button>

          {activeGame !== 'duel' && (
            <div className="flex items-center gap-2">
              <div className="inline-flex p-1 rounded-xl bg-slate-100/90 border border-slate-200/70">
                {(['mudah', 'sedang', 'sulit'] as Diff[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDiff(d)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                      diff === d
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-800 font-math text-xs font-bold inline-flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-500" /> {coins}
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
    <div className="game-stage rounded-[32px] p-5 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Arcade Berhitung · 8 Permainan Interaktif
          </div>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Arena Bermain {childName}
          </h3>
        </div>

        <div className="px-3.5 py-2 rounded-2xl bg-amber-50/90 border border-amber-200/70 text-amber-800 text-xs font-bold inline-flex items-center gap-1.5">
          <Coins className="w-4 h-4 text-amber-500" />
          <span className="font-math">{coins}</span> Koin Sesi
        </div>
      </div>

      {/* Asymmetric Bento Grid: 2 Featured Hero Cards on Top */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Featured 1: Duel Berdua */}
        <button
          type="button"
          onClick={() => setActiveGame('duel')}
          className="group relative overflow-hidden rounded-[28px] bg-slate-900 text-white p-6 text-left flex flex-col justify-between gap-6 min-h-[210px] cursor-pointer transition-all duration-300 hover:-translate-y-1 shadow-elevated"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 max-w-[68%]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-slate-200">
                <Swords className="w-3 h-3" /> 2 Pemain · Ibu vs Anak
              </span>
              <h4 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Duel Berdua
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Layar terbagi 2 hadap-hadapan di 1 HP atau tablet. Adu cepat menjawab soal bareng anak!
              </p>
            </div>

            {/* Live Miniature Tabletop Graphic */}
            <div className="hidden sm:flex flex-col w-24 rounded-2xl overflow-hidden border border-white/15 bg-white/5 shrink-0 shadow-inner">
              <div className="p-2 bg-rose-500/20 text-center font-math text-[10px] font-bold text-rose-200 rotate-180">
                7 × 8
              </div>
              <div className="h-px bg-white/20" />
              <div className="p-2 bg-blue-500/20 text-center font-math text-[10px] font-bold text-blue-200">
                7 × 8
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <span className="text-xs font-bold text-white/90">Mulai Duel Tabletop</span>
            <span className="w-8 h-8 rounded-full bg-white text-slate-900 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </button>

        {/* Featured 2: Hujan Angka */}
        <button
          type="button"
          onClick={() => setActiveGame('hujan')}
          className="group relative overflow-hidden rounded-[28px] bg-gradient-to-br from-sky-50 via-white to-blue-50/90 border border-slate-200/80 p-6 text-left flex flex-col justify-between gap-6 min-h-[210px] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 shadow-card"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 max-w-[68%]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-600/10 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                <CloudRain className="w-3 h-3" /> Favorit Anak
              </span>
              <h4 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Hujan Angka
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tangkap gelembung kaca jawaban benar sebelum jatuh melewati batas bawah layar.
              </p>
            </div>

            {/* Live Miniature Glass Orbs Graphic */}
            <div className="hidden sm:grid grid-cols-2 gap-1.5 shrink-0 pt-1">
              <span className="game-orb w-9 h-9 rounded-full flex items-center justify-center font-math text-xs font-extrabold text-slate-800">
                24
              </span>
              <span className="game-orb w-9 h-9 rounded-full flex items-center justify-center font-math text-xs font-extrabold text-blue-600 translate-y-2">
                36
              </span>
              <span className="game-orb w-9 h-9 rounded-full flex items-center justify-center font-math text-xs font-extrabold text-slate-800 -translate-y-1">
                18
              </span>
              <span className="game-orb w-9 h-9 rounded-full flex items-center justify-center font-math text-xs font-extrabold text-slate-800 translate-y-1">
                42
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
            <span className="text-xs font-bold text-blue-700">Mainkan Hujan Angka</span>
            <span className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
        </button>
      </div>

      {/* 6 Secondary Games: Clean Architectural Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {OTHER_GAMES.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGame(g.id)}
              className="group p-5 rounded-3xl bg-white/85 hover:bg-white border border-slate-200/80 hover:border-slate-300 shadow-2xs hover:shadow-card text-left flex flex-col justify-between gap-4 cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-slate-100 group-hover:bg-slate-900 text-slate-700 group-hover:text-white flex items-center justify-center transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {g.tag}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base tracking-tight">
                    {g.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{g.desc}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-slate-600 group-hover:text-blue-600 transition-colors pt-2 border-t border-slate-100">
                <span>Buka Game</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
