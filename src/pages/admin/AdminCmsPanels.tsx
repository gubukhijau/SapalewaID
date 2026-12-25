import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { calculateReadingTime, formatDateID, makeId, slugify } from '../../lib/utils';
import { STUDIO_IMAGES } from '../../data/starterData';
import { Button, InputField, Modal, TextareaField } from '../../components/ui/Primitives';
import type { BlogPost, Category, Inquiry, PaymentSetting, PortfolioItem, SiteSetting } from '../../types';

const ALLOWED_SITE_SETTING_KEYS: (keyof SiteSetting)[] = [
  'brandName', 'tagline', 'logoUrl', 'faviconUrl',
  'heroEyebrow', 'heroHeadline', 'heroAccentLine', 'heroSubheadline',
  'heroImage', 'heroSecondaryImage', 'heroBadge', 'heroCardTitle', 'heroCardSubtitle',
  'heroPrimaryCtaLabel', 'heroPrimaryCtaLink', 'heroSecondaryCtaLabel', 'heroSecondaryCtaLink',
  'featureEyebrow', 'featureHeadline', 'featureBody', 'featureImage',
  'featureCtaLabel', 'featureCtaLink',
  'aboutHeadline', 'aboutBody', 'ctaHeadline', 'ctaSubheadline',
  'email', 'whatsapp', 'address', 'instagramUrl', 'behanceUrl', 'linkedinUrl',
  'seoTitle', 'seoDescription', 'gaMeasurementId', 'gscVerification', 'maintenanceMode',
  'primaryColor', 'accentColor',
];

const SITE_URL_LIMITS: Partial<Record<keyof SiteSetting, { label: string; max: number }>> = {
  logoUrl: { label: 'Logo URL', max: 500 },
  faviconUrl: { label: 'Favicon URL', max: 500 },
  heroImage: { label: 'URL Gambar Banner Utama', max: 500 },
  heroSecondaryImage: { label: 'URL Gambar Kartu Kecil Belakang', max: 500 },
  featureImage: { label: 'URL Gambar Banner Fitur', max: 500 },
  instagramUrl: { label: 'Instagram URL', max: 300 },
  behanceUrl: { label: 'Behance URL', max: 300 },
  linkedinUrl: { label: 'LinkedIn URL', max: 300 },
};

const SITE_STR_LIMITS: Partial<Record<keyof SiteSetting, { label: string; max: number }>> = {
  brandName: { label: 'Nama Brand', max: 80 },
  tagline: { label: 'Tagline', max: 200 },
  heroEyebrow: { label: 'Teks Kecil Atas (Eyebrow)', max: 120 },
  heroHeadline: { label: 'Headline Utama', max: 160 },
  heroAccentLine: { label: 'Baris Aksen Script', max: 160 },
  heroSubheadline: { label: 'Deskripsi Hero Banner', max: 400 },
  heroBadge: { label: 'Badge Kartu', max: 60 },
  heroCardTitle: { label: 'Judul Kartu Hero', max: 120 },
  heroCardSubtitle: { label: 'Subjudul Kartu Hero', max: 160 },
  heroPrimaryCtaLabel: { label: 'Teks Tombol Utama', max: 60 },
  heroPrimaryCtaLink: { label: 'Link Tombol Utama', max: 300 },
  heroSecondaryCtaLabel: { label: 'Teks Tombol Kedua', max: 60 },
  heroSecondaryCtaLink: { label: 'Link Tombol Kedua', max: 300 },
  featureEyebrow: { label: 'Label Atas Banner Fitur', max: 120 },
  featureHeadline: { label: 'Headline Banner Fitur', max: 160 },
  featureBody: { label: 'Deskripsi Banner Fitur', max: 600 },
  featureCtaLabel: { label: 'Teks Tombol Banner Fitur', max: 60 },
  featureCtaLink: { label: 'Link Tombol Banner Fitur', max: 300 },
  aboutHeadline: { label: 'About Headline', max: 160 },
  aboutBody: { label: 'Profil Singkat Studio', max: 2000 },
  ctaHeadline: { label: 'CTA Headline Bawah', max: 160 },
  ctaSubheadline: { label: 'CTA Subheadline Bawah', max: 300 },
  email: { label: 'Email Resmi', max: 160 },
  whatsapp: { label: 'WhatsApp', max: 40 },
  address: { label: 'Alamat Studio', max: 300 },
  seoTitle: { label: 'SEO Title Global', max: 160 },
  seoDescription: { label: 'Meta Description Global', max: 320 },
  gaMeasurementId: { label: 'Google Analytics ID', max: 60 },
  gscVerification: { label: 'Search Console Verification', max: 120 },
  primaryColor: { label: 'Warna Utama', max: 20 },
  accentColor: { label: 'Warna Aksen', max: 20 },
};

