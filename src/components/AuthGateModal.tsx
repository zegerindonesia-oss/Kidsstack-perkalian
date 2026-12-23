import React, { useState } from 'react';
import {
  Mail,
  X,
  CheckCircle2,
  Lock,
  ExternalLink,
  RefreshCw,
  LogOut,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { supabase, getMayarCheckoutUrl } from '../lib/supabase';

interface AuthGateModalProps {
  open: boolean;
  userEmail: string | null;
  hasAccess: boolean;
  checkingAccess: boolean;
  onClose: () => void;
  onRecheckAccess: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  open,
  userEmail,
  hasAccess,
  checkingAccess,
  onClose,
  onRecheckAccess,
  onSignOut,
}) => {
  const [email, setEmail] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [sent, setSent] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  if (!open) return null;

  const mayarUrl = getMayarCheckoutUrl();

  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !email.trim()) return;

    setSending(true);
    setErrorMsg('');
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    setSending(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl border border-slate-200 shadow-elevated max-w-md w-full p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        {/* STATE 1: Logged in, but no KidStack entitlement yet */}
        {userEmail && !hasAccess ? (
          <div className="space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Akses KidStack Belum Aktif
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Anda masuk sebagai <strong className="text-slate-900">{userEmail}</strong>, namun email ini belum terdaftar pada paket KidStack 30 Hari.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
              Pastikan saat membayar di Mayar Anda menggunakan alamat email yang sama (<strong className="text-slate-800">{userEmail}</strong>) agar akses langsung aktif otomatis.
            </div>

            <div className="space-y-2.5">
              {mayarUrl ? (
                <a
                  href={mayarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tactile-btn w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-600/20"
                >
                  Ambil Akses di Mayar · Rp97.500 <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <a
                  href="#harga"
                  onClick={onClose}
                  className="tactile-btn w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  Lihat Paket KidStack · Rp97.500 <ArrowRight className="w-4 h-4" />
                </a>
              )}

              <button
                type="button"
                disabled={checkingAccess}
                onClick={onRecheckAccess}
                className="tactile-btn w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checkingAccess ? 'animate-spin' : ''}`} />
                {checkingAccess ? 'Memeriksa akses...' : 'Sudah bayar? Cek Ulang Akses'}
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-rose-600 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Ganti Email / Keluar
              </button>
            </div>
          </div>
        ) : sent ? (
          /* STATE 2: Magic link sent */
          <div className="text-center space-y-4 py-2">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Link Masuk Terkirim!
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Cek kotak masuk (atau folder Spam/Promosi) pada email{' '}
                <strong className="text-slate-900">{email}</strong> lalu klik tombol masuk di email tersebut.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setEmail('');
              }}
              className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
            >
              Gunakan alamat email lain
            </button>
          </div>
        ) : (
          /* STATE 3: Login form */
          <form onSubmit={handleSendMagicLink} className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold mb-3">
                <ShieldCheck className="w-3.5 h-3.5" /> Akun FlowStack · Tanpa Password
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Masuk ke Aplikasi KidStack
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Masukkan email yang Anda pakai saat membeli di Mayar. Kami akan mengirim link masuk instan ke email Anda.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Alamat Email Pembeli
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="ayah.bunda@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {errorMsg && (
                <p className="text-xs font-semibold text-rose-600 mt-2">{errorMsg}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={sending}
              className="tactile-btn w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
            >
              {sending ? 'Mengirim Link Masuk...' : 'Kirim Link Masuk ke Email'}
            </button>

            <div className="pt-4 border-t border-slate-100 text-center space-y-2">
              <p className="text-xs text-slate-500">Belum punya akses KidStack 30 Hari?</p>
              {mayarUrl ? (
                <a
                  href={mayarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  Ambil Akses Seumur Hidup · Rp97.500 <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <a
                  href="#harga"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                >
                  Lihat Paket & 6 Bonus · Rp97.500 <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
