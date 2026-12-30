import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Printer,
  Lightbulb,
  AlertCircle,
  Trophy,
} from 'lucide-react';

type OpKind = 'add' | 'sub' | 'mul';
type Difficulty = 'mudah' | 'sedang' | 'sulit';

interface Problem {
  a: number;
  b: number;
  op: OpKind;
  answer: number;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateColumnProblem(op: OpKind, diff: Difficulty): Problem {
  if (op === 'add') {
    if (diff === 'mudah') {
      const a = randomInt(14, 79);
      const b = randomInt(13, 69);
      return { a, b, op, answer: a + b };
    }
    if (diff === 'sedang') {
      const a = randomInt(145, 789);
      const b = randomInt(138, 865);
      return { a, b, op, answer: a + b };
    }
    const a = randomInt(1245, 4895);
    const b = randomInt(1368, 4976);
    return { a, b, op, answer: a + b };
  }
  if (op === 'sub') {
    if (diff === 'mudah') {
      const b = randomInt(12, 45);
      const a = randomInt(b + 14, 95);
      return { a, b, op, answer: a - b };
    }
    if (diff === 'sedang') {
      const b = randomInt(128, 489);
      const a = randomInt(b + 135, 964);
      return { a, b, op, answer: a - b };
    }
    const b = randomInt(1145, 3890);
    const a = randomInt(b + 520, 8950);
    return { a, b, op, answer: a - b };
  }
  // Multiplication
  if (diff === 'mudah') {
    const a = randomInt(12, 29);
    const b = randomInt(3, 7);
    return { a, b, op, answer: a * b };
  }
  if (diff === 'sedang') {
    const a = randomInt(34, 89);
    const b = randomInt(4, 9);
    return { a, b, op, answer: a * b };
  }
  const a = randomInt(124, 389);
  const b = randomInt(6, 9);
  return { a, b, op, answer: a * b };
}

interface ColumnMathLabProps {
  demoMode?: boolean;
  childName?: string;
}

export const ColumnMathLab: React.FC<ColumnMathLabProps> = ({ demoMode = false, childName }) => {
  const [op, setOp] = useState<OpKind>('add');
  const [diff, setDiff] = useState<Difficulty>('sedang');
  const [problem, setProblem] = useState<Problem>(() =>
    demoMode ? { a: 375, b: 928, op: 'add', answer: 1303 } : generateColumnProblem('add', 'sedang')
  );
  const [score, setScore] = useState<number>(0);

  const answerLen = String(problem.answer).length;
  const cols = Math.max(String(problem.a).length, String(problem.b).length, answerLen);

  const [carries, setCarries] = useState<string[]>(() => Array(cols).fill(''));
  const [digits, setDigits] = useState<string[]>(() => Array(cols).fill(''));
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showSteps, setShowSteps] = useState<boolean>(false);
  const [showWorksheet, setShowWorksheet] = useState<boolean>(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const resetForProblem = (next: Problem) => {
    const nextCols = Math.max(String(next.a).length, String(next.b).length, String(next.answer).length);
    setProblem(next);
    setCarries(Array(nextCols).fill(''));
    setDigits(Array(nextCols).fill(''));
    setStatus('idle');
    setShowSteps(false);
    window.setTimeout(() => {
      inputRefs.current[nextCols - 1]?.focus();
    }, 40);
  };

  const handleChangeOp = (nextOp: OpKind) => {
    setOp(nextOp);
    resetForProblem(generateColumnProblem(nextOp, diff));
  };

  const handleChangeDiff = (nextDiff: Difficulty) => {
    setDiff(nextDiff);
    resetForProblem(generateColumnProblem(op, nextDiff));
  };

  const handleDigitInput = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setStatus('idle');
    // Auto-advance RIGHT-TO-LEFT so kids learn to start from Satuan (ones place)!
    if (clean && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleCarryInput = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '').slice(-1);
    const next = [...carries];
    next[index] = clean;
    setCarries(next);
  };

  const handleCheck = () => {
    const joined = digits.join('').trim();
    if (!joined) return;
    if (Number(joined) === problem.answer) {
      setStatus('correct');
      setScore((s) => s + 10);
    } else {
      setStatus('wrong');
    }
  };

  const aStr = String(problem.a).padStart(cols, ' ');
  const bStr = String(problem.b).padStart(cols, ' ');
  const opSymbol = op === 'add' ? '+' : op === 'sub' ? '−' : '×';

  const worksheetProblems = useMemo(() => {
    if (!showWorksheet) return [];
    return Array.from({ length: 12 }, () => generateColumnProblem(op, diff));
  }, [showWorksheet, op, diff]);

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-5 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {demoMode ? 'Demo Modul 3 · Hitung Bersusun Interaktif' : 'Studio Hitung Bersusun · Kotak Simpanan Otomatis'}
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {demoMode ? 'Coba Hitung Bersusun Langsung (Gratis)' : 'Latihan Hitung Bersusun & Kotak Simpanan'}
          </h3>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Mulai ketik dari kotak paling <strong>kanan (Satuan)</strong> — kursor otomatis bergeser ke kiri! Gunakan kotak putus-putus di atas untuk mencatat angka simpanan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold inline-flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-500" /> +{score} Poin
          </div>
          {!demoMode && (
            <button
              type="button"
              onClick={() => setShowWorksheet((v) => !v)}
              className="no-print tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> {showWorksheet ? 'Tutup Worksheet' : 'Cetak Worksheet A4'}
            </button>
          )}
        </div>
      </div>

