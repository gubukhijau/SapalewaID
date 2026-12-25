import React, { useEffect, useState } from 'react';
import { Link, useRouter } from '../../context/RouterContext';
import { AUTH_REDIRECT_STORAGE_KEY, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isValidEmail } from '../../lib/utils';
import { Button, InputField } from '../../components/ui/Primitives';

export function AuthPage({ mode }: { mode: 'login' | 'register' | 'reset' }) {
  const { user, authReady, loginWithGoogle, loginWithEmail, registerWithEmail, sendResetPassword } = useAuth();
  const { showToast } = useToast();
  const { navigate, query } = useRouter();

  const redirectTo = query.get('redirect') || '/dashboard';
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authReady || !user) return;
    let saved = '';
    try {
      saved = sessionStorage.getItem(AUTH_REDIRECT_STORAGE_KEY) || '';
      if (saved) sessionStorage.removeItem(AUTH_REDIRECT_STORAGE_KEY);
    } catch {
      saved = '';
    }
    if (saved && saved.startsWith('/') && !saved.startsWith('//')) {
      showToast('Berhasil masuk dengan Google.', 'success');
      navigate(saved);
    }
  }, [authReady, user, navigate, showToast]);

  const handleGoogle = async () => {
    setBusy(true);
    try {
      const flow = await loginWithGoogle(redirectTo);
      if (flow === 'redirect') {
        showToast('Popup diblokir browser. Mengalihkan ke halaman login Google...', 'info');
        return;
      }
      showToast('Berhasil masuk dengan Google.', 'success');
      navigate(redirectTo);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
          ? err.code
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        showToast('Login Google dibatalkan.', 'info');
      } else if (code === 'auth/popup-blocked') {
        showToast(
          'Popup login diblokir oleh browser. Izinkan popup untuk situs ini atau masuk menggunakan email & password.',
          'error',
        );
      } else if (code === 'auth/unauthorized-domain') {
        showToast('Domain ini belum terdaftar di Authorized Domains Firebase Authentication.', 'error');
      } else if (code === 'auth/network-request-failed') {
        showToast('Koneksi jaringan bermasalah. Periksa internet Anda dan coba lagi.', 'error');
      } else {
        showToast(err instanceof Error ? err.message : 'Login Google gagal.', 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showToast('Masukkan alamat email yang valid.', 'error');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
        showToast('Selamat datang kembali di Sapalewa.', 'success');
        navigate(redirectTo);
      } else if (mode === 'register') {
        if (!name.trim() || password.length < 6) {
          showToast('Isi nama lengkap dan password minimal 6 karakter.', 'error');
          setBusy(false);
          return;
        }
        await registerWithEmail(name, email, password, whatsapp);
        showToast('Akun berhasil dibuat.', 'success');
        navigate(redirectTo);
      } else {
        await sendResetPassword(email);
        showToast('Tautan reset password telah dikirim ke email Anda.', 'success');
        navigate('/login');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Autentikasi gagal.';
      if (msg.includes('operation-not-allowed')) {
        showToast('Login Email/Password belum diaktifkan di Firebase Console. Silakan gunakan Google Sign-In.', 'error');
      } else {
        showToast('Email atau password tidak sesuai. Silakan coba lagi.', 'error');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="soft-card p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-bold text-[#303034]">
            {mode === 'login' ? 'Masuk ke SAPALEWA' : mode === 'register' ? 'Buat Akun Baru' : 'Reset Password'}
          </h1>
          <p className="text-sm text-[#85818A]">
            {mode === 'login'
              ? 'Kelola pesanan, project desain, dan file digital Anda.'
              : mode === 'register'
                ? 'Daftar menggunakan Firebase Authentication.'
                : 'Masukkan email akun Anda untuk menerima tautan pemulihan.'}
          </p>
        </div>

        {mode !== 'reset' && (
          <>
            <Button variant="outline" size="lg" className="w-full" onClick={handleGoogle} disabled={busy}>
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>Lanjutkan dengan Google</span>
            </Button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t-2 border-[#121212]" />
              <span className="shrink mx-3 text-xs font-bold text-[#121212]">atau email</span>
              <div className="flex-grow border-t-2 border-[#121212]" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <InputField label="Nama Lengkap" value={name} onChange={(e) => setName(e.target.value)} required />
              <InputField label="WhatsApp (opsional)" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="0812xxxxxxxx" />
            </>
          )}
          <InputField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {mode !== 'reset' && (
            <InputField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              required
            />
          )}
          {mode === 'login' && (
            <div className="text-right">
              <Link to="/reset-password" className="text-xs font-medium text-[#806A99] hover:underline">
                Lupa password?
              </Link>
            </div>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy
              ? 'Memproses...'
              : mode === 'login'
                ? 'Masuk'
                : mode === 'register'
                  ? 'Daftar Sekarang'
                  : 'Kirim Tautan Reset'}
          </Button>
        </form>

        <p className="text-center text-xs text-[#85818A]">
          {mode === 'login' ? (
            <>
              Belum punya akun?{' '}
              <Link to="/register" className="font-semibold text-[#806A99] hover:underline">
                Daftar di sini
              </Link>
            </>
          ) : (
            <>
              Sudah punya akun?{' '}
              <Link to="/login" className="font-semibold text-[#806A99] hover:underline">
                Masuk
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
