import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X, MapPin } from 'lucide-react';
import { sound } from '../lib/sound';

const RECENT_BUYERS = [
  { name: 'Bunda Ratna', city: 'Surabaya', time: '2 menit lalu' },
  { name: 'Ayah Hendra', city: 'Bandung', time: '5 menit lalu' },
  { name: 'Bunda Maya', city: 'Jakarta Selatan', time: '7 menit lalu' },
  { name: 'Bunda Dewi', city: 'Semarang', time: '9 menit lalu' },
  { name: 'Ayah Rizky', city: 'Bekasi', time: '12 menit lalu' },
  { name: 'Bunda Rina', city: 'Yogyakarta', time: '14 menit lalu' },
  { name: 'Bunda Sari', city: 'Medan', time: '18 menit lalu' },
  { name: 'Ayah Dimas', city: 'Makassar', time: '21 menit lalu' },
  { name: 'Bunda Putri', city: 'Tangerang', time: '24 menit lalu' },
  { name: 'Bunda Nisa', city: 'Malang', time: '29 menit lalu' },
];

export const PurchaseToast: React.FC = () => {
  const [dismissed, setDismissed] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(false);
  const [index, setIndex] = useState<number>(0);

  useEffect(() => {
    if (dismissed) return;

    let hideTimer: number | undefined;
    let nextTimer: number | undefined;

    const showOnce = (idx: number) => {
      setIndex(idx % RECENT_BUYERS.length);
      setVisible(true);
      sound.chime();

      hideTimer = window.setTimeout(() => {
        setVisible(false);
        nextTimer = window.setTimeout(() => {
          showOnce(idx + 1);
        }, 9000);
      }, 5200);
    };

    const initialTimer = window.setTimeout(() => {
      showOnce(0);
    }, 4500);

    return () => {
      window.clearTimeout(initialTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
      if (nextTimer) window.clearTimeout(nextTimer);
    };
  }, [dismissed]);

  if (dismissed) return null;

  const buyer = RECENT_BUYERS[index];

  return (
    <div className="fixed bottom-4 left-4 z-40 pointer-events-none max-w-[310px] sm:max-w-[340px]">
      <AnimatePresence>
        {visible && (
          <motion.div
            key={`${buyer.name}-${index}`}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-elevated rounded-2xl p-3.5 pr-9 relative flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <div className="text-xs font-extrabold text-slate-900 truncate">
                {buyer.name}{' '}
                <span className="font-semibold text-slate-500 inline-flex items-center gap-0.5">
                  · <MapPin className="w-3 h-3 inline text-blue-600" />
                  {buyer.city}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 leading-snug mt-0.5">
                Baru saja mengambil <strong className="text-blue-600">Paket Lifetime KidStack</strong>
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 mt-0.5">
                Terverifikasi · {buyer.time}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Tutup notifikasi"
              className="absolute top-2.5 right-2.5 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
