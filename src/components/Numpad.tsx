import React, { useEffect } from 'react';
import { Delete, SkipForward } from 'lucide-react';
import { sound } from '../lib/sound';

interface NumpadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onSkip?: () => void;
  disabled?: boolean;
  showSkip?: boolean;
}

export const Numpad: React.FC<NumpadProps> = ({
  onDigit,
  onBackspace,
  onSkip,
  disabled = false,
  showSkip = true,
}) => {
  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        sound.tap();
        onDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        sound.tap();
        onBackspace();
      } else if ((e.key === 'Escape' || e.key === 's' || e.key === 'S') && showSkip && onSkip) {
        e.preventDefault();
        sound.tap();
        onSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, onDigit, onBackspace, onSkip, showSkip]);

  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="grid grid-cols-3 gap-2.5 w-full max-w-[300px] mx-auto select-none">
      {digits.map((d) => (
        <button
          key={d}
          type="button"
          disabled={disabled}
          onClick={() => {
            sound.tap();
            onDigit(d);
          }}
          className="tactile-btn h-13 sm:h-14 rounded-xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 hover:bg-blue-50/40 font-math text-xl font-bold text-slate-900 disabled:opacity-50 cursor-pointer"
        >
          {d}
        </button>
      ))}

      {showSkip && onSkip ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            sound.tap();
            onSkip();
          }}
          className="tactile-btn h-13 sm:h-14 rounded-xl bg-slate-100 border border-slate-200 hover:bg-slate-200/80 text-xs font-semibold text-slate-600 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" />
          Lewati
        </button>
      ) : (
        <div />
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          sound.tap();
          onDigit('0');
        }}
        className="tactile-btn h-13 sm:h-14 rounded-xl bg-white border border-slate-200/90 shadow-xs hover:border-blue-300 hover:bg-blue-50/40 font-math text-xl font-bold text-slate-900 disabled:opacity-50 cursor-pointer"
      >
        0
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          sound.tap();
          onBackspace();
        }}
        className="tactile-btn h-13 sm:h-14 rounded-xl bg-slate-100 border border-slate-200 hover:bg-slate-200/80 text-xs font-semibold text-slate-600 flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
      >
        <Delete className="w-4 h-4" />
        Hapus
      </button>
    </div>
  );
};
