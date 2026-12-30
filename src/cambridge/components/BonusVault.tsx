import React, { useMemo, useState } from 'react';
import {
  Printer,
  RefreshCw,
  BookOpen,
  FileText,
  Layers,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { STAGES, type StageId } from '../data/curriculum';

type WorksheetTopic = 'add_sub' | 'mul_div' | 'fractions' | 'mixed';

interface WorksheetProblem {
  no: number;
  prompt: string;
  answer: string;
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildWorksheet(stage: StageId, topic: WorksheetTopic, seed: number): WorksheetProblem[] {
  void seed;
  const items: WorksheetProblem[] = [];
  for (let i = 1; i <= 20; i++) {
    const mode =
      topic === 'mixed'
        ? (['add_sub', 'mul_div', 'fractions'][i % 3] as WorksheetTopic)
        : topic;

    if (mode === 'add_sub') {
      const maxVal = stage === 'EY' ? 9 : stage === 'S1' ? 20 : stage === 'S2' ? 90 : stage === 'S3' ? 450 : 2500;
      const a = rand(Math.max(2, Math.floor(maxVal / 5)), maxVal);
      const b = rand(1, Math.max(2, Math.floor(a * 0.8)));
      const isAdd = i % 2 === 1;
      items.push({
        no: i,
        prompt: `${a.toLocaleString('id-ID')} ${isAdd ? '+' : '−'} ${b.toLocaleString('id-ID')} = ______`,
        answer: String(isAdd ? a + b : a - b),
      });
    } else if (mode === 'mul_div') {
      const maxFactor = stage === 'EY' || stage === 'S1' ? 5 : stage === 'S2' ? 10 : stage === 'S3' ? 12 : 24;
      const a = rand(2, maxFactor);
      const b = rand(2, 9);
      const isMul = i % 2 === 1;
      items.push({
        no: i,
        prompt: isMul ? `${a} × ${b} = ______` : `${a * b} ÷ ${b} = ______`,
        answer: String(isMul ? a * b : a),
      });
    } else {
      const den = [2, 4, 5, 8, 10][i % 5];
      const base = den * rand(2, stage === 'EY' || stage === 'S1' ? 4 : 12);
      const num = i % 2 === 0 && den > 2 ? 3 : 1;
      items.push({
        no: i,
        prompt: `${num}/${den} dari ${base} = ______`,
        answer: String((base / den) * num),
      });
    }
  }
  return items;
}

const TRICK_CARDS = [
  { title: 'Pasangan 10 (Number Bonds)', body: '1+9, 2+8, 3+7, 4+6, 5+5. Fondasi berhitung cepat tanpa jari untuk Stage 1–2.' },
  { title: 'Trik Kompensasi (+9 & +19)', body: '47 + 19 = (47 + 20) − 1 = 66. Bulatkan ke puluhan terdekat, lalu kurangi selisihnya!' },
  { title: 'Trik Ganda (×4 & ×8)', body: '×4 = gandakan 2 kali (×2 lalu ×2). ×8 = gandakan 3 kali!' },
  { title: 'Pecah Puluhan (Distributif)', body: '36 × 4 = (30 × 4) + (6 × 4) = 120 + 24 = 144.' },
  { title: 'Persen Kilat (10%, 25%, 50%)', body: '50% = ÷2 · 25% = ÷4 · 10% = ÷10 (geser koma 1 langkah ke kiri).' },
  { title: 'Aturan BODMAS Cambridge', body: 'Kurung → Pangkat → Kali & Bagi (kiri ke kanan) → Tambah & Kurang.' },
  { title: 'Segitiga J-K-W (Kecepatan)', body: 'Jarak = Kecepatan × Waktu · Kecepatan = Jarak ÷ Waktu.' },
  { title: 'Sudut Wajib Hafal', body: 'Siku-siku = 90° · Garis lurus & Segitiga = 180° · Segi empat & Lingkaran = 360°.' },
];

export const BonusVault: React.FC<{ childName: string; defaultStage: StageId }> = ({
  childName,
  defaultStage,
}) => {
  const [tab, setTab] = useState<'worksheet' | 'ebook' | 'cards'>('worksheet');
  const [stage, setStage] = useState<StageId>(defaultStage);
  const [topic, setTopic] = useState<WorksheetTopic>('mixed');
  const [seed, setSeed] = useState(1);
  const [showAnswers, setShowAnswers] = useState(true);

  const problems = useMemo(() => buildWorksheet(stage, topic, seed), [stage, topic, seed]);
  const stageMeta = STAGES.find((s) => s.id === stage) ?? STAGES[0];

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
            Brankas Bonus Digital & Cetak A4
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
            Worksheet A4, Ebook Ortu & Kartu Trik
          </h2>
        </div>

        <div className="inline-flex bg-white border border-slate-200 rounded-2xl p-1 gap-1">
          {[
            { id: 'worksheet', label: 'Worksheet A4', icon: FileText },
            { id: 'ebook', label: 'Ebook Ortu', icon: BookOpen },
            { id: 'cards', label: 'Kartu Trik A4', icon: Layers },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  tab === t.id
                    ? 'bg-red-700 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: INFINITE PRINTABLE A4 WORKSHEET GENERATOR */}
      {tab === 'worksheet' && (
        <div className="space-y-5">
          <div className="no-print bg-white rounded-3xl border border-slate-200 p-5 shadow-card flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Level Cambridge
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as StageId)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-[#FAF9F7]"
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.ageRange})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Topik Lembar Kerja
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as WorksheetTopic)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-[#FAF9F7]"
                >
                  <option value="mixed">Campuran Cambridge</option>
                  <option value="add_sub">Penjumlahan & Pengurangan</option>
                  <option value="mul_div">Perkalian & Pembagian</option>
                  <option value="fractions">Pecahan & Bagian</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSeed((s) => s + 1)}
                className="tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Acak Soal Baru
              </button>
              <button
                type="button"
                onClick={() => setShowAnswers((v) => !v)}
                className="tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
              >
                {showAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showAnswers ? 'Sembunyikan Kunci' : 'Tampilkan Kunci'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-extrabold shadow-crimson cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Cetak / Simpan PDF A4
              </button>
            </div>
          </div>

          {/* Printable A4 Sheet */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-card space-y-6">
            <div className="flex items-start justify-between gap-4 border-b-2 border-red-700 pb-4">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-widest text-red-700">
                  Cambridge Math by FlowStack · Lembar Kerja Cetak A4
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  Latihan {stageMeta.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nama: <strong className="text-slate-900">{childName}</strong> · Tanggal: _______________ · Skor: _____ / 20
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-red-700 text-white font-math font-extrabold text-sm flex items-center justify-center shrink-0">
                CM
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              {problems.map((p) => (
                <div
                  key={p.no}
                  className="flex items-center gap-3 py-2 border-b border-dashed border-slate-200 font-math text-sm sm:text-base text-slate-900"
                >
                  <span className="w-6 h-6 rounded-md bg-red-50 text-red-700 text-xs font-bold flex items-center justify-center shrink-0">
                    {p.no}
                  </span>
                  <span>{p.prompt}</span>
                </div>
              ))}
            </div>

            {showAnswers && (
              <div className="pt-5 border-t border-slate-200">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                  Kunci Jawaban (Untuk Ayah & Bunda)
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 text-xs font-math text-slate-700">
                  {problems.map((p) => (
                    <div key={p.no} className="px-2 py-1 rounded bg-slate-50 border border-slate-200">
                      <span className="text-slate-400">{p.no}.</span> <strong>{p.answer}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: EBOOK PANDUAN ORANG TUA */}
      {tab === 'ebook' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-card space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
                Bonus Ebook Eksklusif · Siap Cetak A4
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                Mendampingi Anak Belajar Matematika Cambridge dari PAUD s/d Kelas 6
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Panduan praktis 15 menit tanpa drama, tanpa suara tinggi, dan berbasis riset Growth Mindset.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print tactile-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-700 text-white text-xs font-extrabold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Ebook
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                title: '1. Aturan Emas 15–20 Menit & Berhenti Saat Senang',
                body: 'Jangan memaksa anak belajar 1–2 jam saat sudah lelah. Selesaikan 1–2 modul (sampai keluar 3 bintang & checklist "Kamu Sudah Bisa..."), lalu tutup dengan pujian spesifik agar otak anak mengaitkan matematika dengan rasa bangga.',
              },
              {
                title: '2. Skrip Pengganti Saat Anak Salah Menjawab',
                body: 'Hindari berkata "Kok gitu aja salah sih?". Ganti dengan: "Menarik caramu! Yuk kita lihat petunjuk Camby bareng, kira-kira bagian mana yang bisa kita cek ulang?" Ini mematikan rasa takut salah (math anxiety).',
              },
              {
                title: '3. Kenapa Urutan Cambridge Tidak Boleh Lompat',
                body: 'Kerangka Cambridge menyusun konsep secara spiral: dari benda konkret → gambar visual → simbol abstrak. Pastikan 3 bintang di modul dasar sebelum naik ke level berikutnya.',
              },
              {
                title: '4. Cara Membaca Laporan Orang Tua dalam 2 Menit',
                body: 'Setiap akhir pekan, buka tab Laporan Ortu. Cek cabang materi dengan akurasi terendah (Bilangan, Geometri, atau Statistika), lalu cetak 1 lembar Worksheet A4 khusus topik tersebut untuk latihan offline santai.',
              },
            ].map((sec) => (
              <div key={sec.title} className="p-5 rounded-2xl bg-[#FAF9F7] border border-slate-200/80 space-y-2">
                <h4 className="font-extrabold text-slate-900 text-sm flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  {sec.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: KARTU TRIK CEPAT A4 */}
      {tab === 'cards' && (
        <div className="space-y-4">
          <div className="no-print flex justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-700 text-white text-xs font-extrabold cursor-pointer shadow-crimson"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak 8 Kartu Trik A4
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TRICK_CARDS.map((card, i) => (
              <div
                key={card.title}
                className="print-break-inside-avoid bg-white rounded-2xl border-2 border-slate-200 p-5 shadow-card space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-math text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                    Kartu Trik #{i + 1}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">Cambridge by FlowStack</span>
                </div>
                <h4 className="font-extrabold text-slate-900 text-base">{card.title}</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
