import React, { lazy, Suspense } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { STAGES, TOTAL_MODULES } from '../cambridge/data/curriculum';
import { ENGLISH_THEMES, MERDEKA_PHASES, PRONUNCIATION_PACKS } from '../studio/data/englishData';
import { LISTENING_FLASHCARDS } from '../data/listeningFlashcards';
import { getFactKey } from '../data/curriculum';
import { createEmptyGrid } from '../lib/storage';
import { MultiplicationGrid } from './MultiplicationGrid';
import { DuelPlayPreview } from './DuelPlayPreview';
import {
  BUMP_PRICE,
  FRONT_PRICE,
  UPSELL_PRICE,
  formatRupiah,
  isBumpOfferEnabled,
  isUpsellOfferEnabled,
} from '../lib/offers';

const ColumnMathLab = lazy(() =>
  import('../studio/components/ColumnMathLab').then((m) => ({ default: m.ColumnMathLab }))
);

function illustrationGrid() {
  const grid = createEmptyGrid();
  for (let r = 1; r <= 10; r++) {
    for (let c = 1; c <= 10; c++) {
      const key = getFactKey(r, c);
      if (r <= 2 || c <= 2 || r === 10 || c === 10) {
        grid[key] = { status: 'lancar', attempts: 2, bestMs: 1800, lancarDays: ['1', '2'] };
      } else if (r === 5 || c === 5) {
        grid[key] = { status: 'lambat', attempts: 1, bestMs: 3600, lancarDays: [] };
      }
    }
  }
  return grid;
}

const PERKALIAN_GRID = illustrationGrid();
const SAMPLE_CARD = LISTENING_FLASHCARDS[0];
const SAMPLE_WORDS = ENGLISH_THEMES[0]?.words.slice(0, 6) ?? [];

type AccessKind = 'included' | 'bump' | 'upsell';

function accessLabel(kind: AccessKind): string {
  if (kind === 'included') return `Termasuk ${formatRupiah(FRONT_PRICE)}`;
  if (kind === 'bump') {
    return isBumpOfferEnabled()
      ? `Add-on · ${formatRupiah(BUMP_PRICE)}`
      : 'Add-on · terbuka setelah modul ini dibeli';
  }
  return isUpsellOfferEnabled()
    ? `Paket lengkap · ${formatRupiah(UPSELL_PRICE)}`
    : 'Paket lengkap · terbuka setelah paket lengkap dibeli';
}

interface ModuleBlockProps {
  id: string;
  eyebrow: string;
  title: string;
  benefit: string;
  bullets: string[];
  grades: string;
  access: AccessKind;
  reverse?: boolean;
  visual: React.ReactNode;
}

