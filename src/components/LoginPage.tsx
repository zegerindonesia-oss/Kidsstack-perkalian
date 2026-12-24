import React, { useState } from 'react';
import {
  ArrowLeft,
  Mail,
  Lock,
  Phone,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  LogOut,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, getMayarCheckoutUrl } from '../lib/supabase';

interface LoginPageProps {
  userEmail: string | null;
  userPhone: string | null;
  hasAccess: boolean;
  checkingAccess: boolean;
  onBackToLanding: () => void;
  onRecheckAccess: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

type LoginMethod = 'email' | 'phone';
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
  onRecheckAccess,
  onSignOut,
}) => {
  const [method, setMethod] = useState<LoginMethod>('email');
  const [emailMode, setEmailMode] = useState<EmailMode>('signin');

  // Email fields
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  // Phone OTP fields
  const [phone, setPhone] = useState<string>('');
  const [otpCode, setOtpCode] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);

  // Status
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [infoMsg, setInfoMsg] = useState<string>('');

  const configured = isSupabaseConfigured();
  const mayarUrl = getMayarCheckoutUrl();
  const loggedInIdentity = userEmail || userPhone;

  const normalizeIndonesianPhone = (raw: string): string => {
    const cleaned = raw.replace(/[^\d+]/g, '');
    if (cleaned.startsWith('+')) return cleaned;
    if (cleaned.startsWith('0')) return `+62${cleaned.slice(1)}`;
    if (cleaned.startsWith('62')) return `+${cleaned}`;
    return `+62${cleaned}`;
  };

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

    // Standard email + password sign in
    const { error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    setLoading(false);
    if (error) {
      setErrorMsg('Email atau kata sandi salah. Jika baru beli di Mayar, coba daftar akun dulu atau masuk via Google / Link Email.');
    }
  };

  const handlePhoneSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setErrorMsg('Supabase belum dikonfigurasi di environment variables.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');

    const formatted = normalizeIndonesianPhone(phone);
    const { error } = await supabase.auth.signInWithOtp({ phone: formatted });
    setLoading(false);

    if (error) {
      setErrorMsg(`Gagal kirim OTP: ${error.message}. Pastikan Phone Auth (SMS/WhatsApp) sudah aktif di Supabase, atau gunakan Login Google / Email.`);
    } else {
      setOtpSent(true);
      setInfoMsg(`Kode OTP 6 digit telah dikirim ke ${formatted}.`);
    }
  };

  const handlePhoneVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setErrorMsg('');

    const formatted = normalizeIndonesianPhone(phone);
    const { error } = await supabase.auth.verifyOtp({
      phone: formatted,
      token: otpCode.trim(),
      type: 'sms',
    });
    setLoading(false);
    if (error) {
      setErrorMsg('Kode OTP salah atau kedaluwarsa. Silakan coba lagi.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Brand Panel (Desktop) */}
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
              <div className="text-xs text-slate-400">Ekosistem Edukasi FlowStack</div>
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
              '0 Iklan, 0 Gacha, 100% aman untuk anak SD kelas 3–6',
              'Termasuk Rapor Guru, 12 Kartu Jurus, & Bank Soal Cerita',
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
          <span>Akses Lifetime · Tanpa Langganan</span>
        </div>
      </div>

      {/* Right Auth Card Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-5 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile back link */}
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
            {/* CASE A: Logged in, waiting for active entitlement */}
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
                  Gunakan email yang sama (<strong className="text-slate-900">{loggedInIdentity}</strong>) saat menyelesaikan pembayaran di Mayar agar akses langsung aktif otomatis dalam hitungan detik.
                </div>

                <div className="space-y-2.5">
                  {mayarUrl ? (
                    <a
                      href={mayarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tactile-btn w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-600/20"
                    >
                      Beli Akses Lifetime · Rp97.500 <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={onBackToLanding}
                      className="tactile-btn w-full py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm cursor-pointer"
                    >
                      Lihat Paket KidStack · Rp97.500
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
              /* CASE B: Standard SaaS Login / Register Page */
              <div className="space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold mb-3">
                    <ShieldCheck className="w-3.5 h-3.5" /> Portal Anggota FlowStack
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                    {emailMode === 'signup' && method === 'email'
                      ? 'Buat Akun KidStack'
                      : 'Masuk ke KidStack'}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Masuk dengan akun Google, Email, atau Nomor HP Anda.
                  </p>
                </div>

                {!configured && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Info setup:</strong> Environment variable Supabase belum terdeteksi. Pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sudah disimpan di Vercel lalu lakukan Redeploy.
                  </div>
                )}

                {/* Google 1-Click Login */}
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
                    atau gunakan
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                {/* Method Switcher: Email vs Nomor HP */}
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setMethod('email');
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                    className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      method === 'email'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" /> Email
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMethod('phone');
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                    className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      method === 'phone'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" /> Nomor HP
                  </button>
                </div>

                {/* Alerts */}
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

                {/* EMAIL FORM */}
                {method === 'email' && (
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
                          : 'Belum punya password? Daftar akun'}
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
                )}

                {/* PHONE OTP FORM */}
                {method === 'phone' && (
                  <form
                    onSubmit={otpSent ? handlePhoneVerifyOtp : handlePhoneSendOtp}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Nomor HP (Indonesia)
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          disabled={otpSent}
                          placeholder="081234567890"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
                        />
                      </div>
                    </div>

                    {otpSent && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Kode OTP (6 Digit)
                        </label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            maxLength={6}
                            placeholder="123456"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 font-math text-sm font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                        : otpSent
                          ? 'Verifikasi & Masuk'
                          : 'Kirim Kode OTP'}
                    </button>

                    {otpSent && (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtpCode('');
                        }}
                        className="w-full text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Ubah nomor HP
                      </button>
                    )}
                  </form>
                )}

                {/* Bottom Purchase Link */}
                <div className="pt-4 border-t border-slate-100 text-center space-y-1.5">
                  <p className="text-xs text-slate-500">Belum punya lisensi KidStack 30 Hari?</p>
                  {mayarUrl ? (
                    <a
                      href={mayarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
                    >
                      Beli Akses Lifetime · Rp97.500 <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={onBackToLanding}
                      className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      Lihat Paket & 6 Bonus · Rp97.500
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
