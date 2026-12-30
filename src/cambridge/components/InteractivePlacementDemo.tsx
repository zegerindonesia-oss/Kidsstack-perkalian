import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Lightbulb,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { getRecommendedStageByAge, STAGES, type StageId } from '../data/curriculum';
import { generatePlacementQuestions } from '../data/questionEngine';
import { speakIndonesian } from '../lib/tts';
import { playCorrectSound, playGentleRetrySound, playCelebrationSound } from '../lib/sound';
import { EASE_UNSLOP } from './MotionPrimitives';

interface InteractivePlacementDemoProps {
  onOpenFullApp: (age?: number, stage?: StageId) => void;
  onOpenCheckout: () => void;
}

export const InteractivePlacementDemo: React.FC<InteractivePlacementDemoProps> = ({
  onOpenFullApp,
  onOpenCheckout,
}) => {
  const [age, setAge] = useState<number>(8);
  const [seed, setSeed] = useState<number>(0);
  const [started, setStarted] = useState<boolean>(false);
  const [idx, setIdx] = useState<number>(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [solved, setSolved] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [missed, setMissed] = useState<boolean>(false);
  const [finished, setFinished] = useState<boolean>(false);

  const stageId = getRecommendedStageByAge(age);
  const stageMeta = STAGES.find((s) => s.id === stageId) ?? STAGES[3];
  const questions = useMemo(() => generatePlacementQuestions(stageId), [stageId, seed]);
  const currentQ = questions[idx];

  const startDemo = () => {
    setStarted(true);
    setFinished(false);
    setIdx(0);
    setSelected(null);
    setSolved(false);
    setShowHint(false);
    setScore(0);
    setMissed(false);
  };

  const handleOption = (opt: string) => {
    if (solved) return;
    setSelected(opt);
    if (opt === currentQ.correctAnswer) {
      playCorrectSound();
      if (!missed) setScore((s) => s + 1);
      setSolved(true);
    } else {
      playGentleRetrySound();
      setMissed(true);
      setShowHint(true);
    }
  };

  const handleNext = () => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setSelected(null);
      setSolved(false);
      setShowHint(false);
      setMissed(false);
    } else {
      playCelebrationSound();
      setFinished(true);
    }
  };

  return (
    <div className="bg-[#F7F4EE] rounded-[16px] border border-[#1F1B16]/10 shadow-card overflow-hidden">
      <div className="bg-[#1C1A18] text-[#EFE9DE] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[12px] text-[#AAA398]">Simulasi penempatan level</div>
          <div className="text-[15px] font-medium text-[#EFE9DE]">
            Cek kesiapan Cambridge anak dalam 60 detik
          </div>
        </div>
        <span className="font-math text-[12px] px-2.5 py-1 rounded-[6px] bg-[#262421] text-[#EFE9DE] border border-[#EFE9DE]/10">
          {stageMeta.shortLabel} · {stageMeta.ageRange}
        </span>
      </div>

      <div className="p-6 sm:p-8 bg-[#FDFBF7]">
        <AnimatePresence mode="wait">
          {!started ? (
            <motion.div
              key="picker"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: EASE_UNSLOP }}
              className="space-y-6"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-[14px] font-medium text-[#1F1B16]">
                    Pilih usia anak saat ini
                  </label>
                  <span className="font-math text-[15px] font-medium text-[#A6192E]">{age} tahun</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
                  {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => {
                        setAge(a);
                        setSeed((s) => s + 1);
                      }}
                      className={`tactile-btn h-10 rounded-[8px] font-math text-[13px] font-medium border cursor-pointer ${
                        age === a
                          ? 'bg-[#A6192E] border-[#A6192E] text-white'
                          : 'bg-[#F7F4EE] border-[#1F1B16]/10 text-[#1F1B16] hover:border-[#A6192E]/40'
                      }`}
                    >
                      {a} th
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-[12px] bg-[#F7F4EE] border border-[#1F1B16]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[12px] text-[#A6192E] font-medium">
                    Rekomendasi otomatis · {stageMeta.gradeLabel}
                  </div>
                  <div className="font-display text-[22px] text-[#1F1B16] mt-0.5">
                    {stageMeta.title}
                  </div>
                  <p className="text-[13px] text-[#5E554A] mt-1">{stageMeta.tagline}</p>
                </div>
                <button
                  type="button"
                  onClick={startDemo}
                  className="tactile-btn shrink-0 h-11 px-5 rounded-[8px] bg-[#A6192E] hover:bg-[#8C1426] text-white font-medium text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Coba 4 soal {stageMeta.shortLabel}
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </button>
              </div>
            </motion.div>
          ) : finished ? (
            <motion.div
              key="finished"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: EASE_UNSLOP }}
              className="space-y-5 py-2"
            >
              <div className="font-math text-xs text-[#16A34A] font-medium">
                Hasil penempatan · {stageMeta.shortLabel}
              </div>
              <h3 className="font-display text-[28px] sm:text-[32px] text-[#1F1B16] leading-tight">
                Skor percobaan pertama {score} dari {questions.length} soal
              </h3>
              <p className="text-[14px] text-[#5E554A] max-w-xl leading-[1.6]">
                {score >= 3
                  ? `Anak Anda sudah siap menjelajahi seluruh modul ${stageMeta.title} hingga tantangan level berikutnya.`
                  : `Anak Anda cocok memulai dari fondasi awal ${stageMeta.title} secara bertahap dengan panduan audio dan petunjuk lembut.`}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenCheckout}
                  className="tactile-btn h-11 px-5 rounded-[8px] bg-[#A6192E] hover:bg-[#8C1426] text-white font-medium text-[14px] inline-flex items-center gap-2 cursor-pointer"
                >
                  Buka 96 modul & bonus A4
                  <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenFullApp(age, stageId)}
                  className="tactile-btn h-11 px-5 rounded-[8px] bg-[#EFE9DF] hover:bg-[#E5DDD0] text-[#1F1B16] font-medium text-[14px] cursor-pointer"
                >
                  Masuk aplikasi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSeed((s) => s + 1);
                    setStarted(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] text-[#5E554A] hover:text-[#1F1B16] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} /> Ganti usia
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`q-${idx}`}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.24, ease: EASE_UNSLOP }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between text-[13px] text-[#5E554A]">
                <span className="font-math">
                  {stageMeta.shortLabel} · Soal {idx + 1} / {questions.length}
                </span>
                <button
                  type="button"
                  onClick={() => speakIndonesian(currentQ.spokenPrompt, 'normal')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-[#F7F4EE] border border-[#1F1B16]/10 text-[#1F1B16] hover:border-[#A6192E]/40 text-[12px] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#A6192E]" strokeWidth={1.6} /> Dengarkan audio
                </button>
              </div>

              <div className="h-1.5 rounded-full bg-[#EFE9DF] overflow-hidden">
                <div
                  className="h-full bg-[#A6192E] transition-[width] duration-300"
                  style={{ width: `${((idx + (solved ? 1 : 0)) / questions.length) * 100}%` }}
                />
              </div>

              <h4 className="text-[19px] sm:text-[21px] font-medium text-[#1F1B16] leading-snug">
                {currentQ.prompt}
              </h4>

              {currentQ.visual && (
                <div className="p-4 rounded-[10px] bg-[#F7F4EE] border border-[#1F1B16]/8 text-center font-math text-[20px] font-medium text-[#1F1B16] whitespace-pre-line">
                  {currentQ.visual}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.options.map((opt) => {
                  const isSel = selected === opt;
                  const isCorrect = opt === currentQ.correctAnswer;
                  let cls =
                    'bg-[#FDFBF7] border-[#1F1B16]/12 text-[#1F1B16] hover:border-[#A6192E]/50 hover:bg-[#F7F4EE]';
                  if (solved && isCorrect)
                    cls = 'bg-[#ECFDF5] border-[#16A34A] text-[#14532D]';
                  else if (isSel && !isCorrect)
                    cls = 'bg-[#FEF3C7] border-[#D97706] text-[#78350F]';

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={solved}
                      onClick={() => handleOption(opt)}
                      className={`tactile-btn p-4 rounded-[10px] border font-math font-medium text-[16px] text-left flex items-center justify-between cursor-pointer ${cls}`}
                    >
                      <span>{opt}</span>
                      {solved && isCorrect && (
                        <Check className="w-4 h-4 text-[#16A34A]" strokeWidth={2} />
                      )}
                    </button>
                  );
                })}
              </div>

              {showHint && !solved && (
                <div className="p-3.5 rounded-[10px] bg-[#FEF3C7]/60 border border-[#D97706]/30 flex items-start gap-2.5 text-[13px] text-[#78350F]">
                  <Lightbulb className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" strokeWidth={1.6} />
                  <span>Petunjuk: {currentQ.hint}</span>
                </div>
              )}

              {solved && (
                <div className="p-4 rounded-[10px] bg-[#ECFDF5] border border-[#16A34A]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[13px] text-[#14532D]">
                    Tepat. {currentQ.explanation}
                  </span>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="tactile-btn shrink-0 h-9 px-4 rounded-[8px] bg-[#16A34A] hover:bg-[#15803D] text-white font-medium text-[13px] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {idx + 1 < questions.length ? 'Soal berikutnya' : 'Lihat hasil'}
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
