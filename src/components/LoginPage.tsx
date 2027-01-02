import React, { useState } from 'react';
import {
  ArrowLeft,
  Mail,
  Lock,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, getMayarCheckoutUrl } from '../lib/supabase';
import { FRONT_PRICE, formatRupiah } from '../lib/offers';

interface LoginPageProps {
  userEmail: string | null;
  userPhone: string | null;
  hasAccess: boolean;
  checkingAccess: boolean;
  onBackToLanding: () => void;
  onOpenCheckout: () => void;
  onRecheckAccess: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

type EmailMode = 'signin' | 'signup' | 'magic';

const GoogleIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.61H1.28a12 12 0 0 0 0 10.78l4-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
    />
  </svg>
);

export const LoginPage: React.FC<LoginPageProps> = ({
  userEmail,
  userPhone,
  hasAccess,
  checkingAccess,
  onBackToLanding,
  onOpenCheckout,
  onRecheckAccess,
  onSignOut,
}) => {
  const [emailMode, setEmailMode] = useState<EmailMode>('signin');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [infoMsg, setInfoMsg] = useState<string>('');

  const configured = isSupabaseConfigured();
  const mayarUrl = getMayarCheckoutUrl();
  const loggedInIdentity = userEmail || userPhone;

  const handleGoogleLogin = async () => {
    if (!supabase) {
      setErrorMsg('Supabase belum dikonfigurasi di environment variables.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setErrorMsg('Supabase belum dikonfigurasi di environment variables.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');

    const cleanEmail = email.trim().toLowerCase();

    if (emailMode === 'magic') {
      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: { emailRedirectTo: window.location.origin },
      });
      setLoading(false);
      if (error) {
        setErrorMsg(error.message);
      } else {
        setInfoMsg(`Link masuk instan telah dikirim ke ${cleanEmail}. Silakan cek inbox atau folder Spam.`);
      }
      return;
    }

    if (emailMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      setLoading(false);
      if (error) {
        setErrorMsg(error.message);
      } else if (!data.session) {
        setInfoMsg(`Akun berhasil dibuat! Cek email ${cleanEmail} untuk konfirmasi, lalu silakan masuk.`);
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    setLoading(false);
    if (error) {
      setErrorMsg('Email atau kata sandi salah. Jika baru beli di Mayar, coba daftar akun dulu atau masuk via Google / Link Email.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-slate-900 text-white p-10 xl:p-12 flex-col justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer mb-10"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Halaman Utama
          </button>

          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-math font-extrabold text-base flex items-center justify-center">
              KS
            </div>
            <div>
              <div className="font-extrabold text-xl tracking-tight">KidStack</div>
              <div className="text-xs text-slate-400">Produk Edukasi Digital FlowStack</div>
            </div>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight leading-tight mb-4">
            Satu akun untuk akses seumur hidup & progres hingga 3 anak.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed mb-8">
            Semua Peta Perkalian 10×10, jadwal 30 hari, dan 6 bonus siap cetak tersimpan otomatis di cloud sehingga anak bisa belajar dari HP, tablet, maupun laptop.
          </p>

          <ul className="space-y-3.5 text-sm text-slate-200">
            {[
              'Program 30 Hari Otomatisasi Perkalian 1–10 (10 menit/hari)',
              'Sinkronisasi cloud hingga 3 profil anak dalam 1 akun',
              '0 Iklan, 100% aman & bebas distraksi untuk anak SD kelas 3–6',
              'Termasuk Rapor Guru, 12 Kartu Trik Cepat, & Bank Soal Cerita',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-8 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
          <span>KidStack by FlowStack</span>
          <span>Akses Lifetime · {formatRupiah(FRONT_PRICE)}</span>
        </div>
      </div>

      {/* Right Auth Card Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-5 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-math font-bold text-xs flex items-center justify-center">
                KS
              </div>
              <span className="font-extrabold text-slate-900 text-sm">KidStack</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-elevated p-6 sm:p-8">
            {loggedInIdentity && !hasAccess ? (
              <div className="space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                  <Sparkles className="w-6 h-6" />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                    Aktivasi Paket Lifetime
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                    Akses KidStack Belum Aktif
                  </h2>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Anda masuk sebagai <strong className="text-slate-900">{loggedInIdentity}</strong>. Akun ini belum memiliki lisensi aktif untuk <strong>KidStack Perkalian 30 Hari</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs text-slate-700 leading-relaxed">
                  Gunakan email yang sama (<strong className="text-slate-900">{loggedInIdentity}</strong>) saat membayar di Mayar agar akses langsung aktif otomatis dalam hitungan detik.
                </div>

                <div className="space-y-2.5">
                  {mayarUrl ? (
                    <button
                      type="button"
                      onClick={onOpenCheckout}
                      className="tactile-btn w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 cursor-pointer"
                    >
                      Beli Akses Lifetime · {formatRupiah(FRONT_PRICE)} <ExternalLink className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onBackToLanding}
                      className="tactile-btn w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer"
                    >
                      Lihat Paket KidStack · {formatRupiah(FRONT_PRICE)}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={checkingAccess}
                    onClick={onRecheckAccess}
                    className="tactile-btn w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${checkingAccess ? 'animate-spin' : ''}`} />
                    {checkingAccess ? 'Memeriksa status akses...' : 'Sudah bayar? Cek Ulang Akses'}
                  </button>

                  <button
                    type="button"
                    onClick={onSignOut}
                    className="w-full py-2.5 text-xs font-bold text-slate-500 hover:text-rose-600 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Keluar / Ganti Akun
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold mb-3">
                    <ShieldCheck className="w-3.5 h-3.5" /> Portal Anggota FlowStack
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    {emailMode === 'signup' ? 'Buat Akun KidStack' : 'Masuk ke KidStack'}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Masuk 1 klik dengan Google atau gunakan Email Anda.
                  </p>
                </div>

                {!configured && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Info setup:</strong> Environment variable Supabase belum terdeteksi di lingkungan ini.
                  </div>
                )}

                <button
                  type="button"
                  disabled={loading || !configured}
                  onClick={handleGoogleLogin}
                  className="tactile-btn w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-sm flex items-center justify-center gap-2.5 shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  <GoogleIcon />
                  Lanjutkan dengan Google
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="shrink mx-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    atau dengan email
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700 leading-relaxed">
                    {errorMsg}
                  </div>
                )}
                {infoMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 leading-relaxed">
                    {infoMsg}
                  </div>
                )}

                <form onSubmit={handleEmailSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Alamat Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        placeholder="ayah.bunda@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {emailMode !== 'magic' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Kata Sandi
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          placeholder="Minimal 6 karakter"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !configured}
                    className="tactile-btn w-full py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
                  >
                    {loading
                      ? 'Memproses...'
                      : emailMode === 'signup'
                        ? 'Daftar Akun'
                        : emailMode === 'magic'
                          ? 'Kirim Link Masuk ke Email'
                          : 'Masuk'}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEmailMode(emailMode === 'signup' ? 'signin' : 'signup');
                        setErrorMsg('');
                        setInfoMsg('');
                      }}
                      className="font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      {emailMode === 'signup'
                        ? 'Sudah punya akun? Masuk'
                        : 'Belum punya password? Daftar'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEmailMode(emailMode === 'magic' ? 'signin' : 'magic');
                        setErrorMsg('');
                        setInfoMsg('');
                      }}
                      className="font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {emailMode === 'magic' ? 'Pakai password' : 'Masuk via Link Email'}
                    </button>
                  </div>
                </form>

                <div className="pt-4 border-t border-slate-100 text-center space-y-1.5">
                  <p className="text-xs text-slate-500">Belum punya lisensi KidStack 30 Hari?</p>
                  {mayarUrl ? (
                    <button
                      type="button"
                      onClick={onOpenCheckout}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                    >
                      Beli Akses Lifetime · {formatRupiah(FRONT_PRICE)} <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onBackToLanding}
                      className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      Lihat Paket KidStack · {formatRupiah(FRONT_PRICE)}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