const ModuleBlock: React.FC<ModuleBlockProps> = ({
  id,
  eyebrow,
  title,
  benefit,
  bullets,
  grades,
  access,
  reverse = false,
  visual,
}) => (
  <article
    id={id}
    className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-10 border-b border-slate-200/80 last:border-0"
  >
    <div className={`lg:col-span-5 space-y-4 ${reverse ? 'lg:order-2' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">{eyebrow}</span>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${
            access === 'included'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}
        >
          {access !== 'included' && <Lock className="w-3 h-3" />}
          {accessLabel(access)}
        </span>
      </div>
      <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">{title}</h3>
      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{benefit}</p>
      <ul className="space-y-2">
        {bullets.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs font-bold text-slate-500">Cocok untuk: {grades}</p>
    </div>
    <div className={`lg:col-span-7 ${reverse ? 'lg:order-1' : ''}`}>{visual}</div>
  </article>
);

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white shadow-elevated overflow-hidden">
      <div className="h-9 px-4 flex items-center gap-1.5 border-b border-slate-100 bg-slate-50">
        <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
        <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
        <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
        <span className="ml-2 text-[11px] font-bold text-slate-400">Tampilan dari aplikasi KidStack</span>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  );
}

export const ModuleShowcase: React.FC = () => {
  const merdekaCount = MERDEKA_PHASES.reduce((sum, phase) => sum + phase.topics.length, 0);

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-4">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-2">Semua yang Bunda dapat</p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Satu aplikasi, beberapa modul yang memang ada di KidStack.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            Program inti tetap 30 Hari Kuasai Perkalian. Modul lain ditampilkan apa adanya: mana yang
            termasuk Rp49.000, mana yang terbuka sebagai add-on.
          </p>
        </div>

        <ModuleBlock
          id="modul-perkalian"
          eyebrow="Modul inti"
          title="30 Hari Kuasai Perkalian"
          benefit="Anak latihan sebentar tiap hari, dan Bunda melihat perkalian mana yang sudah lancar di peta 10×10."
          bullets={[
            'Sesi sekitar 10 menit: pemanasan, jurus, lalu latihan inti',
            '100 kotak diringkas lewat pola, lalu 15 fakta inti',
            'Peta 10×10 diperbarui setelah latihan',
          ]}
          grades="Kelas 3–6. Kelas 2 dengan pendampingan."
          access="included"
          visual={
            <Frame>
              <p className="text-xs font-bold text-slate-500 mb-3">Peta kemajuan 10×10 · komponen yang sama dengan aplikasi</p>
              <MultiplicationGrid mode="mastery" grid={PERKALIAN_GRID} compact />
            </Frame>
          }
        />

        <ModuleBlock
          id="modul-cambridge"
          eyebrow="Matematika lebih luas"
          title="Cambridge Primary Math"
          benefit="Anak yang sudah siap bisa lanjut ke jalur matematika bergaya Cambridge, dari fondasi awal sampai kelas 6."
          bullets={[
            `${TOTAL_MODULES} modul dari Early Years sampai Stage 6`,
            'Jalur Number, Geometry, dan Statistics',
            '6 game arena: Pasangan Angka, Cocokkan Kartu, Gerbang Operasi, Potong Pizza, Tangkap Jawaban, Target 45 Detik',
          ]}
          grades="PAUD/TK sampai Kelas 6, sesuai stage."
          access="upsell"
          reverse
          visual={
            <Frame>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STAGES.map((stage) => (
                  <div key={stage.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-[11px] font-extrabold text-blue-600">{stage.shortLabel}</div>
                    <div className="text-xs font-bold text-slate-800 mt-1 leading-snug">{stage.gradeLabel}</div>
                  </div>
                ))}
              </div>
            </Frame>
          }
        />

        <ModuleBlock
          id="modul-duel"
          eyebrow="Game kecepatan"
          title="Duel Ibu vs Anak"
          benefit="Bunda dan anak cepet-cepetan menjawab di satu layar, target di bawah 3 detik. Anak lebih betah karena belajarnya terasa seperti main bareng ibunya."
          bullets={[
            'Satu HP di tengah meja, dua sisi pemain',
            'Soal perkalian, dan di aplikasi juga ada mode tambah-kurang',
            'Bukan setoran hafalan: yang dilatih adalah menjawab cepat',
          ]}
          grades="Kelas 3–6, dimainkan bersama Bunda."
          access="included"
          visual={<DuelPlayPreview />}
        />

        <ModuleBlock
          id="modul-english"
          eyebrow="Bahasa Inggris"
          title="English Kids"
          benefit="Anak mengenal kosakata sehari-hari dan latihan bunyi, tanpa Bunda harus menyiapkan kartu sendiri."
          bullets={[
            `${ENGLISH_THEMES.length} tema kosakata, dari hewan sampai liburan`,
            `${PRONUNCIATION_PACKS.length} paket latihan pengucapan`,
            'Setiap kata punya arti Indonesia dan contoh kalimat',
          ]}
          grades="Anak SD yang mulai belajar kosakata Inggris."
          access="upsell"
          reverse
          visual={
            <Frame>
              <p className="text-xs font-bold text-slate-500 mb-3">
                Tema {ENGLISH_THEMES[0]?.title} · data yang sama dengan English Kids
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SAMPLE_WORDS.map((word) => (
                  <div key={word.en} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="text-lg">{word.emoji}</div>
                    <div className="text-sm font-extrabold text-slate-900">{word.en}</div>
                    <div className="text-xs text-slate-500">{word.id}</div>
                  </div>
                ))}
              </div>
            </Frame>
          }
        />

        <ModuleBlock
          id="modul-bersusun"
          eyebrow="Hitung bersusun"
          title="Hitung Bersusun"
          benefit="Anak belajar menulis satuan, puluhan, dan simpanan dengan rapi, langkah yang sering bikin PR jadi lama."
          bullets={[
            'Latihan penjumlahan, pengurangan, dan perkalian bersusun',
            'Kotak simpanan dan geser kursor dari kanan ke kiri',
            'Worksheet A4 bisa dicetak',
          ]}
          grades="Kelas 2–6, saat anak mulai menulis hitungan bersusun."
          access="bump"
          visual={
            <Frame>
              <Suspense fallback={<p className="text-sm text-slate-500">Menyiapkan lab hitung bersusun...</p>}>
                <ColumnMathLab demoMode />
              </Suspense>
            </Frame>
          }
        />

        <ModuleBlock
          id="modul-merdeka"
          eyebrow="Peta materi sekolah"
          title="Kurikulum Merdeka"
          benefit="Bunda bisa melihat topik matematika yang sedang dipelajari anak di sekolah, lalu memilih latihan yang nyambung."
          bullets={[
            `${merdekaCount} topik Fase A, B, dan C`,
            'Dikelompokkan Kelas 1–2, 3–4, dan 5–6',
            'Dari daftar topik, anak bisa lanjut ke latihan hitung bersusun',
          ]}
          grades="Kelas 1–6, sebagai peta materi."
          access="upsell"
          reverse
          visual={
            <Frame>
              <div className="space-y-3">
                {MERDEKA_PHASES.map((phase) => (
                  <div key={phase.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="text-sm font-extrabold text-slate-900">{phase.label}</div>
                    <div className="text-xs text-slate-500 mt-1">{phase.topics.length} topik</div>
                    <p className="text-xs text-slate-600 mt-2">{phase.topics[0]?.title}</p>
                  </div>
                ))}
              </div>
            </Frame>
          }
        />

        <ModuleBlock
          id="modul-flashcard"
          eyebrow="Menyimak"
          title="Listening Flashcard"
          benefit="Bunda membacakan pernyataan, anak menjawab tanpa melihat layar. Latihannya untuk fokus dan daya simak."
          bullets={[
            `${LISTENING_FLASHCARDS.length.toLocaleString('id-ID')} kartu tanya-jawab lisan`,
            '5 kategori, Level 1–3',
            'Bisa dibacakan dengan suara, lalu dicetak A4',
          ]}
          grades="Anak TK–SD, dengan Bunda yang membacakan."
          access="upsell"
          visual={
            <Frame>
              <div className="text-[11px] font-bold text-blue-600">
                {SAMPLE_CARD.code} · {SAMPLE_CARD.category} · Level {SAMPLE_CARD.level}
              </div>
              <p className="text-sm text-slate-700 mt-3 leading-relaxed">{SAMPLE_CARD.statement}</p>
              <p className="text-sm font-extrabold text-slate-900 mt-3">{SAMPLE_CARD.question}</p>
              <p className="text-xs text-slate-500 mt-2">Jawaban: {SAMPLE_CARD.answer}</p>
            </Frame>
          }
        />

        <ModuleBlock
          id="modul-bonus"
          eyebrow="Untuk orang tua"
          title="Rapor, sertifikat, dan panduan"
          benefit="Setelah anak latihan, Bunda punya bahan untuk melihat progres dan mendampingi tanpa harus menyiapkan soal dari nol."
          bullets={[
            'Rapor progres dan sertifikat siap cetak',
            'Panduan orang tua dan 12 kartu trik cepat',
            'Bank soal cerita untuk Kelas 3–6',
          ]}
          grades="Orang tua anak yang memakai program perkalian."
          access="upsell"
          reverse
          visual={
            <Frame>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {['Rapor & Sertifikat', 'Panduan Ortu', '12 Kartu Trik Cepat', 'Bank Soal Cerita'].map((item) => (
                  <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800">
                    {item}
                  </div>
                ))}
              </div>
            </Frame>
          }
        />
      </div>
    </section>
  );
};
