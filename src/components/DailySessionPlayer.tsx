import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Flame,
  Lightbulb,
  Swords,
  Trophy,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { type IslandModule } from '../data/curriculum';
import { recordFactAttempt, type MasteryGrid } from '../lib/storage';
import { Numpad } from './Numpad';
import { MonsterArtwork } from './MonsterArtwork';
import { sound } from '../lib/sound';

interface DailySessionPlayerProps {
  island: IslandModule;
  dayNumber: number;
  mode: 'daily' | 'bonus';
  initialGrid: MasteryGrid;
  onComplete: (updatedGrid: MasteryGrid, tamedBoss: boolean) => void;
  onExit: () => void;
}

type SessionPhase = 'warmup' | 'lesson' | 'core' | 'boss' | 'summary';

const WARMUP_BASE: Array<[number, number]> = [
  [2, 4], [5, 3], [10, 6], [2, 7], [5, 6],
];

export const DailySessionPlayer: React.FC<DailySessionPlayerProps> = ({
  island,
  dayNumber,
  mode,
  initialGrid,
  onComplete,
  onExit,
}) => {
  const [phase, setPhase] = useState<SessionPhase>(mode === 'bonus' ? 'core' : 'warmup');
  const [grid, setGrid] = useState<MasteryGrid>(initialGrid);

  // Build question queues
  const [warmupQueue] = useState<Array<[number, number]>>(() => WARMUP_BASE);
  const [coreQueue, setCoreQueue] = useState<Array<[number, number]>>(() => {
    // Incremental rehearsal: interleave island's target facts with familiar anchor facts
    const anchors: Array<[number, number]> = [[2, 5], [10, 3], [2, 6], [5, 4]];
    const mixed: Array<[number, number]> = [];
    const targets = island.targetFacts.slice(0, 6);
    targets.forEach((tf, idx) => {
      mixed.push(tf);
      if (idx % 2 === 1) {
        mixed.push(anchors[idx % anchors.length]);
      }
    });
    return mixed;
  });

  const [qIndex, setQIndex] = useState<number>(0);
  const [inputVal, setInputVal] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong'; text?: string } | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState<number>(0);
  const [sessionTotal, setSessionTotal] = useState<number>(0);
  const [fastCount, setFastCount] = useState<number>(0);
  const questionStartRef = useRef<number>(Date.now());

  // Boss state
  const [bossHp, setBossHp] = useState<number>(3);
  const [bossFlip, setBossFlip] = useState<boolean>(false);
  const [bossAnim, setBossAnim] = useState<'idle' | 'hit' | 'tamed'>('idle');

  const activeQueue = phase === 'warmup' ? warmupQueue : coreQueue;
  const currentFact: [number, number] =
    phase === 'boss'
      ? bossFlip
        ? [island.bossFact[1], island.bossFact[0]]
        : island.bossFact
      : activeQueue[qIndex] ?? [3, 4];

  const moveNext = useCallback(
    (wasWrong: boolean, fact: [number, number]) => {
      setInputVal('');
      setFeedback(null);
      questionStartRef.current = Date.now();

      if (phase === 'warmup') {
        if (qIndex + 1 >= warmupQueue.length) {
          setQIndex(0);
          setPhase('lesson');
        } else {
          setQIndex((i) => i + 1);
        }
      } else if (phase === 'core') {
        let nextLen = coreQueue.length;
        if (wasWrong && coreQueue.length < 14) {
          // Missed fact reappears a few questions later
          setCoreQueue((prev) => [...prev, fact]);
          nextLen = coreQueue.length + 1;
        }
        if (qIndex + 1 >= nextLen) {
          setQIndex(0);
          if (mode === 'bonus') {
            sound.victory();
            setPhase('summary');
          } else {
            setPhase('boss');
          }
        } else {
          setQIndex((i) => i + 1);
        }
      }
    },
    [phase, qIndex, warmupQueue.length, coreQueue.length, mode]
  );

  const handleDigit = useCallback(
    (d: string) => {
      if (feedback) return;
      const [a, b] = currentFact;
      const expected = String(a * b);
      const nextVal = inputVal + d;
      setInputVal(nextVal);

      if (nextVal.length >= expected.length) {
        const elapsed = Date.now() - questionStartRef.current;
        const isCorrect = nextVal === expected;
        setGrid((prev) => recordFactAttempt(prev, a, b, isCorrect, elapsed));
        setSessionTotal((t) => t + 1);

        if (phase === 'boss') {
          if (isCorrect) {
            sound.hitBoss();
            setSessionCorrect((c) => c + 1);
            if (elapsed <= 3000) setFastCount((f) => f + 1);
            setBossAnim('hit');
            const nextHp = bossHp - 1;
            setBossHp(nextHp);
            setFeedback({ type: 'correct', text: nextHp === 0 ? `${island.bossName} berhasil dijinakkan!` : 'Serangan tepat!' });

            window.setTimeout(() => {
              setInputVal('');
              setFeedback(null);
              questionStartRef.current = Date.now();
              if (nextHp <= 0) {
                setBossAnim('tamed');
                sound.victory();
                window.setTimeout(() => setPhase('summary'), 750);
              } else {
                setBossAnim('idle');
                setBossFlip((f) => !f);
              }
            }, 460);
          } else {
            sound.wrong();
            setFeedback({ type: 'wrong', text: `${a} × ${b} = ${expected}` });
            window.setTimeout(() => {
              setInputVal('');
              setFeedback(null);
              questionStartRef.current = Date.now();
            }, 820);
          }
          return;
        }

        if (isCorrect) {
          sound.correct();
          setSessionCorrect((c) => c + 1);
          if (elapsed <= 3000) setFastCount((f) => f + 1);
          setFeedback({
            type: 'correct',
            text: elapsed <= 3000 ? `Lancar! (${(elapsed / 1000).toFixed(1)}d)` : `Benar (${(elapsed / 1000).toFixed(1)}d)`,
          });
          window.setTimeout(() => moveNext(false, currentFact), 320);
        } else {
          sound.wrong();
          setFeedback({ type: 'wrong', text: `${a} × ${b} = ${expected}` });
          window.setTimeout(() => moveNext(true, currentFact), 850);
        }
      }
    },
    [feedback, currentFact, inputVal, phase, bossHp, island.bossName, moveNext]
  );

  const handleSkip = useCallback(() => {
    if (feedback || phase === 'boss') return;
    const [a, b] = currentFact;
    setGrid((prev) => recordFactAttempt(prev, a, b, false, 4500));
    setSessionTotal((t) => t + 1);
    moveNext(true, currentFact);
  }, [feedback, phase, currentFact, moveNext]);

  const monsterVariant =
    island.id === 'peta-awal'
      ? 'spiky'
      : island.id === 'jurus-kilat'
        ? 'golem'
        : island.id === 'pulau-3-4'
          ? 'horned'
          : island.id === 'pulau-6-8'
            ? 'dragon'
            : 'king';

  const phaseSteps =
    mode === 'bonus'
      ? [{ id: 'core', label: 'Ronde Bonus' }]
      : [
          { id: 'warmup', label: '1. Pemanasan (2 mnt)' },
          { id: 'lesson', label: '2. Jurus Baru (3 mnt)' },
          { id: 'core', label: '3. Latihan Inti (5 mnt)' },
          { id: 'boss', label: '4. Makhluk Bandel' },
        ];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={onExit}
          className="tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Keluar Sesi
        </button>

        <div className="text-right">
          <div className="text-xs font-bold text-blue-600">
            {mode === 'bonus' ? 'Ronde Bonus Harian' : `Hari ke-${dayNumber} · ${island.name}`}
          </div>
          <div className="text-[11px] text-slate-500">Target kelancaran: ≤ 3 detik</div>
        </div>
      </div>

      {/* Phase Stepper */}
      {phase !== 'summary' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {phaseSteps.map((s) => {
            const isCurrent = phase === s.id;
            return (
              <div
                key={s.id}
                className={`px-3 py-2 rounded-xl text-xs font-bold text-center border transition-all ${
                  isCurrent
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-slate-500 border-slate-200'
                }`}
              >
                {s.label}
              </div>
            );
          })}
        </div>
      )}

      {/* Main Session Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-elevated p-6 sm:p-8">
        <AnimatePresence mode="wait">
          {/* PHASE: LESSON */}
          {phase === 'lesson' && (
            <motion.div
              key="lesson"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center max-w-md mx-auto"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold mb-4">
                <Lightbulb className="w-3.5 h-3.5" /> Jurus Baru Hari Ini
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">
                {island.bossTrickTitle}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                {island.bossTrickBody}
              </p>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2.5 mb-6">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Jurus yang dipelajari di {island.name}
                </div>
                {island.tricks.map((trick) => (
                  <div key={trick} className="flex items-center gap-2.5 text-sm font-semibold text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{trick}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.correct();
                  setQIndex(0);
                  questionStartRef.current = Date.now();
                  setPhase('core');
                }}
                className="tactile-btn w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Paham! Mulai Latihan Inti <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {/* PHASE: WARMUP / CORE / BOSS */}
          {(phase === 'warmup' || phase === 'core' || phase === 'boss') && (
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-md mx-auto text-center"
            >
              {phase === 'boss' ? (
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600">
                      <Swords className="w-3.5 h-3.5" /> {island.bossName}
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((hp) => (
                        <span
                          key={hp}
                          className={`w-6 h-2.5 rounded-full transition-all ${
                            hp <= bossHp ? 'bg-rose-500' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <MonsterArtwork variant={monsterVariant} state={bossAnim} size={86} />
                </div>
              ) : (
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-1.5">
                    <span className="inline-flex items-center gap-1 text-blue-600">
                      {phase === 'warmup' ? <Flame className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                      {phase === 'warmup' ? 'Pemanasan' : mode === 'bonus' ? 'Ronde Bonus' : 'Latihan Inti'}
                    </span>
                    <span className="font-math">
                      Soal {qIndex + 1} / {activeQueue.length}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-300"
                      style={{ width: `${((qIndex + 1) / activeQueue.length) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Equation Box */}
              <div
                className={`p-6 rounded-2xl border-2 transition-colors mb-5 ${
                  feedback?.type === 'wrong'
                    ? 'bg-rose-50 border-rose-300'
                    : feedback?.type === 'correct'
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <div className="font-math text-4xl sm:text-5xl font-bold text-slate-900 flex items-center justify-center gap-3">
                  <span>
                    {currentFact[0]} × {currentFact[1]} =
                  </span>
                  <span className="min-w-[70px] inline-block text-blue-600 border-b-4 border-blue-500/40">
                    {inputVal || '_'.repeat(String(currentFact[0] * currentFact[1]).length)}
                  </span>
                </div>
                <div className="h-5 mt-2">
                  {feedback?.type === 'wrong' && (
                    <p className="text-sm font-bold text-rose-600 font-math">{feedback.text}</p>
                  )}
                  {feedback?.type === 'correct' && (
                    <p className="text-sm font-bold text-emerald-600">{feedback.text}</p>
                  )}
                </div>
              </div>

              <Numpad
                onDigit={handleDigit}
                onBackspace={() => setInputVal((v) => v.slice(0, -1))}
                onSkip={phase === 'boss' ? undefined : handleSkip}
                showSkip={phase !== 'boss'}
                disabled={Boolean(feedback)}
              />
            </motion.div>
          )}

          {/* PHASE: SUMMARY */}
          {phase === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center max-w-md mx-auto"
            >
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {mode === 'bonus' ? 'Ronde Bonus Tuntas!' : `Sesi Hari ke-${dayNumber} Selesai!`}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 mb-6">
                {mode === 'bonus'
                  ? 'Latihan tambahan tercatat di Peta 10×10 tanpa mengubah jadwal harian.'
                  : `${island.bossName} (${island.bossFact[0]} × ${island.bossFact[1]}) berhasil dijinakkan! Peta 10×10 otomatis diperbarui.`}
              </p>

              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="font-math text-2xl font-extrabold text-slate-900">{sessionTotal}</div>
                  <div className="text-xs text-slate-500">Total soal</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="font-math text-2xl font-extrabold text-emerald-700">
                    {sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 100}%
                  </div>
                  <div className="text-xs text-emerald-700/80">Akurasi</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200">
                  <div className="font-math text-2xl font-extrabold text-blue-700">{fastCount}</div>
                  <div className="text-xs text-blue-700/80">Lancar ≤3d</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onComplete(grid, mode === 'daily')}
                className="tactile-btn w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer"
              >
                Simpan Progres & Lihat Peta 10×10
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
