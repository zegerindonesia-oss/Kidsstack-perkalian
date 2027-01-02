import React, { useMemo, useState } from 'react';
import { X, ShieldCheck, ExternalLink, Lock, CheckCircle2, Loader2 } from 'lucide-react';
import {
  formatRupiah,
  getCheckoutUrlForOffer,
  getOfferLabel,
  getOfferPrice,
  isBumpOfferEnabled,
  type OfferKey,
} from '../lib/offers';

interface CheckoutModalProps {
  open: boolean;
  offer?: OfferKey;
  prefillEmail?: string | null;
  onClose: () => void;
  onAfterPayment: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  offer = 'front',
  prefillEmail,
  onClose,
  onAfterPayment,
}) => {
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [includeBump, setIncludeBump] = useState<boolean>(false);

  const effectiveOffer: OfferKey = useMemo(() => {
    if (offer === 'front' && includeBump && isBumpOfferEnabled()) {
      return getCheckoutUrlForOffer('front_bump') ? 'front_bump' : 'front';
    }
    return offer;
  }, [offer, includeBump]);

  const rawUrl = getCheckoutUrlForOffer(effectiveOffer);
  const price = getOfferPrice(effectiveOffer);
  const label = getOfferLabel(effectiveOffer);

  if (!open) return null;

  const checkoutUrl = (() => {
    if (!rawUrl) return '';
    if (!prefillEmail) return rawUrl;
    try {
      const url = new URL(rawUrl);
      if (!url.searchParams.has('email')) {
        url.searchParams.set('email', prefillEmail);
      }
      return url.toString();
    } catch {
      return rawUrl;
    }
  })();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl h-[92vh] sm:h-[88vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-math font-extrabold text-xs flex items-center justify-center shrink-0">
              KS
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 text-sm truncate">
                  Pembayaran {label}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-math text-[11px] font-bold shrink-0">
                  {formatRupiah(price)}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
                Tetap di website KidStack · Aktivasi otomatis setelah lunas
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 cursor-pointer shrink-0"
            aria-label="Tutup jendela pembayaran"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {offer === 'front' && isBumpOfferEnabled() && (
          <label className="px-5 py-3 border-b border-slate-200 bg-amber-50 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeBump}
              onChange={(e) => {
                setIncludeBump(e.target.checked);
                setIframeLoaded(false);
              }}
              className="mt-1"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Tambah Hitung Bersusun</strong>
              {' · '}
              {formatRupiah(getOfferPrice('bump'))}
              . Modul ini membantu anak yang mulai masuk penjumlahan dan pengurangan bersusun.
            </span>
          </label>
        )}

        <div className="relative flex-1 bg-slate-50 overflow-hidden">
          {checkoutUrl ? (
            <>
              {!iframeLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white z-10">
                  <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
                  <p className="text-xs font-semibold text-slate-500">
                    Menyiapkan halaman pembayaran aman...
                  </p>
                </div>
              )}
              <iframe
                src={checkoutUrl}
                title="Pembayaran KidStack by FlowStack"
                className="w-full h-full border-0 bg-white"
                allow="payment *; clipboard-write"
                onLoad={() => setIframeLoaded(true)}
              />
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-3">
              <ShieldCheck className="w-10 h-10 text-amber-500" />
              <h4 className="font-extrabold text-slate-900 text-base">
                Link Checkout Mayar Belum Diatur
              </h4>
              <p className="text-xs text-slate-600 max-w-sm">
                Isi URL pembayaran Mayar di Environment Variables Vercel, lalu redeploy preview.
              </p>
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          {checkoutUrl ? (
            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600"
            >
              QR / E-Wallet tidak muncul? Buka di tab baru <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onAfterPayment();
            }}
            className="tactile-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Sudah Bayar? Masuk Aplikasi
          </button>
        </div>
      </div>
    </div>
  );
};
