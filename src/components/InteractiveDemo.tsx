import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Volume2,
  VolumeX,
  ArrowDown,
  Clock,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Swords,
  ArrowRight,
  Zap,
  ShieldAlert,
} from 'lucide-react';
import { GRADES, CORE_15_FACTS, getFactKey } from '../data/curriculum';
import { createEmptyGrid, recordFactAttempt, getGridStats, type MasteryGrid } from '../lib/storage';
import { MultiplicationGrid } from './MultiplicationGrid';
import { Numpad } from './Numpad';
import { MonsterArtwork, OnboardingTrio } from './MonsterArtwork';
import { sound } from '../lib/sound';
import { trackDemoStart } from '../lib/metaPixel';

type DemoStage = 'grade' | 'step1_reduce' | 'step2_sprint' | 'step3_trick' | 'step3_battle' | 'step4_result';

const SPRINT_POOL: Array<[number, number]> = [
  [2, 5], [4, 10], [3, 4], [2, 3], [5, 7], [5, 9],
  [3, 6], [4, 6], [6, 7], [3, 8], [4, 7], [8, 5],
  [9, 4], [6, 8], [7, 7], [4, 8],
];

const ELIMINATION_CAPTIONS = [
  { count: 100, label: 'Mulai dari 100 kotak perkalian 1–10.' },
  { count: 64, label: 'Hapus ×1 dan ×10 — cukup pakai pola cermin & tambah nol.' },
  { count: 36, label: 'Hapus ×2 dan ×5 — cukup gandakan & setengah dari ×10.' },
  { count: 25, label: 'Hapus ×9 — pakai jurus jari & pola kurang 1.' },
  { count: 15, label: 'Trik Tukar Posisi (7×8 = 8×7) → tinggal 15 fakta inti saja!' },
];

interface InteractiveDemoProps {
  onOpenFullApp: (grade: number, demoGrid?: MasteryGrid) => void;
}

