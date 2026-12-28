import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { AUTH_REDIRECT_STORAGE_KEY, useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/ui/Primitives';

export function AuthPage({ mode: _mode }: { mode?: 'login' | 'register' | 'reset' }) {
  const { user, authReady, loginWithGoogle } = useAuth();
  const { showToast } = useToast();
  const { navigate, query } = useRouter();

  const redirectTo = query.get('redirect') || '/dashboard';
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
          'Popup login diblokir oleh browser. Izinkan popup untuk situs ini lalu coba masuk dengan Google kembali.',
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

  return (
    <div className="bg-[#F5F7F6] dark:bg-[#111614] py-14 sm:py-20 px-4 transition-colors">
      <div className="max-w-md mx-auto">
        <div className="sunny-hero-gradient rounded-[28px] p-3 shadow-[0_20px_44px_-22px_rgba(30,45,38,0.16)]">
          <div className="bg-white dark:bg-[#171E1B] rounded-[22px] p-7 sm:p-9 space-y-6 text-center border border-[#E5ECE9] dark:border-[#26322D]">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold tracking-wide text-[#4F6B60] dark:text-[#9FD3C3]">
                Selamat datang kembali
              </p>
              <h1 className="font-display-playful text-2xl sm:text-3xl text-[#2B302C] dark:text-[#F2F6F4]">
                Masuk ke Sapalewa
              </h1>
              <p className="text-sm text-[#5F6963] dark:text-[#B4C0B9] leading-relaxed pt-1">
                Masuk atau daftar dengan cepat menggunakan akun Google Anda untuk mengelola pesanan, project desain, dan file digital.
              </p>
            </div>

            <Button size="lg" className="w-full" onClick={handleGoogle} disabled={busy}>
              <svg className="w-4 h-4 bg-white rounded-full p-0.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>{busy ? 'Menghubungkan ke Google...' : 'Lanjutkan dengan Google'}</span>
            </Button>

            <div className="pt-2 flex items-center justify-center gap-2 text-xs font-medium text-[#5F6963] dark:text-[#B4C0B9]">
              <ShieldCheck className="w-4 h-4 text-[#2F6A53] dark:text-[#86EFAC] shrink-0" />
              <span>Akses aman hanya menggunakan akun Google</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
