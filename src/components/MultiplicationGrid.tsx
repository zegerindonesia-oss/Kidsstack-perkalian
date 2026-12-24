import React, { useState } from 'react';
import { getEliminationStage, getFactKey, isCoreFact } from '../data/curriculum';
import type { MasteryGrid } from '../lib/storage';

interface MultiplicationGridProps {
  mode: 'mastery' | 'elimination';
  grid?: MasteryGrid;
  eliminationStep?: number; // 0 = all 100, 1 = -x1/x10, 2 = -x2/x5, 3 = -x9, 4 = -bolak_balik (15 core left)
  compact?: boolean;
  showProducts?: boolean;
  onCellSelect?: (a: number, b: number) => void;
}

const HEADERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const MultiplicationGrid: React.FC<MultiplicationGridProps> = ({
  mode,
  grid,
  eliminationStep = 0,
  compact = false,
  showProducts = true,
  onCellSelect,
}) => {
  const [hovered, setHovered] = useState<{ a: number; b: number } | null>(null);

  const getCellStyle = (r: number, c: number) => {
    if (mode === 'elimination') {
      const stage = getEliminationStage(r, c);
      const isElimX1X10 = eliminationStep >= 1 && stage === 'x1_x10';
      const isElimX2X5 = eliminationStep >= 2 && stage === 'x2_x5';
      const isElimX9 = eliminationStep >= 3 && stage === 'x9';
      const isElimDup = eliminationStep >= 4 && stage === 'tukar_posisi';

      if (isElimX1X10 || isElimX2X5 || isElimX9) {
        return 'bg-slate-100 text-slate-300 border-slate-200/70';
      }
      if (isElimDup) {
        return 'bg-rose-50/70 text-rose-300 border-rose-100';
      }
      if (eliminationStep >= 4 && stage === 'core') {
        return 'bg-rose-500 text-white border-rose-600 font-bold shadow-xs scale-[1.03]';
      }
      return 'bg-blue-50 text-blue-700 border-blue-200/80 font-semibold';
    }

    // Mastery mode
    const cell = grid?.[getFactKey(r, c)];
    const status = cell?.status ?? 'untested';

    switch (status) {
      case 'lancar':
        return 'bg-emerald-500 text-white border-emerald-600 font-semibold';
      case 'lambat':
        return 'bg-amber-400 text-slate-950 border-amber-500 font-semibold';
      case 'salah':
        return 'bg-rose-500 text-white border-rose-600 font-semibold';
      default:
        return isCoreFact(r, c)
          ? 'bg-slate-100 text-slate-400 border-slate-200'
          : 'bg-slate-50 text-slate-300 border-slate-200/70';
    }
  };

  const hoveredCell = hovered && grid ? grid[getFactKey(hovered.a, hovered.b)] : null;

  return (
    <div className="w-full">
      <div className="grid grid-cols-11 gap-1 select-none">
        {/* Corner */}
        <div
          className={`flex items-center justify-center font-math font-bold text-slate-400 ${
            compact ? 'text-[10px] h-5' : 'text-xs h-7 sm:h-8'
          }`}
        >
          ×
        </div>
        {/* Column headers */}
        {HEADERS.map((h) => (
          <div
            key={`col-${h}`}
            className={`flex items-center justify-center font-math font-bold text-slate-500 ${
              compact ? 'text-[10px] h-5' : 'text-xs h-7 sm:h-8'
            }`}
          >
            {h}
          </div>
        ))}

        {/* Rows */}
        {HEADERS.map((r) => (
          <React.Fragment key={`row-${r}`}>
            <div
              className={`flex items-center justify-center font-math font-bold text-slate-500 ${
                compact ? 'text-[10px] h-5' : 'text-xs h-7 sm:h-8'
              }`}
            >
              {r}
            </div>
            {HEADERS.map((c) => {
              const cell = grid?.[getFactKey(r, c)];
              const hasValue = mode === 'elimination' || (cell && cell.status !== 'untested');
              return (
                <button
                  key={`${r}x${c}`}
                  type="button"
                  onMouseEnter={() => setHovered({ a: r, b: c })}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => onCellSelect?.(r, c)}
                  className={`flex items-center justify-center rounded-md border font-math transition-all duration-300 ${
                    compact
                      ? 'text-[9px] h-5 sm:h-6'
                      : 'text-[10px] sm:text-xs h-7 sm:h-8'
                  } ${getCellStyle(r, c)} ${
                    onCellSelect ? 'cursor-pointer hover:ring-2 hover:ring-blue-500/40' : 'cursor-default'
                  }`}
                  title={`${r} × ${c} = ${r * c}`}
                >
                  {showProducts && hasValue ? r * c : ''}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* Subtle status bar on hover in non-compact mastery mode */}
      {!compact && mode === 'mastery' && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 min-h-[20px]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Lancar (≤3d)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Lambat (&gt;3d)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Salah
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-200" /> Belum dites
            </span>
          </div>

          {hovered && (
            <div className="font-math font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
              {hovered.a} × {hovered.b} = {hovered.a * hovered.b}
              {hoveredCell?.bestMs ? ` · ${(hoveredCell.bestMs / 1000).toFixed(1)}d` : ''}
              {hoveredCell && hoveredCell.lancarDays.length > 0
                ? ` · ${hoveredCell.lancarDays.length}/3 hari`
                : ''}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