export const InteractiveDemo: React.FC<InteractiveDemoProps> = ({ onOpenFullApp }) => {
  const [stage, setStage] = useState<DemoStage>('grade');
  const [selectedGrade, setSelectedGrade] = useState<number>(4);
  const [muted, setMuted] = useState<boolean>(false);

  // Global 60s demo timer (runs once started, stops on result)
  const [globalSec, setGlobalSec] = useState<number>(60);

  // Step 1 animation state (0..4)
  const [elimStep, setElimStep] = useState<number>(0);

  // Step 2 sprint state
  const [sprintMsLeft, setSprintMsLeft] = useState<number>(15000);
  const [sprintIndex, setSprintIndex] = useState<number>(0);
  const [inputVal, setInputVal] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong'; text?: string } | null>(null);
  const [demoGrid, setDemoGrid] = useState<MasteryGrid>(() => createEmptyGrid());
  const [missedFacts, setMissedFacts] = useState<string[]>([]);
  const questionStartRef = useRef<number>(Date.now());

  // Step 3 trick & battle state
  const [grouped5678, setGrouped5678] = useState<boolean>(false);
  const [bossHp, setBossHp] = useState<number>(3);
  const [bossQuestionFlip, setBossQuestionFlip] = useState<boolean>(false);
  const [bossState, setBossState] = useState<'idle' | 'hit' | 'tamed'>('idle');
  const [battleInput, setBattleInput] = useState<string>('');
  const [battleFeedback, setBattleFeedback] = useState<{ type: 'correct' | 'wrong'; text?: string } | null>(null);

  const gradeInfo = GRADES.find((g) => g.grade === selectedGrade) ?? GRADES[3];
  const canStartDemo = gradeInfo.demoAllowed;

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
  };

  const resetDemo = () => {
    setStage('grade');
    setGlobalSec(60);
    setElimStep(0);
    setSprintMsLeft(15000);
    setSprintIndex(0);
    setInputVal('');
    setFeedback(null);
    setDemoGrid(createEmptyGrid());
    setMissedFacts([]);
    setGrouped5678(false);
    setBossHp(3);
    setBossQuestionFlip(false);
    setBossState('idle');
    setBattleInput('');
    setBattleFeedback(null);
  };

  // Global 60s timer when active
  useEffect(() => {
    if (stage === 'grade' || stage === 'step4_result') return;
    const id = window.setInterval(() => {
      setGlobalSec((prev) => {
        if (prev <= 1) {
          setStage('step4_result');
          sound.victory();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  // Step 1 auto-elimination sequence
  useEffect(() => {
    if (stage !== 'step1_reduce') return;
    if (elimStep >= 4) return;
    const id = window.setTimeout(() => {
      sound.eliminate();
      setElimStep((s) => Math.min(4, s + 1));
    }, 1900);
    return () => window.clearTimeout(id);
  }, [stage, elimStep]);

  // Step 2 15-second sprint countdown
  useEffect(() => {
    if (stage !== 'step2_sprint') return;
    const id = window.setInterval(() => {
      setSprintMsLeft((prev) => {
        if (prev <= 100) {
          setStage('step3_trick');
          return 0;
        }
        return prev - 100;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [stage]);

  const currentSprintFact = SPRINT_POOL[sprintIndex % SPRINT_POOL.length];

  const advanceSprint = useCallback(() => {
    setSprintIndex((i) => i + 1);
    setInputVal('');
    setFeedback(null);
    questionStartRef.current = Date.now();
  }, []);

  const handleSprintDigit = useCallback(
    (d: string) => {
      if (feedback) return;
      const [a, b] = currentSprintFact;
      const expected = String(a * b);
      const nextVal = inputVal + d;
      setInputVal(nextVal);

      if (nextVal.length >= expected.length) {
        const elapsed = Date.now() - questionStartRef.current;
        const isCorrect = nextVal === expected;
        setDemoGrid((prev) => recordFactAttempt(prev, a, b, isCorrect, elapsed));

        if (isCorrect) {
          sound.correct();
          setFeedback({ type: 'correct' });
          window.setTimeout(advanceSprint, 260);
        } else {
          sound.wrong();
          const label = `${a} × ${b}`;
          setMissedFacts((prev) => (prev.includes(label) ? prev : [...prev, label]));
          setFeedback({ type: 'wrong', text: `${a} × ${b} = ${expected}` });
          window.setTimeout(advanceSprint, 720);
        }
      }
    },
    [feedback, currentSprintFact, inputVal, advanceSprint]
  );

  const handleSprintSkip = useCallback(() => {
    if (feedback) return;
    const [a, b] = currentSprintFact;
    setDemoGrid((prev) => recordFactAttempt(prev, a, b, false, 4000));
    const label = `${a} × ${b}`;
    setMissedFacts((prev) => (prev.includes(label) ? prev : [...prev, label]));
    advanceSprint();
  }, [feedback, currentSprintFact, advanceSprint]);

  // Step 3 Battle logic (7x8 and 8x7)
  const handleBattleDigit = useCallback(
    (d: string) => {
      if (battleFeedback) return;
      const nextVal = battleInput + d;
      setBattleInput(nextVal);
      if (nextVal.length >= 2) {
        if (nextVal === '56') {
          sound.hitBoss();
          setBossState('hit');
          setBattleFeedback({ type: 'correct' });
          const nextHp = bossHp - 1;
          setBossHp(nextHp);
          setDemoGrid((prev) => recordFactAttempt(prev, 7, 8, true, 1800));

          window.setTimeout(() => {
            setBattleInput('');
            setBattleFeedback(null);
            if (nextHp <= 0) {
              setBossState('tamed');
              sound.victory();
              window.setTimeout(() => setStage('step4_result'), 650);
            } else {
              setBossState('idle');
              setBossQuestionFlip((f) => !f);
            }
          }, 420);
        } else {
          sound.wrong();
          setBattleFeedback({
            type: 'wrong',
            text: `${bossQuestionFlip ? '8 × 7' : '7 × 8'} = 56`,
          });
          window.setTimeout(() => {
            setBattleInput('');
            setBattleFeedback(null);
          }, 720);
        }
      }
    },
    [battleFeedback, battleInput, bossHp, bossQuestionFlip]
  );

  const stats = getGridStats(demoGrid);
  const coreLancarCount = CORE_15_FACTS.filter(([a, b]) => demoGrid[getFactKey(a, b)]?.status === 'lancar').length;

  const activeStepNumber =
    stage === 'grade'
      ? 0
      : stage === 'step1_reduce'
        ? 1
        : stage === 'step2_sprint'
          ? 2
          : stage === 'step3_trick' || stage === 'step3_battle'
            ? 3
            : 4;

  const sidebarSteps = [
    { num: 1, title: 'Lihat rahasia: 100 hafalan jadi 15' },
    { num: 2, title: 'Tes kilat 15 detik' },
    { num: 3, title: 'Kalahkan Bos Angka 7 × 8' },
    { num: 4, title: 'Dapat peta perkalian anak' },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold tracking-wide">
            <Zap className="w-3.5 h-3.5" />
            Demo 1 Menit
          </span>
          {stage !== 'grade' && stage !== 'step4_result' && (
            <span className="inline-flex items-center gap-1.5 font-math text-sm font-bold text-slate-700 bg-white border border-slate-200 px-2.5 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              0:{String(globalSec).padStart(2, '0')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            className="tactile-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-400" /> : <Volume2 className="w-3.5 h-3.5 text-blue-600" />}
            {muted ? 'Suara mati' : 'Matikan suara'}
          </button>
          <a
            href="#rencana"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            Lewati <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Main Split Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Progress Rail */}
        <div className="lg:col-span-4 bg-slate-50/50 border-b lg:border-b-0 lg:border-r border-slate-100 p-5 sm:p-7 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">
              Simulasi Hari ke-1
            </p>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mb-2">
              Rasakan cara kerja KidStack dalam 60 detik
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Tanpa registrasi. Coba langsung alur belajar yang dipakai anak setiap hari selama 10 menit.
            </p>

            <ol className="space-y-2.5">
              {sidebarSteps.map((s) => {
                const isDone = activeStepNumber > s.num || stage === 'step4_result';
                const isCurrent = activeStepNumber === s.num && stage !== 'step4_result';
                return (
                  <li
                    key={s.num}
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                      isCurrent
                        ? 'bg-white border-blue-200 shadow-xs'
                        : isDone
                          ? 'bg-emerald-50/60 border-emerald-200/70'
                          : 'bg-transparent border-transparent'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center font-math text-xs font-bold ${
                        isDone
                          ? 'bg-emerald-500 text-white'
                          : isCurrent
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : s.num}
                    </span>
                    <span
                      className={`text-sm leading-snug ${
                        isCurrent
                          ? 'font-bold text-slate-900'
                          : isDone
                            ? 'font-semibold text-emerald-900'
                            : 'font-medium text-slate-500'
                      }`}
                    >
                      {s.title}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="hidden lg:block mt-6 pt-5 border-t border-slate-200/80 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Tip keyboard:</span> Anda bisa mengetik jawaban langsung lewat angka keyboard laptop atau numpad layar.
          </div>
        </div>

        {/* Right Interactive Stage */}
        <div className="lg:col-span-8 p-5 sm:p-8 flex flex-col justify-center min-h-[520px]">
          <AnimatePresence mode="wait">
            {/* STAGE 0: GRADE SELECTION */}
            {stage === 'grade' && (
              <motion.div
                key="grade"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="max-w-lg mx-auto w-full text-center"
              >
                <OnboardingTrio />
                <h4 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-2">
                  Anak kelas berapa sekarang?
                </h4>
                <p className="text-sm text-slate-500 mt-1 mb-5">
                  Pilih jenjang SD untuk menyesuaikan rekomendasi peta perkalian.
                </p>

                <div className="grid grid-cols-3 gap-2.5 mb-5">
                  {GRADES.map((g) => {
                    const active = selectedGrade === g.grade;
                    return (
                      <button
                        key={g.grade}
                        type="button"
                        onClick={() => {
                          sound.tap();
                          setSelectedGrade(g.grade);
                        }}
                        className={`tactile-btn p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? g.recommended
                              ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/20'
                              : 'bg-amber-50 border-amber-400 ring-2 ring-amber-400/20'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="font-bold text-slate-900 text-sm">{g.label}</div>
                        <div
                          className={`text-[11px] font-semibold mt-0.5 ${
                            g.recommended ? 'text-emerald-600' : 'text-amber-600'
                          }`}
                        >
                          {g.badge}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Grade advisory box */}
                <div
                  className={`p-4 rounded-2xl border text-left text-sm leading-relaxed mb-6 ${
                    gradeInfo.recommended
                      ? 'bg-blue-50/60 border-blue-100 text-slate-700'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {gradeInfo.message}
                </div>

                <button
                  type="button"
                  disabled={!canStartDemo}
                  onClick={() => {
                    sound.correct();
                    setElimStep(0);
                    setStage('step1_reduce');
                    trackDemoStart({ content_category: 'demo' });
                  }}
                  className={`tactile-btn w-full py-3.5 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 ${
                    canStartDemo
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 cursor-pointer'
                      : 'bg-slate-100 text-slate-600 border border-slate-300 cursor-not-allowed'
                  }`}
                >
                  {canStartDemo ? (
                    <>
                      {selectedGrade === 2 ? 'Mulai Demo dengan Pendampingan' : 'Mulai Demo, 1 Menit'}{' '}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    'Utama untuk kelas 3–6'
                  )}
                </button>
              </motion.div>
            )}

            {/* STAGE 1: 100 -> 15 REDUCTION */}
            {stage === 'step1_reduce' && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="w-full"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 font-math text-sm font-bold px-3 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                      <Sparkles className="w-3.5 h-3.5" />
                      {ELIMINATION_CAPTIONS[elimStep].count} hafalan tersisa
                    </span>
                    <p className="text-sm font-medium text-slate-700 mt-2">
                      {ELIMINATION_CAPTIONS[elimStep].label}
                    </p>
                  </div>
                  {elimStep < 4 && (
                    <button
                      type="button"
                      onClick={() => setElimStep(4)}
                      className="text-xs font-semibold text-slate-500 hover:text-blue-600 underline underline-offset-4 cursor-pointer"
                    >
                      Lewati animasi
                    </button>
                  )}
                </div>

                <MultiplicationGrid mode="elimination" eliminationStep={elimStep} />

                <div className="mt-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2, 3, 4].map((dot) => (
                      <span
                        key={dot}
                        className={`h-1.5 rounded-full transition-all ${
                          dot <= elimStep ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      setSprintMsLeft(15000);
                      setSprintIndex(0);
                      setInputVal('');
                      setFeedback(null);
                      questionStartRef.current = Date.now();
                      setStage('step2_sprint');
                    }}
                    className="tactile-btn px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    Lawan Soalnya! <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STAGE 2: 15-SECOND FLASH SPRINT */}
            {stage === 'step2_sprint' && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="max-w-md mx-auto w-full text-center"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                    Tes kilat 15 detik
                  </span>
                  <span className="font-math text-slate-900">
                    {(sprintMsLeft / 1000).toFixed(1)}d
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden mb-4">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-100"
                    style={{ width: `${(sprintMsLeft / 15000) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mb-4">
                  Jawab secepat yang kamu bisa. Ketik jawabannya. Gak tahu? Tekan Lewati.
                </p>

                {/* Question Card */}
                <div
                  className={`p-6 rounded-2xl border-2 transition-colors mb-5 ${
                    feedback?.type === 'wrong'
                      ? 'bg-rose-50 border-rose-300'
                      : feedback?.type === 'correct'
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="font-math text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight flex items-center justify-center gap-3">
                    <span>
                      {currentSprintFact[0]} × {currentSprintFact[1]} =
                    </span>
                    <span className="min-w-[68px] inline-block text-blue-600 border-b-4 border-blue-500/40 pb-0.5">
                      {inputVal || '_'.repeat(String(currentSprintFact[0] * currentSprintFact[1]).length)}
                    </span>
                  </div>
                  <div className="h-5 mt-2">
                    {feedback?.type === 'wrong' && (
                      <p className="text-sm font-bold text-rose-600 font-math">{feedback.text}</p>
                    )}
                    {feedback?.type === 'correct' && (
                      <p className="text-sm font-bold text-emerald-600">Tepat!</p>
                    )}
                  </div>
                </div>

                <Numpad
                  onDigit={handleSprintDigit}
                  onBackspace={() => setInputVal((v) => v.slice(0, -1))}
                  onSkip={handleSprintSkip}
                  disabled={Boolean(feedback)}
                />
              </motion.div>
            )}

            {/* STAGE 3A: 7x8 TRICK LESSON */}
            {stage === 'step3_trick' && (
              <motion.div
                key="step3_trick"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="max-w-md mx-auto w-full text-center"
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold mb-4">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Bos Angka muncul: Kapten 56 (7 × 8)
                </span>

                <div className="my-2">
                  <MonsterArtwork variant="spiky" state="idle" size={108} />
                </div>

                {/* 5-6-7-8 Interactive Grouping */}
                <div className="my-5 flex items-center justify-center gap-2 font-math text-3xl sm:text-4xl font-extrabold">
                  {!grouped5678 ? (
                    ['5', '6', '7', '8'].map((n) => (
                      <span
                        key={n}
                        className="w-13 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900"
                      >
                        {n}
                      </span>
                    ))
                  ) : (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex items-center gap-3"
                    >
                      <span className="px-4 py-2.5 rounded-2xl bg-amber-100 border-2 border-amber-400 text-amber-900">
                        56
                      </span>
                      <span className="text-slate-400">=</span>
                      <span className="px-4 py-2.5 rounded-2xl bg-teal-100 border-2 border-teal-400 text-teal-900">
                        7 × 8
                      </span>
                    </motion.div>
                  )}
                </div>

                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {!grouped5678
                    ? '7 × 8 termasuk soal yang paling sering bikin anak ragu. Triknya: tulis angka berurutan 5, 6, 7, 8.'
                    : '56 = 7 × 8. Sekali paham polanya, langsung nempel! Sekarang kalahkan Kapten 56: jawab 7 × 8 dengan benar 3 kali!'}
                </p>

                {!grouped5678 ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.correct();
                      setGrouped5678(true);
                    }}
                    className="tactile-btn w-full py-3.5 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
                  >
                    Kelompokkan 5-6-7-8
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      sound.tap();
                      setBossHp(3);
                      setBossState('idle');
                      setBattleInput('');
                      setBattleFeedback(null);
                      setStage('step3_battle');
                    }}
                    className="tactile-btn w-full py-3.5 px-6 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-rose-600/20 cursor-pointer"
                  >
                    <Swords className="w-4 h-4" /> Kalahkan Bos Angka!
                  </button>
                )}
              </motion.div>
            )}

            {/* STAGE 3B: 7x8 / 8x7 TAMING BATTLE */}
            {stage === 'step3_battle' && (
              <motion.div
                key="step3_battle"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="max-w-md mx-auto w-full text-center"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                    Bos Angka · Kapten 56
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">Kekuatan tersisa</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((bar) => (
                        <span
                          key={bar}
                          className={`w-6 h-2.5 rounded-full transition-all ${
                            bar <= bossHp ? 'bg-rose-500' : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <MonsterArtwork variant="spiky" state={bossState} size={88} />
                </div>

                <div
                  className={`p-5 rounded-2xl border-2 transition-colors mb-5 ${
                    battleFeedback?.type === 'wrong'
                      ? 'bg-rose-50 border-rose-300'
                      : battleFeedback?.type === 'correct'
                        ? 'bg-emerald-50 border-emerald-300'
                        : 'bg-slate-50/80 border-slate-200'
                  }`}
                >
                  <div className="font-math text-4xl font-bold text-slate-900 flex items-center justify-center gap-3">
                    <span>{bossQuestionFlip ? '8 × 7 =' : '7 × 8 ='}</span>
                    <span className="min-w-[64px] inline-block text-blue-600 border-b-4 border-blue-500/40">
                      {battleInput || '__'}
                    </span>
                  </div>
                  <div className="h-5 mt-1.5">
                    {battleFeedback?.type === 'wrong' && (
                      <p className="text-sm font-bold text-rose-600 font-math">{battleFeedback.text}</p>
                    )}
                    {battleFeedback?.type === 'correct' && (
                      <p className="text-sm font-bold text-emerald-600">
                        {bossHp === 0 ? 'Kapten 56 berhasil dikalahkan!' : 'Tepat! Lanjut!'}
                      </p>
                    )}
                  </div>
                </div>

                <Numpad
                  onDigit={handleBattleDigit}
                  onBackspace={() => setBattleInput((v) => v.slice(0, -1))}
                  showSkip={false}
                  disabled={Boolean(battleFeedback)}
                />
              </motion.div>
            )}

            {/* STAGE 4: DIAGNOSTIC MAP & SUMMARY */}
            {stage === 'step4_result' && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="w-full"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Kelas {selectedGrade} · Hari 1, versi 1 menit
                    </p>
                    <h4 className="text-xl font-extrabold text-slate-900 tracking-tight">
                      Ini peta perkalian awal anak Anda
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={resetDemo}
                    className="tactile-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Main lagi
                  </button>
                </div>

                {/* 3 Summary Metrics */}
                <div className="grid grid-cols-3 gap-2.5 mb-4">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="font-math text-2xl font-extrabold text-slate-900">{stats.tested}</div>
                    <div className="text-xs text-slate-500 font-medium">fakta dites</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/70">
                    <div className="font-math text-2xl font-extrabold text-emerald-700">{stats.lancar}</div>
                    <div className="text-xs text-emerald-700/80 font-medium">sudah lancar</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200/70">
                    <div className="font-math text-2xl font-extrabold text-blue-700">{coreLancarCount}/15</div>
                    <div className="text-xs text-blue-700/80 font-medium">fakta inti lancar</div>
                  </div>
                </div>

                <MultiplicationGrid mode="mastery" grid={demoGrid} compact />

                {/* Adaptive recommendation */}
                <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {stats.tested === 0 ? (
                    <p>
                      Tes kilat belum sempat terisi. Coba main lagi dan jawab sebanyak mungkin dalam 15 detik untuk melihat peta diagnostiknya.
                    </p>
                  ) : missedFacts.length > 0 ? (
                    <p>
                      <strong className="text-slate-900">
                        Target Bos Angka berikutnya: {missedFacts.slice(0, 3).join(', ')}.
                      </strong>{' '}
                      Di program lengkap, fakta seperti ini diselipkan 2–4 sekaligus di antara fakta yang sudah lancar, 10 menit sehari, sampai ikut lancar.{' '}
                      <span className="text-slate-500">{gradeInfo.schoolRelevance}</span>
                    </p>
                  ) : (
                    <p>
                      <strong className="text-emerald-700">Awal yang sangat kuat!</strong> Semua fakta yang dites sudah hijau. Di program 30 hari, sistem akan menguji seluruh 100 kotak sampai lancar ≤3 detik di 3 hari berbeda.{' '}
                      <span className="text-slate-500">{gradeInfo.schoolRelevance}</span>
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenFullApp(selectedGrade, demoGrid)}
                    className="tactile-btn flex-1 min-w-[200px] py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Buka Aplikasi Penuh 30 Hari <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href="#harga"
                    className="tactile-btn py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm text-center"
                  >
                    Ambil Akses · Rp99.000
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