      {/* Controls: Operation & Difficulty */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'add' as const, label: 'Penjumlahan (+)' },
            { id: 'sub' as const, label: 'Pengurangan (−)' },
            { id: 'mul' as const, label: 'Perkalian (×)' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleChangeOp(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                op === item.id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(['mudah', 'sedang', 'sulit'] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleChangeDiff(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${
                diff === d
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Column Arithmetic Board */}
      <div className="max-w-md mx-auto bg-slate-50/90 border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col items-center">
        {/* Carry-over dashed boxes */}
        <div className="flex items-center gap-2 mb-2 pl-10">
          {Array.from({ length: cols }).map((_, i) => (
            <input
              key={`carry-${i}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={carries[i] ?? ''}
              onChange={(e) => handleCarryInput(i, e.target.value)}
              placeholder="·"
              title="Kotak simpanan / pinjaman"
              className="w-11 h-9 sm:w-12 sm:h-10 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/70 text-center font-math text-sm font-extrabold text-amber-700 focus:outline-none focus:border-amber-500"
            />
          ))}
        </div>

        {/* Operand A */}
        <div className="flex items-center gap-2 pl-10">
          {aStr.split('').map((ch, i) => (
            <div
              key={`a-${i}`}
              className="w-11 h-12 sm:w-12 sm:h-14 flex items-center justify-center font-math text-3xl sm:text-4xl font-extrabold text-slate-900"
            >
              {ch}
            </div>
          ))}
        </div>

        {/* Operand B + Operator */}
        <div className="flex items-center gap-2 border-b-4 border-slate-900 pb-2 mb-3">
          <div className="w-8 font-math text-3xl font-extrabold text-indigo-600 text-center">
            {opSymbol}
          </div>
          {bStr.split('').map((ch, i) => (
            <div
              key={`b-${i}`}
              className="w-11 h-12 sm:w-12 sm:h-14 flex items-center justify-center font-math text-3xl sm:text-4xl font-extrabold text-slate-900"
            >
              {ch}
            </div>
          ))}
        </div>

        {/* Answer Boxes (Right-to-left focus flow) */}
        <div className="flex items-center gap-2 pl-10">
          {Array.from({ length: cols }).map((_, i) => (
            <input
              key={`ans-${i}`}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digits[i] ?? ''}
              onChange={(e) => handleDigitInput(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCheck();
              }}
              className={`w-11 h-14 sm:w-12 sm:h-16 rounded-2xl border-2 text-center font-math text-3xl sm:text-4xl font-extrabold focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                status === 'correct'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                  : status === 'wrong'
                    ? 'bg-rose-50 border-rose-400 text-rose-700'
                    : 'bg-white border-slate-300 text-slate-900'
              }`}
            />
          ))}
        </div>

        {/* Feedback */}
        {status === 'correct' && (
          <div className="mt-4 px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            Benar! {problem.a} {opSymbol} {problem.b} = {problem.answer} (+10 Poin!)
          </div>
        )}
        {status === 'wrong' && (
          <div className="mt-4 px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            Belum tepat — coba cek lagi mulai dari kolom Satuan paling kanan ya!
          </div>
        )}

        {showSteps && (
          <div className="mt-4 w-full p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-1">
            <div className="font-extrabold">Langkah Singkat:</div>
            <div>
              1. Mulai hitung dari angka paling kanan (satuan), lalu puluhan, lalu ratusan.
            </div>
            <div>
              2. Hasil yang tepat:{' '}
              <span className="font-math font-extrabold">
                {problem.a} {opSymbol} {problem.b} = {problem.answer}
              </span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleCheck}
            className="tactile-btn px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold shadow-xs cursor-pointer"
          >
            Periksa Jawaban
          </button>
          <button
            type="button"
            onClick={() => resetForProblem(generateColumnProblem(op, diff))}
            className="tactile-btn inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Soal Lain
          </button>
          <button
            type="button"
            onClick={() => setShowSteps((v) => !v)}
            className="tactile-btn inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold cursor-pointer"
          >
            <Lightbulb className="w-4 h-4" /> {showSteps ? 'Tutup Kunci' : 'Lihat Kunci'}
          </button>
        </div>
      </div>

      {/* Printable A4 Worksheet Generator */}
      {showWorksheet && (
        <div className="border-t border-slate-200 pt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-slate-900">
                Worksheet Hitung Bersusun A4 {childName ? `— ${childName}` : ''}
              </h4>
              <p className="text-xs text-slate-500">
                12 soal acak siap cetak + kunci jawaban di bawah halaman.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print tactile-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Simpan PDF
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {worksheetProblems.map((wp, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-300 bg-white font-math text-right"
              >
                <div className="text-[11px] text-slate-400 text-left font-sans font-bold mb-1">
                  Soal #{idx + 1}
                </div>
                <div className="text-xl font-extrabold text-slate-900">{wp.a}</div>
                <div className="text-xl font-extrabold text-slate-900 border-b-2 border-slate-900 pb-1">
                  {opSymbol} {wp.b}
                </div>
                <div className="h-8" />
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <strong className="text-slate-900">Kunci Jawaban: </strong>
            {worksheetProblems.map((wp, i) => `#${i + 1}: ${wp.answer}`).join(' · ')}
          </div>
        </div>
      )}
    </div>
  );
};
