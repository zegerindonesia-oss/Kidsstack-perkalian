import React from 'react';
import { Swords } from 'lucide-react';

export const DuelHeroPreview: React.FC = () => {
  return (
    <div className="rounded-[28px] overflow-hidden border border-slate-200 bg-slate-900 text-white shadow-elevated">
      <div className="px-4 py-3 flex items-center justify-between gap-2 border-b border-white/10">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold">
          <Swords className="w-4 h-4 text-amber-300" />
          Duel Ibu vs Anak · satu layar
        </div>
        <span className="text-[11px] font-bold text-slate-300">7 × 8</span>
      </div>
      <div className="grid grid-cols-2 min-h-[220px]">
        <div className="p-4 sm:p-5 bg-blue-700/90 flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold text-blue-100">Sisi Bunda</div>
            <div className="font-math text-3xl font-extrabold mt-2">56</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {['54', '56', '48', '63'].map((n) => (
              <div
                key={`mom-${n}`}
                className={`rounded-xl py-2 text-center font-math text-sm font-extrabold ${
                  n === '56' ? 'bg-emerald-400 text-slate-900' : 'bg-white/15'
                }`}
              >
                {n}
              </div>
            ))}
          </div>
        </div>
        <div className="p-4 sm:p-5 bg-amber-500 flex flex-col justify-between text-slate-900">
          <div>
            <div className="text-[11px] font-bold text-amber-950/80">Sisi Anak</div>
            <div className="font-math text-3xl font-extrabold mt-2">?</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {['42', '56', '64', '49'].map((n) => (
              <div
                key={`kid-${n}`}
                className="rounded-xl py-2 text-center font-math text-sm font-extrabold bg-white/80"
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="px-4 py-3 text-xs text-slate-300 leading-relaxed">
        Main bareng, bukan disuruh hafalan. Ibu dan anak adu cepat jawab perkalian di satu layar.
        Setiap selesai main, peta 10×10 menunjukkan mana yang sudah lancar.
      </p>
    </div>
  );
};
