import React, { useState } from 'react';
import { Swords } from 'lucide-react';

const ROUNDS = [
  { q: '7 × 8', a: 56, options: [54, 56, 48, 63] },
  { q: '6 × 7', a: 42, options: [36, 42, 48, 49] },
  { q: '8 × 8', a: 64, options: [56, 64, 72, 54] },
];

export const DuelPlayPreview: React.FC = () => {
  const [round, setRound] = useState(0);
  const [momPick, setMomPick] = useState<number | null>(null);
  const [kidPick, setKidPick] = useState<number | null>(null);
  const current = ROUNDS[round];
  const done = momPick !== null && kidPick !== null;

  const resetRound = (next: number) => {
    setRound(next);
    setMomPick(null);
    setKidPick(null);
  };

  return (
    <div className="rounded-[28px] overflow-hidden border border-slate-200 bg-slate-900 text-white shadow-elevated">
      <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-white/10">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold">
          <Swords className="w-4 h-4 text-amber-300" />
          Cepet-cepetan · target di bawah 3 detik
        </div>
        <span className="font-math text-sm font-extrabold text-amber-300">{current.q}</span>
      </div>
      <div className="grid grid-cols-2">
        <div className="p-4 bg-blue-700/90 space-y-3">
          <div className="text-[11px] font-bold text-blue-100">Sisi Bunda</div>
          <div className="grid grid-cols-2 gap-2">
            {current.options.map((n) => (
              <button
                key={`mom-${n}`}
                type="button"
                onClick={() => setMomPick(n)}
                className={`rounded-xl py-2.5 text-center font-math text-sm font-extrabold cursor-pointer ${
                  momPick === n
                    ? n === current.a
                      ? 'bg-emerald-400 text-slate-900'
                      : 'bg-rose-300 text-slate-900'
                    : 'bg-white/15'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="p-4 bg-amber-500 text-slate-900 space-y-3">
          <div className="text-[11px] font-bold text-amber-950/80">Sisi Anak</div>
          <div className="grid grid-cols-2 gap-2">
            {current.options.map((n) => (
              <button
                key={`kid-${n}`}
                type="button"
                onClick={() => setKidPick(n)}
                className={`rounded-xl py-2.5 text-center font-math text-sm font-extrabold cursor-pointer ${
                  kidPick === n
                    ? n === current.a
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-200 text-slate-900'
                    : 'bg-white/80'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <p className="text-xs text-slate-300 leading-relaxed">
          {done
            ? `Bunda ${momPick === current.a ? 'benar' : 'meleset'} · Anak ${kidPick === current.a ? 'benar' : 'meleset'}. Ini cuplikan, bukan sesi penuh.`
            : 'Ketuk jawaban di kedua sisi. Cepet-cepetan di satu layar, bareng Bunda.'}
        </p>
        {done && (
          <button
            type="button"
            onClick={() => resetRound((round + 1) % ROUNDS.length)}
            className="shrink-0 px-3 py-2 rounded-xl bg-white text-slate-900 text-xs font-extrabold cursor-pointer"
          >
            Ronde berikutnya
          </button>
        )}
      </div>
    </div>
  );
};
