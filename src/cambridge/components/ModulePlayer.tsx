import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Sparkles,
  Star,
  Volume2,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import type { CambridgeModule } from '../data/curriculum';
import { STRANDS } from '../data/curriculum';
import { generateModuleQuestions } from '../data/questionEngine';
import type { TtsSpeed } from '../lib/storage';
import { speakIndonesian, stopSpeaking } from '../lib/tts';
import { playCelebrationSound, playCorrectSound, playGentleRetrySound } from '../lib/sound';

interface ModulePlayerProps {
  module: CambridgeModule;
  childName: string;
  ttsSpeed: TtsSpeed;
  onChangeTtsSpeed: (speed: TtsSpeed) => void;
  onComplete: (result: {
    moduleId: string;
    stars: 1 | 2 | 3;
    accuracy: number;
    correctCount: number;
    totalCount: number;
    minutesSpent: number;
  }) => void;
  onClose: () => void;
}

export const ModulePlayer: React.FC<ModulePlayerProps> = ({
  module,
  childName,
  ttsSpeed,
  onChangeTtsSpeed,
  onComplete,
  onClose,
}) => {
  const [phase, setPhase] = useState<'learn' | 'quiz' | 'summary'>('learn');
  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => generateModuleQuestions(module.generator, 6), [module.generator, seed]);

  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [missedThisQuestion, setMissedThisQuestion] = useState(false);
  const [solvedCurrent, setSolvedCurrent] = useState(false);

  const currentQ = questions[qIndex];
  const strandInfo = STRANDS[module.strand];

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    if (phase === 'quiz' && currentQ) {
      speakIndonesian(currentQ.spokenPrompt, ttsSpeed);
    }
  }, [phase, qIndex, currentQ, ttsSpeed]);

  const handleSelectOption = (option: string) => {
    if (solvedCurrent) return;
    setSelected(option);

    if (option === currentQ.correctAnswer) {
      playCorrectSound();
      if (!missedThisQuestion) {
        setFirstTryCorrect((c) => c + 1);
      }
      setSolvedCurrent(true);
    } else {
      playGentleRetrySound();
      setMissedThisQuestion(true);
      setShowHint(true);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setSelected(null);
      setShowHint(false);
      setMissedThisQuestion(false);
      setSolvedCurrent(false);
    } else {
      const accuracy = Math.round((firstTryCorrect / questions.length) * 100);
      const stars: 1 | 2 | 3 = accuracy >= 85 ? 3 : accuracy >= 60 ? 2 : 1;
      playCelebrationSound();
      setPhase('summary');
      onComplete({
        moduleId: module.id,
        stars,
        accuracy,
        correctCount: firstTryCorrect,
        totalCount: questions.length,
        minutesSpent: Math.max(3, Math.round(module.durationMin / 2)),
      });
    }
  };

  const handleRestart = () => {
    setSeed((s) => s + 1);
    setQIndex(0);
    setSelected(null);
    setShowHint(false);
    setFirstTryCorrect(0);
    setMissedThisQuestion(false);
    setSolvedCurrent(false);
    setPhase('quiz');
  };

  const accuracy = Math.round((firstTryCorrect / questions.length) * 100);
  const earnedStars: 1 | 2 | 3 = accuracy >= 85 ? 3 : accuracy >= 60 ? 2 : 1;

  return (
    <div className="min-h-screen bg-[#FAF9F7] py-6 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>

          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1">
            {(['slow', 'normal', 'fast'] as TtsSpeed[]).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => onChangeTtsSpeed(sp)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  ttsSpeed === sp
                    ? 'bg-red-700 text-white'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {sp === 'slow' ? 'Pelan' : sp === 'normal' ? 'Sedang' : 'Cepat'}
              </button>
            ))}
          </div>
        </div>

        {/* LEARN PHASE */}
        {phase === 'learn' && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-math text-xs font-bold px-2.5 py-1 rounded-lg bg-red-700 text-white">
                {module.code}
              </span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${strandInfo.bgClass} ${strandInfo.colorClass} ${strandInfo.borderClass}`}>
                {strandInfo.name} · {strandInfo.englishName}
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {module.title}
              </h1>
              <p className="text-sm font-medium text-slate-500 mt-1">{module.englishTitle}</p>
            </div>

            {/* Concept Box */}
            <div className="p-5 rounded-2xl bg-[#FAF9F7] border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-red-700">
                  <BookOpen className="w-4 h-4" /> Konsep Inti Cambridge
                </div>
                <button
                  type="button"
                  onClick={() => speakIndonesian(`${module.title}. ${module.conceptSummary}`, ttsSpeed)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-red-300 hover:text-red-700 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Dengarkan
                </button>
              </div>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                {module.conceptSummary}
              </p>
            </div>

            {/* Visual Example */}
            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">
                Contoh Cepat
              </div>
              <div className="font-math text-lg sm:text-xl font-bold tracking-tight">
                {module.exampleBox}
              </div>
            </div>

            {/* Camby Friendly Tip */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center text-lg shrink-0">
                🦉
              </div>
              <div className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                <strong className="font-extrabold">Tips Camby untuk {childName}:</strong>{' '}
                {module.cambyHint}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPhase('quiz')}
              className="tactile-btn w-full py-4 px-6 rounded-2xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-base flex items-center justify-center gap-2 shadow-crimson cursor-pointer"
            >
              Mulai Latihan & Kuis 3 Bintang (6 Soal) <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* QUIZ PHASE */}
        {phase === 'quiz' && currentQ && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-6 sm:p-8 space-y-6">
            {/* Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  {module.code} · Soal {qIndex + 1} dari {questions.length}
                </span>
                <button
                  type="button"
                  onClick={() => speakIndonesian(currentQ.spokenPrompt, ttsSpeed)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Bacakan Soal
                </button>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-red-700 transition-all duration-300 rounded-full"
                  style={{ width: `${((qIndex + (solvedCurrent ? 1 : 0)) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question Prompt */}
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {currentQ.prompt}
              </h2>

              {currentQ.visual && (
                <div className="p-5 rounded-2xl bg-[#FAF9F7] border border-slate-200 text-center font-math text-xl sm:text-2xl font-bold text-slate-900 whitespace-pre-line">
                  {currentQ.visual}
                </div>
              )}
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt) => {
                const isSelected = selected === opt;
                const isCorrect = opt === currentQ.correctAnswer;
                let style = 'bg-white border-slate-200 text-slate-800 hover:border-red-400 hover:bg-red-50/40';
                if (solvedCurrent && isCorrect) {
                  style = 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20';
                } else if (isSelected && !isCorrect) {
                  style = 'bg-amber-50 border-amber-400 text-amber-900';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={solvedCurrent}
                    onClick={() => handleSelectOption(opt)}
                    className={`tactile-btn p-4 rounded-2xl border-2 font-math font-bold text-base sm:text-lg text-left flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span>{opt}</span>
                    {solvedCurrent && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Gentle Mascot Hint (No Scolding!) */}
            {showHint && !solvedCurrent && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                  <strong>Hampir tepat, {childName}! Yuk coba lagi:</strong> {currentQ.hint}
                </div>
              </div>
            )}

            {/* Explanation + Next */}
            {solvedCurrent && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                <div className="flex items-start gap-2.5 text-sm text-emerald-900">
                  <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-extrabold">Hebat, tepat sekali!</strong>{' '}
                    {currentQ.explanation}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleNext}
                  className="tactile-btn w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  {qIndex + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil & Bintang'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* SUMMARY PHASE ("Kamu Sudah Bisa..." Checklist!) */}
        {phase === 'summary' && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-6 sm:p-8 text-center space-y-6">
            <div className="inline-flex items-center justify-center gap-2 py-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-11 h-11 ${
                    s <= earnedStars
                      ? 'text-amber-400 fill-amber-400 drop-shadow-sm'
                      : 'text-slate-200'
                  }`}
                />
              ))}
            </div>

            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
                Modul {module.code} Tuntas!
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Luar Biasa, {childName}!
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                Akurasi percobaan pertama: <strong className="font-math text-slate-900">{accuracy}%</strong> ({firstTryCorrect}/{questions.length} langsung benar)
              </p>
            </div>

            {/* "Kamu Sudah Bisa..." Checklist */}
            <div className="text-left p-5 rounded-2xl bg-[#FAF9F7] border border-slate-200 space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Checklist "Kamu Sudah Bisa..."
              </div>
              <ul className="space-y-2.5">
                {module.canDoChecklist.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm font-medium text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="tactile-btn flex-1 py-3.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Ulangi Untuk 3 Bintang
              </button>
              <button
                type="button"
                onClick={onClose}
                className="tactile-btn flex-1 py-3.5 px-5 rounded-2xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-crimson cursor-pointer"
              >
                Kembali ke Daftar Modul <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