function isAllowedSiteImageOrLinkUrl(val: string): boolean {
  return (
    val === '' ||
    val.startsWith('https://') ||
    val.startsWith('http://') ||
    val.startsWith('/src/assets/images/') ||
    val.startsWith('/assets/')
  );
}

export function WebsiteSettingsPanel({ mode }: { mode: 'website' | 'general' }) {
  const { siteSettings, refreshPublicData } = useData();
  const { showToast } = useToast();
  const [form, setForm] = useState<SiteSetting>(siteSettings);
  const [saving, setSaving] = useState(false);

  useEffect(() => setForm(siteSettings), [siteSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        showToast('Sesi login tidak ditemukan. Silakan masuk dengan Google terlebih dahulu.', 'error');
        return;
      }

      // Whitelist allowed SiteSetting keys and trim strings
      const payload: Record<string, unknown> = {};
      for (const key of ALLOWED_SITE_SETTING_KEYS) {
        if (key === 'updatedAt') continue;
        const val = form[key];
        if (val === undefined || val === null) continue;
        if (key === 'maintenanceMode') {
          payload[key] = Boolean(val);
        } else if (typeof val === 'string') {
          const trimmed = val.trim();
          const urlRule = SITE_URL_LIMITS[key];
          if (urlRule) {
            if (trimmed.length > urlRule.max) {
              showToast(`${urlRule.label} terlalu panjang (maks ${urlRule.max} karakter).`, 'error');
              return;
            }
            if (!isAllowedSiteImageOrLinkUrl(trimmed)) {
              showToast(
                `${urlRule.label} harus kosong atau diawali https://, http://, /src/assets/images/, atau /assets/.`,
                'error',
              );
              return;
            }
          }
          const strRule = SITE_STR_LIMITS[key];
          if (strRule && trimmed.length > strRule.max) {
            showToast(`${strRule.label} terlalu panjang (maks ${strRule.max} karakter).`, 'error');
            return;
          }
          payload[key] = trimmed;
        }
      }

      // Force-refresh ID token so latest email_verified & email claims are sent to Firestore
      await currentUser.getIdToken(true);

      await setDoc(doc(db, 'siteSettings', 'general'), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      showToast('Pengaturan website berhasil disimpan ke Firestore.', 'success');
    } catch (err) {
      const fbErr = err as { code?: string; message?: string };
      const code = fbErr?.code || 'unknown';
      const email = auth.currentUser?.email || 'tidak ada';
      const verified = auth.currentUser?.emailVerified ? 'terverifikasi' : 'belum terverifikasi';
      console.error('siteSettings save error:', {
        code,
        message: fbErr?.message || String(err),
        email,
        emailVerified: auth.currentUser?.emailVerified,
      });
      if (code === 'permission-denied' || (fbErr?.message || '').toLowerCase().includes('permission')) {
        showToast(
          `Akses ditolak Firestore (${code}) untuk akun ${email} (${verified}). Pastikan semua URL & teks valid.`,
          'error',
        );
      } else {
        showToast(`Gagal menyimpan pengaturan (${code}). Periksa kembali isi form dan coba lagi.`, 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="soft-card p-6 sm:p-8 space-y-5 max-w-3xl">
      <h2 className="text-xl font-bold text-[#303034]">
        {mode === 'website' ? 'Website & Landing Page CMS' : 'Pengaturan Umum & SEO'}
      </h2>

      {mode === 'website' ? (
        <div className="space-y-6">
          {/* Live Hero Banner Preview */}
          <div className="sunny-hero-gradient rounded-[22px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#E9D78F] dark:border-[#523F1F]">
            <div className="space-y-1 min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/80 dark:text-[#FFD84D]">
                {form.heroEyebrow || 'Kreativitas Asli. Solusi Digital.'}
              </p>
              <p className="font-display-playful text-xl sm:text-2xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-tight truncate">
                {form.heroHeadline || 'Desain Cerdas'}
              </p>
              <p className="font-script-accent text-lg font-bold text-[#351F1A] dark:text-[#FFD84D] leading-none">
                {form.heroAccentLine || 'Karya Lebih Cerah'}
              </p>
            </div>
            <div className="w-28 aspect-[4/3] rounded-[14px] bg-white p-1 shadow-md shrink-0">
              <img
                src={form.heroImage || STUDIO_IMAGES.brandKit}
                alt="Pratinjau hero banner"
                className="w-full h-full object-cover rounded-[10px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Nama Brand" value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} />
            <InputField label="Tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          </div>

          {/* Hero Banner Section */}
          <div className="p-5 rounded-[20px] bg-[#FAF4E6] dark:bg-[#241A17] border border-[#EFE6D5] dark:border-[#3D2C26] space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#351F1A] dark:text-[#FFD84D]">
              Pengaturan Hero Banner Utama
            </h3>
            <InputField
              label="Teks Kecil Atas (Eyebrow)"
              value={form.heroEyebrow || ''}
              onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
              placeholder="Kreativitas Asli. Solusi Digital."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Headline Utama (Tegas)"
                value={form.heroHeadline}
                onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                placeholder="Desain Cerdas"
              />
              <InputField
                label="Baris Aksen Script"
                value={form.heroAccentLine || ''}
                onChange={(e) => setForm({ ...form, heroAccentLine: e.target.value })}
                placeholder="Karya Lebih Cerah"
              />
            </div>
            <TextareaField
              label="Deskripsi Hero Banner"
              rows={2}
              value={form.heroSubheadline}
              onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="URL Gambar Banner Utama"
                value={form.heroImage}
                onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
              />
              <InputField
                label="URL Gambar Kartu Kecil Belakang"
                value={form.heroSecondaryImage || ''}
                onChange={(e) => setForm({ ...form, heroSecondaryImage: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InputField
                label="Badge Kartu"
                value={form.heroBadge || ''}
                onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
                placeholder="Best Seller"
              />
              <InputField
                label="Judul Kartu Hero"
                value={form.heroCardTitle || ''}
                onChange={(e) => setForm({ ...form, heroCardTitle: e.target.value })}
                placeholder="SAPALEWA Creative Pack"
              />
              <InputField
                label="Subjudul Kartu Hero"
                value={form.heroCardSubtitle || ''}
                onChange={(e) => setForm({ ...form, heroCardSubtitle: e.target.value })}
                placeholder="Kualitas agency, siap edit"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Teks Tombol Utama"
                value={form.heroPrimaryCtaLabel || ''}
                onChange={(e) => setForm({ ...form, heroPrimaryCtaLabel: e.target.value })}
                placeholder="Jelajahi Produk"
              />
              <InputField
                label="Link Tombol Utama"
                value={form.heroPrimaryCtaLink || ''}
                onChange={(e) => setForm({ ...form, heroPrimaryCtaLink: e.target.value })}
                placeholder="/produk"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Teks Tombol Kedua"
                value={form.heroSecondaryCtaLabel || ''}
                onChange={(e) => setForm({ ...form, heroSecondaryCtaLabel: e.target.value })}
                placeholder="Konsultasi Desain"
              />
              <InputField
                label="Link Tombol Kedua"
                value={form.heroSecondaryCtaLink || ''}
                onChange={(e) => setForm({ ...form, heroSecondaryCtaLink: e.target.value })}
                placeholder="/layanan"
              />
            </div>
          </div>

          {/* Mint Feature Banner Section */}
          <div className="p-5 rounded-[20px] bg-[#E4F2EA] dark:bg-[#1E3128] border border-[#CBE5D6] dark:border-[#2C4739] space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#285E45] dark:text-[#86EFAC]">
              Pengaturan Banner Fitur (Hijau Mint)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Label Atas Banner Fitur"
                value={form.featureEyebrow || ''}
                onChange={(e) => setForm({ ...form, featureEyebrow: e.target.value })}
                placeholder="Layanan Custom Studio"
              />
              <InputField
                label="URL Gambar Banner Fitur"
                value={form.featureImage || ''}
                onChange={(e) => setForm({ ...form, featureImage: e.target.value })}
              />
            </div>
            <TextareaField
              label="Headline Banner Fitur"
              rows={2}
              value={form.featureHeadline || ''}
              onChange={(e) => setForm({ ...form, featureHeadline: e.target.value })}
              placeholder="Segar, Berani, Tak Terlupakan"
            />
            <TextareaField
              label="Deskripsi Banner Fitur"
              rows={2}
              value={form.featureBody || ''}
              onChange={(e) => setForm({ ...form, featureBody: e.target.value })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Teks Tombol Banner Fitur"
                value={form.featureCtaLabel || ''}
                onChange={(e) => setForm({ ...form, featureCtaLabel: e.target.value })}
                placeholder="Pesan Sekarang"
              />
              <InputField
                label="Link Tombol Banner Fitur"
                value={form.featureCtaLink || ''}
                onChange={(e) => setForm({ ...form, featureCtaLink: e.target.value })}
                placeholder="/layanan"
              />
            </div>
          </div>

          <InputField label="About Headline" value={form.aboutHeadline} onChange={(e) => setForm({ ...form, aboutHeadline: e.target.value })} />
          <TextareaField label="Profil Singkat Studio" rows={4} value={form.aboutBody} onChange={(e) => setForm({ ...form, aboutBody: e.target.value })} />
          <InputField label="CTA Headline Bawah" value={form.ctaHeadline} onChange={(e) => setForm({ ...form, ctaHeadline: e.target.value })} />
          <TextareaField label="CTA Subheadline Bawah" rows={2} value={form.ctaSubheadline} onChange={(e) => setForm({ ...form, ctaSubheadline: e.target.value })} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Email Resmi" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <InputField label="WhatsApp (format 628xxx)" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
          </div>
          <InputField label="Alamat Studio" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InputField label="Instagram URL" value={form.instagramUrl || ''} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} />
            <InputField label="Behance URL" value={form.behanceUrl || ''} onChange={(e) => setForm({ ...form, behanceUrl: e.target.value })} />
            <InputField label="LinkedIn URL" value={form.linkedinUrl || ''} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
          </div>
          <InputField label="SEO Title Global" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
          <TextareaField label="Meta Description Global" rows={2} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Google Analytics ID" value={form.gaMeasurementId || ''} onChange={(e) => setForm({ ...form, gaMeasurementId: e.target.value })} placeholder="G-XXXXXXXXXX" />
            <InputField label="Search Console Verification" value={form.gscVerification || ''} onChange={(e) => setForm({ ...form, gscVerification: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Warna Utama" value={form.primaryColor || '#351F1A'} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
            <InputField label="Warna Aksen" value={form.accentColor || '#FFD84D'} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#303034]">
            <input
              type="checkbox"
              checked={Boolean(form.maintenanceMode)}
              onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
            />
            <span>Aktifkan Mode Pemeliharaan (tampilkan pemberitahuan di halaman publik)</span>
          </label>
        </>
      )}

      <Button type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</Button>
    </form>
  );
}

export function PaymentSettingsPanel() {
  const { paymentSettings, refreshPublicData } = useData();
  const { getIdToken } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState<PaymentSetting>(paymentSettings);
  const [channelsText, setChannelsText] = useState(paymentSettings.enabledChannels.join(', '));
  const [saving, setSaving] = useState(false);

  // Admin Tripay server credentials state (keys never persisted in browser or Firestore)
  const [apiKey, setApiKey] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [merchantCode, setMerchantCode] = useState('');
  const [tripayMode, setTripayMode] = useState<'sandbox' | 'production'>('sandbox');
  const [showApiKey, setShowApiKey] = useState(false);
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [savingCreds, setSavingCreds] = useState(false);
  const [testingConn, setTestingConn] = useState(false);
  const [clearingCreds, setClearingCreds] = useState(false);
  const [credStatus, setCredStatus] = useState<{
    configured: boolean;
    source: 'env' | 'cms' | 'none';
    mode: 'sandbox' | 'production';
    merchantCode: string;
    hasApiKey: boolean;
    hasPrivateKey: boolean;
    envLocked: boolean;
  } | null>(null);

  useEffect(() => {
    setForm(paymentSettings);
    setChannelsText(paymentSettings.enabledChannels.join(', '));
  }, [paymentSettings]);

  const loadCredStatus = React.useCallback(async () => {
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/admin/tripay-config', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as NonNullable<typeof credStatus>;
      setCredStatus(data);
      if (data.merchantCode) setMerchantCode(data.merchantCode);
      setTripayMode(data.mode);
    } catch {
      setCredStatus(null);
    }
  }, [getIdToken]);

  useEffect(() => {
    loadCredStatus().catch(() => {});
  }, [loadCredStatus]);

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantCode.trim()) {
      showToast('Isi TRIPAY_MERCHANT_CODE terlebih dahulu.', 'error');
      return;
    }
    if (!credStatus?.hasApiKey && !apiKey.trim()) {
      showToast('Isi TRIPAY_API_KEY terlebih dahulu.', 'error');
      return;
    }
    if (!credStatus?.hasPrivateKey && !privateKey.trim()) {
      showToast('Isi TRIPAY_PRIVATE_KEY terlebih dahulu.', 'error');
      return;
    }
    setSavingCreds(true);
    try {
      const token = await getIdToken();
      if (!token) {
        showToast('Sesi Admin tidak valid. Silakan login ulang.', 'error');
        return;
      }
      const res = await fetch('/api/admin/tripay-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          privateKey: privateKey.trim(),
          merchantCode: merchantCode.trim(),
          mode: tripayMode,
        }),
      });
      const data = (await res.json()) as {
        message?: string;
        configured?: boolean;
        source?: 'env' | 'cms' | 'none';
        mode?: 'sandbox' | 'production';
        merchantCode?: string;
        hasApiKey?: boolean;
        hasPrivateKey?: boolean;
        envLocked?: boolean;
      };
      if (!res.ok) {
        showToast(data.message || 'Gagal menyimpan kredensial Tripay.', 'error');
        return;
      }
      setApiKey('');
      setPrivateKey('');
      setCredStatus({
        configured: Boolean(data.configured),
        source: data.source || 'cms',
        mode: data.mode || tripayMode,
        merchantCode: data.merchantCode || merchantCode.trim(),
        hasApiKey: Boolean(data.hasApiKey),
        hasPrivateKey: Boolean(data.hasPrivateKey),
        envLocked: Boolean(data.envLocked),
      });
      showToast(data.message || 'Kredensial Tripay disimpan di memori server.', 'success');
    } catch {
      showToast('Gagal menghubungi server untuk menyimpan kredensial.', 'error');
    } finally {
      setSavingCreds(false);
    }
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/admin/tripay-test', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; channelCount?: number };
      if (res.ok && data.ok) {
        showToast(data.message || `Terhubung ke Tripay (${data.channelCount ?? 0} kanal aktif).`, 'success');
      } else {
        showToast(data.message || 'Tes koneksi Tripay gagal.', 'error');
      }
    } catch {
      showToast('Tidak dapat menghubungi server untuk tes koneksi.', 'error');
    } finally {
      setTestingConn(false);
    }
  };

  const handleClearCredentials = async () => {
    setClearingCreds(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/admin/tripay-config', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as { message?: string };
      if (res.ok) {
        setApiKey('');
        setPrivateKey('');
        setMerchantCode('');
        await loadCredStatus();
        showToast(data.message || 'Kredensial sesi server dihapus.', 'info');
      } else {
        showToast(data.message || 'Gagal menghapus kredensial.', 'error');
      }
    } catch {
      showToast('Gagal menghubungi server.', 'error');
    } finally {
      setClearingCreds(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const enabledChannels = channelsText
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 30);
      await setDoc(doc(db, 'paymentSettings', 'tripay'), {
        tripayEnabled: form.tripayEnabled,
        mode: form.mode,
        enabledChannels,
        instructions: (form.instructions || '').slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      showToast('Preferensi tampilan kanal Tripay diperbarui.', 'success');
    } catch {
      showToast('Gagal menyimpan pengaturan pembayaran.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Kredensial Tripay Server-Side via Admin CMS */}
      <form onSubmit={handleSaveCredentials} className="soft-card p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#303034]">Kredensial Tripay API</h2>
          <p className="text-xs text-[#85818A] leading-relaxed">
            Input disimpan langsung di <strong>memori server</strong> (tidak pernah disimpan di browser atau Firestore). Untuk deployment permanen di Vercel, pasang juga nilai yang sama di Vercel Environment Variables.
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl text-xs font-medium border ${
            credStatus?.configured
              ? 'bg-[#ECFDF5] dark:bg-[#143326] border-[#BBF7D0] dark:border-[#1E4A37] text-[#047857] dark:text-[#6EE7B7]'
              : 'bg-[#FEF9C3] dark:bg-[#332E14] border-[#FDE68A] dark:border-[#4A421C] text-[#78350F] dark:text-[#FDE68A]'
          }`}
        >
          {credStatus?.source === 'env'
            ? `Aktif via Environment Variables server (Mode: ${credStatus.mode}). Nilai env memprioritaskan form ini.`
            : credStatus?.source === 'cms'
              ? `Aktif via Admin CMS untuk sesi server saat ini (Mode: ${credStatus.mode} · Merchant: ${credStatus.merchantCode}).`
              : 'Kredensial Tripay belum aktif. Isi keempat field di bawah lalu simpan.'}
        </div>

        <div className="grid grid-cols-1 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#303034] font-mono">TRIPAY_API_KEY</span>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                disabled={Boolean(credStatus?.envLocked)}
                autoComplete="off"
                placeholder={credStatus?.hasApiKey ? 'Tersimpan di server — kosongkan jika tidak diubah' : 'Masukkan API Key Tripay'}
                className="w-full px-3.5 py-2.5 pr-16 text-sm border border-[#EAE7ED] rounded-xl bg-white text-[#303034] focus:outline-none focus:border-[#806A99] disabled:bg-[#FAF8FC] disabled:text-[#85818A]"
              />
              <button
                type="button"
                onClick={() => setShowApiKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#806A99] hover:text-[#685380]"
              >
                {showApiKey ? 'Tutup' : 'Lihat'}
              </button>
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#303034] font-mono">TRIPAY_PRIVATE_KEY</span>
            <div className="relative">
              <input
                type={showPrivateKey ? 'text' : 'password'}
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                disabled={Boolean(credStatus?.envLocked)}
                autoComplete="off"
                placeholder={credStatus?.hasPrivateKey ? 'Tersimpan di server — kosongkan jika tidak diubah' : 'Masukkan Private Key Tripay'}
                className="w-full px-3.5 py-2.5 pr-16 text-sm border border-[#EAE7ED] rounded-xl bg-white text-[#303034] focus:outline-none focus:border-[#806A99] disabled:bg-[#FAF8FC] disabled:text-[#85818A]"
              />
              <button
                type="button"
                onClick={() => setShowPrivateKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#806A99] hover:text-[#685380]"
              >
                {showPrivateKey ? 'Tutup' : 'Lihat'}
              </button>
            </div>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#303034] font-mono">TRIPAY_MERCHANT_CODE</span>
              <input
                type="text"
                value={merchantCode}
                onChange={(e) => setMerchantCode(e.target.value)}
                disabled={Boolean(credStatus?.envLocked)}
                placeholder="Contoh: T12345"
                className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7ED] rounded-xl bg-white text-[#303034] focus:outline-none focus:border-[#806A99] disabled:bg-[#FAF8FC] disabled:text-[#85818A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#303034] font-mono">TRIPAY_MODE</span>
              <select
                value={tripayMode}
                onChange={(e) => setTripayMode(e.target.value as 'sandbox' | 'production')}
                disabled={Boolean(credStatus?.envLocked)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7ED] rounded-xl bg-white text-[#303034] focus:outline-none focus:border-[#806A99] disabled:bg-[#FAF8FC] disabled:text-[#85818A]"
              >
                <option value="sandbox">sandbox (Pengujian)</option>
                <option value="production">production (Live)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {!credStatus?.envLocked && (
            <Button type="submit" disabled={savingCreds}>
              {savingCreds ? 'Menyimpan...' : 'Simpan Kredensial Tripay'}
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={!credStatus?.configured || testingConn}
            onClick={handleTestConnection}
          >
            {testingConn ? 'Menguji...' : 'Tes Koneksi Tripay'}
          </Button>
          {credStatus?.source === 'cms' && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={clearingCreds}
              onClick={handleClearCredentials}
            >
              {clearingCreds ? 'Menghapus...' : 'Hapus dari Sesi'}
            </Button>
          )}
        </div>
      </form>

      {/* Preferensi Tampilan Kanal Checkout */}
      <form onSubmit={handleSave} className="soft-card p-6 space-y-5">
        <h3 className="text-base font-semibold text-[#303034]">Tampilan Kanal Pembayaran</h3>
        <label className="flex items-center gap-2 text-sm text-[#303034]">
          <input
            type="checkbox"
            checked={form.tripayEnabled}
            onChange={(e) => setForm({ ...form, tripayEnabled: e.target.checked })}
          />
          <span>Aktifkan metode pembayaran Tripay di checkout</span>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[#303034]">Label Mode Operasional</span>
          <select
            value={form.mode}
            onChange={(e) => setForm({ ...form, mode: e.target.value as 'sandbox' | 'production' })}
            className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7ED] rounded-xl bg-white"
          >
            <option value="sandbox">Sandbox (Pengujian)</option>
            <option value="production">Production (Live)</option>
          </select>
        </label>
        <InputField
          label="Kode Kanal Aktif (pisahkan dengan koma)"
          value={channelsText}
          onChange={(e) => setChannelsText(e.target.value)}
          placeholder="QRIS, BRIVA, BCAVA, MANDIRIVA"
        />
        <TextareaField
          label="Instruksi Pembayaran"
          rows={3}
          value={form.instructions || ''}
          onChange={(e) => setForm({ ...form, instructions: e.target.value })}
        />
        <Button type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Pengaturan Kanal'}</Button>
      </form>
    </div>
  );
}

export function BlogCmsPanel({ posts, onRefresh }: { posts: BlogPost[]; onRefresh: () => Promise<void> }) {
  const { blogCategories } = useData();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [open, setOpen] = useState(false);

  const openNew = () => {
    setEditing({
      id: '',
      slug: '',
      title: '',
      excerpt: '',
      content: '',
      thumbnail: STUDIO_IMAGES.brandKit,
      categorySlug: blogCategories[0]?.slug || 'branding',
      categoryName: blogCategories[0]?.name || 'Branding',
      tags: [],
      seoTitle: '',
      metaDescription: '',
      readingTime: 3,
      authorName: 'Tim Sapalewa',
      status: 'draft',
      publishedAt: new Date().toISOString().slice(0, 10),
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const id = editing.id || makeId('post');
    const slug = slugify(editing.slug || editing.title);
    const cat = blogCategories.find((c) => c.slug === editing.categorySlug);
    try {
      await setDoc(doc(db, 'blogPosts', id), {
        id,
        slug,
        title: editing.title.trim().slice(0, 200),
        excerpt: editing.excerpt.trim().slice(0, 400) || editing.content.slice(0, 140),
        content: editing.content.trim().slice(0, 20000),
        thumbnail: (editing.thumbnail || '').trim().slice(0, 500),
        categorySlug: editing.categorySlug,
        categoryName: cat?.name || editing.categoryName,
        tags: editing.tags || [],
        seoTitle: (editing.seoTitle || editing.title).slice(0, 180),
        metaDescription: (editing.metaDescription || editing.excerpt).slice(0, 320),
        readingTime: calculateReadingTime(editing.content),
        authorName: (editing.authorName || 'Tim Sapalewa').slice(0, 120),
        status: editing.status,
        publishedAt: editing.publishedAt || new Date().toISOString().slice(0, 10),
        createdAt: editing.id ? editing.createdAt || serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setOpen(false);
      await onRefresh();
      showToast('Artikel berhasil disimpan.', 'success');
    } catch {
      showToast('Gagal menyimpan artikel.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'blogPosts', id));
      await onRefresh();
      showToast('Artikel dihapus.', 'success');
    } catch {
      showToast('Gagal menghapus artikel.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#303034]">Blog Management CMS</h2>
        <Button size="sm" onClick={openNew}><Plus className="w-4 h-4" /><span>Tulis Artikel</span></Button>
      </div>
      <div className="soft-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#FAF8FC] text-xs text-[#85818A] text-left border-b border-[#EAE7ED]">
            <tr>
              <th className="px-5 py-3 font-medium">Judul</th>
              <th className="px-5 py-3 font-medium">Kategori</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Tanggal</th>
              <th className="px-5 py-3 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7ED]">
            {posts.map((p) => (
              <tr key={p.id}>
                <td className="px-5 py-3 font-medium text-[#303034] max-w-[260px] truncate">{p.title}</td>
                <td className="px-5 py-3 text-xs text-[#85818A]">{p.categoryName}</td>
                <td className="px-5 py-3 text-xs font-semibold text-[#806A99] capitalize">{p.status}</td>
                <td className="px-5 py-3 text-xs text-[#85818A]">{formatDateID(p.publishedAt || p.createdAt)}</td>
                <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                  <button type="button" onClick={() => { setEditing(p); setOpen(true); }} className="text-[#806A99] hover:text-[#685380]" aria-label="Edit artikel"><Edit2 className="w-4 h-4 inline" /></button>
                  <button type="button" onClick={() => handleDelete(p.id)} className="text-[#B91C1C]" aria-label="Hapus artikel"><Trash2 className="w-4 h-4 inline" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing?.id ? 'Edit Artikel' : 'Artikel Baru'} maxWidth="max-w-2xl">
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <InputField label="Judul Artikel *" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Slug URL" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="otomatis-dari-judul" />
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#303034]">Kategori</span>
                <select value={editing.categorySlug} onChange={(e) => setEditing({ ...editing, categorySlug: e.target.value })} className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7ED] rounded-xl bg-white">
                  {blogCategories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#303034]">Status</span>
                <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as BlogPost['status'] })} className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7ED] rounded-xl bg-white">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </label>
              <InputField label="Tanggal Publikasi" type="date" value={editing.publishedAt || ''} onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })} />
              <InputField label="Penulis" value={editing.authorName || ''} onChange={(e) => setEditing({ ...editing, authorName: e.target.value })} />
            </div>
            <InputField label="URL Thumbnail" value={editing.thumbnail || ''} onChange={(e) => setEditing({ ...editing, thumbnail: e.target.value })} />
            <TextareaField label="Ringkasan (Excerpt) *" rows={2} value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} required />
            <TextareaField label="Isi Artikel *" rows={6} value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="SEO Title" value={editing.seoTitle || ''} onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })} />
              <InputField label="Meta Description" value={editing.metaDescription || ''} onChange={(e) => setEditing({ ...editing, metaDescription: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan Artikel</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function PortfolioCmsPanel({ items, onRefresh }: { items: PortfolioItem[]; onRefresh: () => Promise<void> }) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [open, setOpen] = useState(false);

  const openNew = () => {
    setEditing({
      id: '',
      slug: '',
      title: '',
      clientName: '',
      category: 'Branding Identity',
      summary: '',
      impactMetric: '',
      year: String(new Date().getFullYear()),
      image: STUDIO_IMAGES.packaging,
      featured: true,
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    const id = editing.id || makeId('pf');
    try {
      await setDoc(doc(db, 'portfolio', id), {
        id,
        slug: slugify(editing.slug || editing.title),
        title: editing.title.trim().slice(0, 160),
        clientName: (editing.clientName || '').slice(0, 120),
        category: editing.category.slice(0, 80),
        summary: (editing.summary || '').slice(0, 600),
        impactMetric: (editing.impactMetric || '').slice(0, 160),
        year: (editing.year || '2026').slice(0, 10),
        image: editing.image.slice(0, 500),
        featured: Boolean(editing.featured),
        createdAt: editing.id ? editing.createdAt || serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setOpen(false);
      await onRefresh();
      showToast('Portfolio tersimpan.', 'success');
    } catch {
      showToast('Gagal menyimpan portfolio.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'portfolio', id));
      await onRefresh();
      showToast('Portfolio dihapus.', 'success');
    } catch {
      showToast('Gagal menghapus portfolio.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#303034]">Portfolio Showcase</h2>
        <Button size="sm" onClick={openNew}><Plus className="w-4 h-4" /><span>Tambah Karya</span></Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((pf) => (
          <div key={pf.id} className="soft-card p-5 flex justify-between items-start gap-4">
            <div>
              <p className="text-xs text-[#85818A]">{pf.category} · {pf.year}</p>
              <p className="text-sm font-semibold text-[#303034] mt-0.5">{pf.title}</p>
              <p className="text-xs text-[#806A99] mt-1">{pf.impactMetric}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button type="button" onClick={() => { setEditing(pf); setOpen(true); }} className="text-[#806A99]" aria-label="Edit"><Edit2 className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleDelete(pf.id)} className="text-[#B91C1C]" aria-label="Hapus"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing?.id ? 'Edit Karya Portfolio' : 'Tambah Karya Portfolio'}>
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <InputField label="Judul Karya *" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} required />
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Kategori *" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} required />
              <InputField label="Tahun" value={editing.year || ''} onChange={(e) => setEditing({ ...editing, year: e.target.value })} />
            </div>
            <InputField label="Nama Klien" value={editing.clientName || ''} onChange={(e) => setEditing({ ...editing, clientName: e.target.value })} />
            <InputField label="URL Gambar *" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} required />
            <InputField label="Hasil / Dampak Terukur" value={editing.impactMetric || ''} onChange={(e) => setEditing({ ...editing, impactMetric: e.target.value })} />
            <TextareaField label="Ringkasan Proyek" rows={3} value={editing.summary || ''} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export function CategoriesPanel({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const { productCategories, serviceCategories, blogCategories } = useData();
  const { showToast } = useToast();
  const [target, setTarget] = useState<'productCategories' | 'serviceCategories' | 'blogCategories'>('productCategories');
  const [name, setName] = useState('');

  const list: Category[] =
    target === 'productCategories'
      ? productCategories
      : target === 'serviceCategories'
        ? serviceCategories
        : blogCategories;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const id = makeId('cat');
    try {
      await setDoc(doc(db, target, id), {
        id,
        name: name.trim().slice(0, 80),
        slug: slugify(name),
        order: list.length + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setName('');
      await onRefresh();
      showToast('Kategori ditambahkan.', 'success');
    } catch {
      showToast('Gagal menambah kategori.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, target, id));
      await onRefresh();
      showToast('Kategori dihapus.', 'success');
    } catch {
      showToast('Gagal menghapus kategori.', 'error');
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <h2 className="text-xl font-bold text-[#303034]">Manajemen Kategori</h2>
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'productCategories', label: 'Produk' },
          { key: 'serviceCategories', label: 'Layanan' },
          { key: 'blogCategories', label: 'Blog' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTarget(t.key as typeof target)}
            className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors ${
              target === t.key
                ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A]'
                : 'bg-[#FAF4E6] dark:bg-[#241A17] text-[#6D554B] dark:text-[#D2C0B4]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <form onSubmit={handleAdd} className="flex flex-wrap sm:flex-nowrap gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nama kategori baru..."
          className="flex-1 min-w-0 px-4 py-2.5 text-sm border border-[#EFE6D5] dark:border-[#3D2C26] bg-[#FAF4E6] dark:bg-[#241A17] text-[#351F1A] dark:text-[#FFF8EC] rounded-full focus:outline-none focus:border-[#351F1A] dark:focus:border-[#FFD84D]"
        />
        <Button type="submit" size="sm">Tambah</Button>
      </form>
      <div className="soft-card divide-y divide-[#EAE7ED]">
        {list.map((cat) => (
          <div key={cat.id} className="px-5 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#303034]">{cat.name}</p>
              <p className="text-xs font-mono text-[#85818A]">/{cat.slug}</p>
            </div>
            <button type="button" onClick={() => handleDelete(cat.id)} className="text-[#B91C1C]" aria-label="Hapus kategori">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InquiriesPanel({ inquiries, onRefresh }: { inquiries: Inquiry[]; onRefresh: () => Promise<void> }) {
  const { showToast } = useToast();
  const markStatus = async (inq: Inquiry, status: Inquiry['status']) => {
    try {
      await updateDoc(doc(db, 'inquiries', inq.id), { status });
      await onRefresh();
      showToast('Status pesan diperbarui.', 'success');
    } catch {
      showToast('Gagal memperbarui status.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-[#303034]">Pesan Konsultasi Masuk</h2>
      {inquiries.length === 0 ? (
        <div className="soft-card p-8 text-sm text-[#85818A]">Belum ada pesan konsultasi baru.</div>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div key={inq.id} className="soft-card p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#303034]">{inq.name} · {inq.email}</p>
                  <p className="text-xs text-[#85818A]">{inq.subject || 'Konsultasi'} · {formatDateID(inq.createdAt)}</p>
                </div>
                <select
                  value={inq.status}
                  onChange={(e) => markStatus(inq, e.target.value as Inquiry['status'])}
                  className="text-xs px-2.5 py-1.5 rounded-lg border border-[#EAE7ED] bg-white"
                >
                  <option value="new">Baru</option>
                  <option value="contacted">Sudah Dihubungi</option>
                  <option value="closed">Selesai</option>
                </select>
              </div>
              <p className="text-sm text-[#303034] leading-relaxed">{inq.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
