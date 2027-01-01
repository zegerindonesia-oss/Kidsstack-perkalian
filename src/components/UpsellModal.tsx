import React from 'react';
import { X } from 'lucide-react';
import { formatRupiah, UPSELL_PRICE } from '../lib/offers';

interface UpsellModalProps {
  open: boolean;
  onAccept: () => void;
  onSkip: () => void;
}

export const UpsellModal: React.FC<UpsellModalProps> = ({ open, onAccept, onSkip }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/70 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Setelah pembayaran</p>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">Buka paket lengkap?</h3>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
            aria-label="Tutup penawaran"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Paket lengkap membuka Cambridge, English Kids, Kurikulum Merdeka, Listening Flashcard, serta
          rapor dan sertifikat. Harga mengikuti tautan Mayar yang dikonfigurasi.
        </p>
        <div className="font-math text-2xl font-extrabold text-slate-900">{formatRupiah(UPSELL_PRICE)}</div>
        <button
          type="button"
          onClick={onAccept}
          className="tactile-btn w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer"
        >
          Lihat paket lengkap
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="w-full py-2 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          Nanti saja, masuk ke modul Perkalian
        </button>
      </div>
    </div>
  );
};
