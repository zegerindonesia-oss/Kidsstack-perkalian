import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Volume2, Square, Loader2, Headphones, Eye, EyeOff } from 'lucide-react';
import { LISTENING_FLASHCARDS } from '../data/listeningFlashcards';
import { speakFlashcard, stopFlashcardSpeech, type TtsStatus } from '../lib/tts';
import { trackViewContent } from '../lib/metaPixel';

// 6 representative sample cards for Landing Page interactive preview
const DEMO_CARDS = [
  LISTENING_FLASHCARDS[0],  // Dita - tas & botol (Posisi)
  LISTENING_FLASHCARDS[20], // Hari Selasa - les berenang (Urutan)
  LISTENING_FLASHCARDS[47], // 6 baris x 5 kursi (Hitung Lisan)
  LISTENING_FLASHCARDS[60], // Jaket kuning & sepatu putih (Fokus Detail)
  LISTENING_FLASHCARDS[80], // Gajah, kambing, kucing (Logika)
  LISTENING_FLASHCARDS[53], // 8 tenda x 7 siswa = 56 (Hitung Lisan)
];

export const ListeningFlashcardDemo: React.FC = () => {
  const [idx, setIdx] = useState<number>(0);
  const [showAnswer, setShowAnswer] = useState<boolean>(true);
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>('idle');
  const viewedDemoRef = useRef<boolean>(false);
  const card = DEMO_CARDS[idx];

  const markDemoViewed = () => {
    if (viewedDemoRef.current) return;
    viewedDemoRef.current = true;
    trackViewContent({
      content_name: 'KidStack Listening Flashcard Demo',
      content_category: 'demo',
    });
  };

  useEffect(() => {
    stopFlashcardSpeech();
    return () => stopFlashcardSpeech();
  }, [idx]);

  const handleSpeak = () => {
    markDemoViewed();
    if (ttsStatus === 'playing' || ttsStatus === 'loading') {
      stopFlashcardSpeech();
      setTtsStatus('idle');
      return;
    }
    void speakFlashcard(card.statement, card.question, setTtsStatus);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold mb-2">
            <Headphones className="w-3.5 h-3.5" /> Demo Bonus 5 · Nilai Rp450.000
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Coba 1.000 Kartu <span className="text-emerald-600">Listening Flashcard</span> Fokus Anak
          </h3>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Bacakan <strong>Pernyataan</strong> di kiri, lalu tanyakan <strong>Pertanyaan</strong> di kanan tanpa memperlihatkan layar ke anak. Melatih daya simak, fokus, dan memori kerja!
          </p>
        </div>

        <button
          type="button"
          onClick={handleSpeak}
          className={`tactile-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs cursor-pointer ${
            ttsStatus === 'playing'
              ? 'bg-rose-600 hover:bg-rose-700 text-white'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {ttsStatus === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Menyiapkan Suara...
            </>
          ) : ttsStatus === 'playing' ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" /> Hentikan Suara
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" /> Dengarkan Suara Bunda
            </>
          )}
        </button>
      </div>

      {/* Interactive 2-Column Green Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={card.id}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.22 }}
          className="rounded-[26px] p-3 sm:p-4 bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-500 shadow-card"
        >
          <div className="flex items-center justify-between gap-2 px-2 pb-3">
            <span className="px-3.5 py-1 rounded-full bg-white text-slate-900 text-xs sm:text-sm font-extrabold">
              {card.topicLabel}
            </span>
            <span className="px-3.5 py-1 rounded-full bg-white/95 text-slate-900 font-math text-xs sm:text-sm font-extrabold">
              {card.code} – Level {card.level}
            </span>
          </div>

          <div className="bg-white rounded-[20px] p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-6 md:divide-x md:divide-slate-200 min-h-[200px]">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                Pernyataan (Dibacakan Ortu):
              </div>
              <p className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                {card.statement}
              </p>
            </div>

            <div className="md:pl-6 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                  Pertanyaan untuk Anak:
                </div>
                <p className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                  {card.question}
                </p>
              </div>

              <div>
                {showAnswer ? (
                  <div className="px-4 py-2.5 rounded-full bg-emerald-500 text-white text-sm font-extrabold text-center shadow-xs">
                    Jawaban: {card.answer}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      markDemoViewed();
                      setShowAnswer(true);
                    }}
                    className="w-full px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Tampilkan Jawaban
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="text-center pt-2.5 text-[11px] font-bold text-emerald-950/80">
            KidStack Listening Flashcard · 6 Contoh dari 1.000 Kartu di Paket Lengkap
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              markDemoViewed();
              setIdx((i) => (i - 1 + DEMO_CARDS.length) % DEMO_CARDS.length);
            }}
            className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => {
              markDemoViewed();
              setIdx((i) => (i + 1) % DEMO_CARDS.length);
            }}
            className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
          >
            Kartu Berikutnya <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              markDemoViewed();
              setShowAnswer((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            {showAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showAnswer ? 'Sembunyikan Jawaban' : 'Lihat Jawaban'}
          </button>
          <span className="font-math text-xs font-bold text-slate-400">
            Contoh {idx + 1} / {DEMO_CARDS.length}
          </span>
        </div>
      </div>
    </div>
  );
};
