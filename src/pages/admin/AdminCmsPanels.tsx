import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Upload, X, GripVertical, ArrowUp, ArrowDown, Copy, Check, Download, ExternalLink, Leaf } from 'lucide-react';
import { collection, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, deleteDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { BRAND_IMAGE_MAX_LEN, calculateReadingTime, formatDateID, makeId, safeBrandImageSrc, slugify } from '../../lib/utils';
import { STUDIO_IMAGES } from '../../data/starterData';
import { Button, InputField, Modal, TextareaField } from '../../components/ui/Primitives';
import { ADSENSE_PUB_ID_REGEX, ADSENSE_SLOT_ID_REGEX, AdSlot } from '../../components/ads/AdSlot';
import type { BlogPost, Category, Inquiry, PaymentSetting, PortfolioItem, SiteSetting } from '../../types';

const ALLOWED_SITE_SETTING_KEYS: (keyof SiteSetting)[] = [
  'brandName', 'tagline', 'logoUrl', 'faviconUrl',
  'heroEyebrow', 'heroHeadline', 'heroAccentLine', 'heroSubheadline',
  'heroImage', 'heroSecondaryImage', 'heroBadge', 'heroCardTitle', 'heroCardSubtitle',
  'heroPrimaryCtaLabel', 'heroPrimaryCtaLink', 'heroSecondaryCtaLabel', 'heroSecondaryCtaLink',
  'featureEyebrow', 'featureHeadline', 'featureBody', 'featureImage',
  'featureCtaLabel', 'featureCtaLink',
  'aboutHeadline', 'aboutBody', 'ctaHeadline', 'ctaSubheadline',
  'email', 'whatsapp', 'address', 'instagramUrl', 'facebookUrl', 'tiktokUrl', 'youtubeUrl', 'twitterUrl', 'behanceUrl', 'linkedinUrl',
  'seoTitle', 'seoDescription', 'gaMeasurementId', 'gscVerification', 'maintenanceMode',
  'homeCategoriesTitle', 'homeCategoriesLimit', 'homeCategoriesShowProducts',
  'homeCategoriesShowServices', 'homeCategoriesShowBlog', 'homeCategoriesShowToolbox',
  'homeCategoriesHidden',
  'primaryColor', 'accentColor',
];

const SITE_URL_LIMITS: Partial<Record<keyof SiteSetting, { label: string; max: number }>> = {
  logoUrl: { label: 'Logo', max: BRAND_IMAGE_MAX_LEN },
  faviconUrl: { label: 'Favicon', max: BRAND_IMAGE_MAX_LEN },
  heroImage: { label: 'URL Gambar Banner Utama', max: 500 },
  heroSecondaryImage: { label: 'URL Gambar Kartu Kecil Belakang', max: 500 },
  featureImage: { label: 'URL Gambar Banner Fitur', max: 500 },
  instagramUrl: { label: 'Instagram URL', max: 300 },
  facebookUrl: { label: 'Facebook URL', max: 300 },
  tiktokUrl: { label: 'TikTok URL', max: 300 },
  youtubeUrl: { label: 'YouTube URL', max: 300 },
  twitterUrl: { label: 'X / Twitter URL', max: 300 },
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
  homeCategoriesTitle: { label: 'Judul Kategori Pilihan', max: 80 },
  homeCategoriesHidden: { label: 'Daftar Kategori Tersembunyi', max: 2000 },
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

const ALLOWED_BRAND_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('File gambar tidak valid atau rusak.'));
    img.src = src;
  });
}

async function processBrandImageFile(
  file: File,
  kind: 'logo' | 'favicon',
): Promise<string> {
  const mime = (file.type || '').toLowerCase();
  const isIcoName = file.name.toLowerCase().endsWith('.ico');
  if (mime === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
    throw new Error('Format SVG tidak didukung untuk upload langsung. Gunakan PNG, JPG, WEBP, atau ICO (atau tempel URL https://).');
  }
  if (!ALLOWED_BRAND_MIME.has(mime) && !isIcoName) {
    throw new Error('Gunakan file PNG, JPG, WEBP, atau ICO.');
  }
  if (file.size > 3 * 1024 * 1024) {
    throw new Error('Ukuran file maksimal 3 MB.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  if ((mime === 'image/x-icon' || mime === 'image/vnd.microsoft.icon' || isIcoName) && rawDataUrl.length <= BRAND_IMAGE_MAX_LEN) {
    const normalized = rawDataUrl.startsWith('data:image/x-icon;base64,') || rawDataUrl.startsWith('data:image/vnd.microsoft.icon;base64,')
      ? rawDataUrl
      : rawDataUrl.replace(/^data:[^;]*;base64,/, 'data:image/x-icon;base64,');
    if (safeBrandImageSrc(normalized)) return normalized;
    throw new Error('File ICO tidak valid. Coba unggah favicon PNG.');
  }

  if (rawDataUrl.length <= 45000 && safeBrandImageSrc(rawDataUrl) && kind === 'logo') {
    return rawDataUrl;
  }

  const img = await loadHtmlImage(rawDataUrl);
  const maxWidth = kind === 'favicon' ? 64 : 360;
  const maxHeight = kind === 'favicon' ? 64 : 120;
  const scale = Math.min(1, maxWidth / Math.max(1, img.width), maxHeight / Math.max(1, img.height));
  const targetW = kind === 'favicon' ? 64 : Math.max(1, Math.round(img.width * scale));
  const targetH = kind === 'favicon' ? 64 : Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser tidak mendukung pemrosesan gambar.');
  ctx.clearRect(0, 0, targetW, targetH);

  if (kind === 'favicon') {
    const fit = Math.min(targetW / Math.max(1, img.width), targetH / Math.max(1, img.height));
    const drawW = Math.max(1, Math.round(img.width * fit));
    const drawH = Math.max(1, Math.round(img.height * fit));
    ctx.drawImage(img, Math.round((targetW - drawW) / 2), Math.round((targetH - drawH) / 2), drawW, drawH);
  } else {
    ctx.drawImage(img, 0, 0, targetW, targetH);
  }

  let out = canvas.toDataURL('image/png');
  if (out.length > BRAND_IMAGE_MAX_LEN) {
    out = canvas.toDataURL('image/webp', 0.85);
  }
  if (out.length > BRAND_IMAGE_MAX_LEN) {
    out = canvas.toDataURL('image/jpeg', 0.82);
  }
  if (out.length > BRAND_IMAGE_MAX_LEN || !safeBrandImageSrc(out)) {
    throw new Error('Gambar masih terlalu besar setelah dikompresi. Gunakan file yang lebih sederhana atau tempel URL gambar.');
  }
  return out;
}

export function WebsiteSettingsPanel({ mode }: { mode: 'website' | 'general' }) {
  const {
    siteSettings,
    productCategories,
    serviceCategories,
    blogCategories,
    toolboxItems,
    refreshPublicData,
  } = useData();
  const { showToast } = useToast();
  const [form, setForm] = useState<SiteSetting>(siteSettings);
  const [saving, setSaving] = useState(false);
  const [uploadingBrand, setUploadingBrand] = useState<'logo' | 'favicon' | null>(null);

  useEffect(() => setForm(siteSettings), [siteSettings]);

  const hiddenCategorySet = new Set(
    (form.homeCategoriesHidden || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

  const toolboxCategoryGroups = Array.from(
    new Set(toolboxItems.map((item) => item.category.trim()).filter(Boolean)),
  ).map((name) => ({
    key: `toolbox:${slugify(name)}`,
    name,
  }));

  const homeCategoryGroups = [
    {
      id: 'product' as const,
      label: 'Produk',
      showKey: 'homeCategoriesShowProducts' as const,
      items: productCategories.map((c) => ({ key: `product:${c.slug}`, name: c.name })),
    },
    {
      id: 'service' as const,
      label: 'Layanan',
      showKey: 'homeCategoriesShowServices' as const,
      items: serviceCategories.map((c) => ({ key: `service:${c.slug}`, name: c.name })),
    },
    {
      id: 'blog' as const,
      label: 'Blog',
      showKey: 'homeCategoriesShowBlog' as const,
      items: blogCategories.map((c) => ({ key: `blog:${c.slug}`, name: c.name })),
    },
    {
      id: 'toolbox' as const,
      label: 'Tool Box',
      showKey: 'homeCategoriesShowToolbox' as const,
      items: toolboxCategoryGroups,
    },
  ];

  const toggleHomeCategoryKey = (key: string) => {
    setForm((prev) => {
      const next = new Set(
        (prev.homeCategoriesHidden || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      );
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return { ...prev, homeCategoriesHidden: Array.from(next).join(',') };
    });
  };

  const setGroupVisibility = (keys: string[], visible: boolean) => {
    setForm((prev) => {
      const next = new Set(
        (prev.homeCategoriesHidden || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      );
      keys.forEach((k) => {
        if (visible) next.delete(k);
        else next.add(k);
      });
      return { ...prev, homeCategoriesHidden: Array.from(next).join(',') };
    });
  };

  const handleBrandUpload = async (
    kind: 'logo' | 'favicon',
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingBrand(kind);
    try {
      const dataUrl = await processBrandImageFile(file, kind);
      setForm((prev) => ({
        ...prev,
        ...(kind === 'logo' ? { logoUrl: dataUrl } : { faviconUrl: dataUrl }),
      }));
      showToast(
        `${kind === 'logo' ? 'Logo' : 'Favicon'} siap disimpan. Klik "Simpan Pengaturan" untuk menerapkan.`,
        'info',
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal memproses gambar.', 'error');
    } finally {
      setUploadingBrand(null);
    }
  };

  const previewLogoSrc = safeBrandImageSrc(form.logoUrl);
  const previewFaviconSrc = safeBrandImageSrc(form.faviconUrl);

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
        if (
          key === 'maintenanceMode' ||
          key === 'homeCategoriesShowProducts' ||
          key === 'homeCategoriesShowServices' ||
          key === 'homeCategoriesShowBlog' ||
          key === 'homeCategoriesShowToolbox'
        ) {
          payload[key] = Boolean(val);
        } else if (key === 'homeCategoriesLimit') {
          const num = Number(val);
          payload[key] = Number.isFinite(num) ? Math.max(0, Math.min(100, Math.round(num))) : 0;
        } else if (typeof val === 'string') {
          const trimmed = val.trim();
          const urlRule = SITE_URL_LIMITS[key];
          if (urlRule) {
            if (trimmed.length > urlRule.max) {
              showToast(`${urlRule.label} terlalu panjang (maks ${urlRule.max} karakter).`, 'error');
              return;
            }
            if (key === 'logoUrl' || key === 'faviconUrl') {
              if (trimmed !== '' && !safeBrandImageSrc(trimmed)) {
                showToast(
                  `${urlRule.label} harus kosong, URL valid (https://, http://, /assets/...), atau upload PNG/JPG/WEBP/ICO.`,
                  'error',
                );
                return;
              }
            } else if (!isAllowedSiteImageOrLinkUrl(trimmed)) {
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
      const tokenResult = await currentUser.getIdTokenResult(true);

      await setDoc(
        doc(db, 'siteSettings', 'general'),
        {
          ...payload,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      await refreshPublicData();
      showToast('Pengaturan website berhasil disimpan ke Firestore.', 'success');
      void tokenResult;
    } catch (err) {
      const fbErr = err as { code?: string; message?: string };
      const code = fbErr?.code || 'unknown';
      const email = auth.currentUser?.email || 'tidak ada';
      const verified = auth.currentUser?.emailVerified ? 'terverifikasi' : 'belum terverifikasi';
      let existingKeys: string[] = [];
      let claimEmailVerified: unknown = undefined;
      try {
        const res = await auth.currentUser?.getIdTokenResult();
        claimEmailVerified = res?.claims?.email_verified;
        const snap = await getDoc(doc(db, 'siteSettings', 'general'));
        if (snap.exists()) existingKeys = Object.keys(snap.data());
      } catch {
        // Ignore secondary diagnostic read errors
      }
      console.error('siteSettings save error:', {
        code,
        message: fbErr?.message || String(err),
        email,
        emailVerified: auth.currentUser?.emailVerified,
        claimEmailVerified,
        payloadKeys: Object.keys(form).length,
        existingKeys,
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

  const brandIdentitySection = (
    <div className="p-5 rounded-[20px] bg-[#F5F7F6] border border-[#E5ECE9] space-y-5">
      <div>
        <h3 className="text-sm font-bold text-[#2B302C]">Logo &amp; Favicon Website</h3>
        <p className="text-xs text-[#5C6660] mt-0.5">
          Upload gambar PNG/JPG/WEBP/ICO atau tempel URL gambar. Logo tampil di header, menu mobile, dan footer; favicon tampil di tab browser.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Logo Controls */}
        <div className="rounded-2xl bg-white border border-[#E5ECE9] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#2B302C]">Logo Website</span>
            {form.logoUrl ? (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, logoUrl: '' }))}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>

          <div className="h-16 rounded-xl bg-[#F5F7F6] border border-dashed border-[#CBDAD2] px-4 flex items-center gap-2.5 overflow-hidden">
            {previewLogoSrc ? (
              <img
                src={previewLogoSrc}
                alt="Pratinjau logo website"
                className="max-h-10 max-w-[160px] object-contain"
              />
            ) : (
              <span className="inline-flex items-center gap-2 text-sm font-bold text-[#2B302C]">
                <span className="w-8 h-8 rounded-xl bg-[#CFE7E0] text-[#2B302C] flex items-center justify-center shrink-0">
                  <Leaf className="w-4 h-4" />
                </span>
                <span>{form.brandName || 'SAPALEWA'}</span>
              </span>
            )}
          </div>

          <InputField
            label="URL Logo"
            value={form.logoUrl && form.logoUrl.startsWith('data:') ? '' : (form.logoUrl || '')}
            onChange={(e) => setForm((prev) => ({ ...prev, logoUrl: e.target.value }))}
            placeholder={form.logoUrl?.startsWith('data:') ? 'File logo terunggah (tempel URL untuk mengganti)' : 'https://sapalewa.id/logo.png'}
          />

          <label className="inline-flex items-center justify-center gap-2 w-full h-9 px-3 rounded-xl bg-[#CFE7E0] hover:bg-[#BFE0D6] text-[#2B302C] text-xs font-bold cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploadingBrand === 'logo' ? 'Memproses Logo...' : 'Upload File Logo'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/x-icon,.ico"
              className="hidden"
              onChange={(e) => void handleBrandUpload('logo', e)}
              disabled={uploadingBrand !== null}
            />
          </label>
        </div>

        {/* Favicon Controls */}
        <div className="rounded-2xl bg-white border border-[#E5ECE9] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#2B302C]">Favicon (Ikon Tab Browser)</span>
            {form.faviconUrl ? (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, faviconUrl: '' }))}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>

          <div className="h-16 rounded-xl bg-[#F5F7F6] border border-dashed border-[#CBDAD2] px-4 flex items-center gap-3 overflow-hidden">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-t-lg bg-white border border-[#DCE5DF] shadow-sm max-w-full">
              {previewFaviconSrc ? (
                <img
                  src={previewFaviconSrc}
                  alt="Pratinjau favicon"
                  className="w-5 h-5 object-contain shrink-0 rounded-sm"
                />
              ) : (
                <span className="w-5 h-5 rounded-sm bg-[#CFE7E0] text-[#2B302C] flex items-center justify-center shrink-0">
                  <Leaf className="w-3 h-3" />
                </span>
              )}
              <span className="text-xs font-semibold text-[#2B302C] truncate">
                {form.brandName || 'SAPALEWA.ID'}
              </span>
            </div>
          </div>

          <InputField
            label="URL Favicon"
            value={form.faviconUrl && form.faviconUrl.startsWith('data:') ? '' : (form.faviconUrl || '')}
            onChange={(e) => setForm((prev) => ({ ...prev, faviconUrl: e.target.value }))}
            placeholder={form.faviconUrl?.startsWith('data:') ? 'File favicon terunggah (tempel URL untuk mengganti)' : 'https://sapalewa.id/favicon.png'}
          />

          <label className="inline-flex items-center justify-center gap-2 w-full h-9 px-3 rounded-xl bg-[#CFE7E0] hover:bg-[#BFE0D6] text-[#2B302C] text-xs font-bold cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploadingBrand === 'favicon' ? 'Memproses Favicon...' : 'Upload File Favicon'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/x-icon,.ico"
              className="hidden"
              onChange={(e) => void handleBrandUpload('favicon', e)}
              disabled={uploadingBrand !== null}
            />
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSave} className="soft-card p-6 sm:p-8 space-y-5 max-w-3xl">
      <h2 className="text-xl font-bold text-[#303034]">
        {mode === 'website' ? 'Website & Landing Page CMS' : 'Pengaturan Umum & SEO'}
      </h2>

      {brandIdentitySection}

      {mode === 'website' ? (
        <div className="space-y-6">
          {/* Live Hero Banner Preview */}
          <div className="sunny-hero-gradient rounded-[22px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#DCE7E2] dark:border-[#24322C]">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-semibold text-[#4F6B60] dark:text-[#9FD3C3]">
                {form.heroEyebrow || 'Kreativitas Asli. Solusi Digital.'}
              </p>
              <p className="font-display-playful text-xl sm:text-2xl text-[#2B302C] dark:text-[#F2F6F4] leading-tight truncate">
                {form.heroHeadline || 'Desain Cerdas'}
              </p>
              <p className="text-sm font-medium text-[#4F6B60] dark:text-[#9FD3C3] leading-snug">
                {form.heroAccentLine || 'Karya Lebih Cerah'}
              </p>
            </div>
            <div className="w-28 aspect-[4/3] rounded-[14px] bg-white p-1 shadow-sm border border-[#E5ECE9] shrink-0">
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
          <div className="p-5 rounded-[20px] bg-[#F5F7F6] dark:bg-[#1C2421] border border-[#E5ECE9] dark:border-[#2A3732] space-y-4">
            <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">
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

          {/* Sage Feature Banner Section */}
          <div className="p-5 rounded-[20px] bg-[#DCEEE8] dark:bg-[#1E2E28] border border-[#C3DFD5] dark:border-[#2C4239] space-y-4">
            <h3 className="text-sm font-bold text-[#2F6A53] dark:text-[#9FD3C3]">
              Pengaturan Banner Fitur (Hijau Sage)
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

          {/* Home Featured Categories Section */}
          <div className="p-5 rounded-[20px] bg-[#F5F7F6] border border-[#E5ECE9] space-y-5">
            <div>
              <h3 className="text-sm font-bold text-[#2B302C]">
                Kategori Pilihan Beranda
              </h3>
              <p className="text-xs text-[#5C6660] mt-0.5">
                Atur kategori dari Produk, Layanan, Blog, dan Tool Box yang ditampilkan di halaman beranda.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Judul Bagian"
                value={form.homeCategoriesTitle ?? 'Kategori Pilihan'}
                onChange={(e) => setForm({ ...form, homeCategoriesTitle: e.target.value })}
                placeholder="Kategori Pilihan"
              />
              <InputField
                label="Batas Jumlah Tampil (0 = Tampilkan Semua)"
                type="number"
                min={0}
                max={100}
                value={String(form.homeCategoriesLimit ?? 0)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    homeCategoriesLimit: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                  })
                }
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {homeCategoryGroups.map((group) => (
                <label
                  key={group.id}
                  className="flex items-center gap-2 rounded-xl bg-white border border-[#DCE5DF] px-3 py-2.5 text-xs font-semibold text-[#2B302C] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form[group.showKey] !== false}
                    onChange={(e) => setForm({ ...form, [group.showKey]: e.target.checked })}
                  />
                  <span>{group.label}</span>
                </label>
              ))}
            </div>

            <div className="space-y-3">
              {homeCategoryGroups.map((group) => {
                const enabled = form[group.showKey] !== false;
                const keys = group.items.map((item) => item.key);
                const visibleCount = group.items.filter((item) => !hiddenCategorySet.has(item.key)).length;
                return (
                  <div
                    key={group.id}
                    className={`rounded-2xl bg-white border border-[#E5ECE9] p-4 space-y-2.5 ${enabled ? '' : 'opacity-55'}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#2B302C]">
                        Kategori {group.label} ({visibleCount}/{group.items.length} tampil)
                      </span>
                      {group.items.length > 0 && (
                        <div className="flex items-center gap-3 text-[11px] font-semibold">
                          <button
                            type="button"
                            onClick={() => setGroupVisibility(keys, true)}
                            className="text-[#2F6A53] hover:underline"
                          >
                            Tampilkan Semua
                          </button>
                          <button
                            type="button"
                            onClick={() => setGroupVisibility(keys, false)}
                            className="text-[#B91C1C] hover:underline"
                          >
                            Sembunyikan Semua
                          </button>
                        </div>
                      )}
                    </div>

                    {group.items.length === 0 ? (
                      <p className="text-xs text-[#5C6660]">Belum ada kategori {group.label.toLowerCase()}.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((item) => {
                          const checked = !hiddenCategorySet.has(item.key);
                          return (
                            <label
                              key={item.key}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-[#E3F2ED] border-[#B6D8CC] text-[#2B302C]'
                                  : 'bg-[#F5F7F6] border-[#DCE5DF] text-[#5C6660]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={!enabled}
                                onChange={() => toggleHomeCategoryKey(item.key)}
                              />
                              <span>{item.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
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
          <div className="p-4 sm:p-5 rounded-[16px] bg-[#F5F7F6] dark:bg-[#1C2421] border border-[#E5ECE9] dark:border-[#2A3732] space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Tautan Media Sosial</h3>
              <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC] mt-0.5">
                Ikon akan otomatis tampil di sidebar artikel dan footer untuk tautan yang diisi (format https://...).
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <InputField label="Instagram URL" value={form.instagramUrl || ''} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} placeholder="https://instagram.com/..." />
              <InputField label="Facebook URL" value={form.facebookUrl || ''} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} placeholder="https://facebook.com/..." />
              <InputField label="TikTok URL" value={form.tiktokUrl || ''} onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })} placeholder="https://tiktok.com/@..." />
              <InputField label="YouTube URL" value={form.youtubeUrl || ''} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} placeholder="https://youtube.com/@..." />
              <InputField label="X / Twitter URL" value={form.twitterUrl || ''} onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })} placeholder="https://x.com/..." />
              <InputField label="LinkedIn URL" value={form.linkedinUrl || ''} onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} placeholder="https://linkedin.com/..." />
              <InputField label="Behance URL" value={form.behanceUrl || ''} onChange={(e) => setForm({ ...form, behanceUrl: e.target.value })} placeholder="https://behance.net/..." />
            </div>
          </div>
          <InputField label="SEO Title Global" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
          <TextareaField label="Meta Description Global" rows={2} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Google Analytics ID" value={form.gaMeasurementId || ''} onChange={(e) => setForm({ ...form, gaMeasurementId: e.target.value })} placeholder="G-XXXXXXXXXX" />
            <InputField label="Search Console Verification" value={form.gscVerification || ''} onChange={(e) => setForm({ ...form, gscVerification: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField label="Warna Utama" value={form.primaryColor || '#2B302C'} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
            <InputField label="Warna Aksen" value={form.accentColor || '#CFE7E0'} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} />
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
  const [savingUrls, setSavingUrls] = useState(false);
  const [copiedField, setCopiedField] = useState<'callback' | 'return' | 'env' | null>(null);
  const [callbackUrlInput, setCallbackUrlInput] = useState(paymentSettings.callbackUrl || '');
  const [returnUrlInput, setReturnUrlInput] = useState(paymentSettings.returnUrl || '');
  const [credStatus, setCredStatus] = useState<{
    configured: boolean;
    source: 'env' | 'cms' | 'none';
    mode: 'sandbox' | 'production';
    merchantCode: string;
    hasApiKey: boolean;
    hasPrivateKey: boolean;
    envLocked: boolean;
    defaultCallbackUrl?: string;
    defaultReturnUrl?: string;
    callbackUrl?: string;
    returnUrl?: string;
    effectiveCallbackUrl?: string;
    effectiveReturnUrl?: string;
    urlsEnvLocked?: boolean;
  } | null>(null);

  const defaultCallbackUrl = credStatus?.defaultCallbackUrl || 'https://sapalewa.id/api/payment/callback';
  const defaultReturnUrl = credStatus?.defaultReturnUrl || 'https://sapalewa.id/dashboard/orders';
  const effectiveCallbackUrl =
    (credStatus?.urlsEnvLocked && credStatus.callbackUrl)
      ? credStatus.callbackUrl
      : callbackUrlInput.trim() || credStatus?.effectiveCallbackUrl || defaultCallbackUrl;
  const effectiveReturnUrl =
    (credStatus?.urlsEnvLocked && credStatus.returnUrl)
      ? credStatus.returnUrl
      : returnUrlInput.trim() || credStatus?.effectiveReturnUrl || defaultReturnUrl;

  useEffect(() => {
    setForm(paymentSettings);
    setChannelsText(paymentSettings.enabledChannels.join(', '));
    setCallbackUrlInput(paymentSettings.callbackUrl || '');
    setReturnUrlInput(paymentSettings.returnUrl || '');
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
      if (data.callbackUrl && !paymentSettings.callbackUrl) setCallbackUrlInput(data.callbackUrl);
      if (data.returnUrl && !paymentSettings.returnUrl) setReturnUrlInput(data.returnUrl);
    } catch {
      setCredStatus(null);
    }
  }, [getIdToken, paymentSettings.callbackUrl, paymentSettings.returnUrl]);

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

  const isValidTripayUrl = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return true;
    if (trimmed.length > 500) return false;
    try {
      const parsed = new URL(trimmed);
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && !parsed.username && !parsed.password;
    } catch {
      return false;
    }
  };

  const cleanMerchantForEnv = (merchantCode || credStatus?.merchantCode || '').trim().replace(/[\r\n]/g, '');
  const vercelEnvContent = [
    '# Environment Variables untuk Vercel (SAPALEWA.ID)',
    '# Isi TRIPAY_API_KEY dan TRIPAY_PRIVATE_KEY langsung di dashboard Vercel (jangan bagikan di repo/chat).',
    'APP_URL=https://sapalewa.id',
    `TRIPAY_MODE=${tripayMode}`,
    `TRIPAY_MERCHANT_CODE=${cleanMerchantForEnv}`,
    'TRIPAY_API_KEY=',
    'TRIPAY_PRIVATE_KEY=',
    `TRIPAY_CALLBACK_URL=${effectiveCallbackUrl.replace(/[\r\n]/g, '')}`,
    `TRIPAY_RETURN_URL=${effectiveReturnUrl.replace(/[\r\n]/g, '')}`,
    'ADMIN_EMAILS=tutorial.cs4@gmail.com',
    '',
    '# Opsional: Konfigurasi VITE_FIREBASE_* sudah otomatis terbaca dari firebase-applet-config.json.',
    '# Jika ingin menimpa secara manual di Vercel, hapus tanda # lalu isi nilainya:',
    '# VITE_FIREBASE_API_KEY=',
    '# VITE_FIREBASE_AUTH_DOMAIN=',
    '# VITE_FIREBASE_PROJECT_ID=',
    '# VITE_FIREBASE_STORAGE_BUCKET=',
    '# VITE_FIREBASE_MESSAGING_SENDER_ID=',
    '# VITE_FIREBASE_APP_ID=',
    '# VITE_FIREBASE_DATABASE_ID=',
  ].join('\n');

  const handleCopyUrl = async (field: 'callback' | 'return' | 'env', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      const label =
        field === 'callback'
          ? 'URL Callback'
          : field === 'return'
            ? 'URL Pelanggan'
            : 'Template .env Vercel';
      showToast(`${label} berhasil disalin.`, 'success');
      window.setTimeout(() => setCopiedField((cur) => (cur === field ? null : cur)), 2000);
    } catch {
      showToast('Gagal menyalin. Silakan salin manual dari kotak teks.', 'error');
    }
  };

  const handleDownloadVercelEnv = () => {
    try {
      const blob = new Blob([`${vercelEnvContent}\n`], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'sapalewa-vercel.env';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('Template sapalewa-vercel.env berhasil diunduh.', 'success');
    } catch {
      showToast('Gagal mengunduh file .env. Gunakan tombol Salin sebagai alternatif.', 'error');
    }
  };

  const handleSaveUrls = async (e: React.FormEvent) => {
    e.preventDefault();
    const cb = callbackUrlInput.trim().replace(/\/+$/, '');
    const ret = returnUrlInput.trim().replace(/\/+$/, '');
    if (!isValidTripayUrl(cb)) {
      showToast('URL Callback harus kosong atau diawali https:// / http:// (maks 500 karakter).', 'error');
      return;
    }
    if (!isValidTripayUrl(ret)) {
      showToast('URL Pelanggan harus kosong atau diawali https:// / http:// (maks 500 karakter).', 'error');
      return;
    }
    setSavingUrls(true);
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
        callbackUrl: cb,
        returnUrl: ret,
        updatedAt: serverTimestamp(),
      });

      const token = await getIdToken();
      if (token && !credStatus?.urlsEnvLocked) {
        const res = await fetch('/api/admin/tripay-urls', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ callbackUrl: cb, returnUrl: ret }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { message?: string };
          showToast(data.message || 'URL disimpan ke Firestore, namun gagal sinkron ke server.', 'info');
        }
      }

      await refreshPublicData();
      await loadCredStatus();
      showToast('URL Callback & URL Pelanggan Tripay berhasil disimpan.', 'success');
    } catch {
      showToast('Gagal menyimpan URL Callback & URL Pelanggan.', 'error');
    } finally {
      setSavingUrls(false);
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
        callbackUrl: callbackUrlInput.trim().replace(/\/+$/, ''),
        returnUrl: returnUrlInput.trim().replace(/\/+$/, ''),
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
      {/* URL Callback & URL Pelanggan (Tripay Merchant Settings) */}
      <form onSubmit={handleSaveUrls} className="soft-card p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#303034] dark:text-[#F2F6F4]">
            URL Callback &amp; URL Pelanggan
          </h2>
          <p className="text-xs text-[#6B6770] dark:text-[#B4C2BC] leading-relaxed">
            Salin kedua URL berikut ke menu <strong>Pengaturan → Merchant</strong> di dashboard Tripay Anda. Kosongkan kolom kustom jika ingin menggunakan URL otomatis sesuai domain aktif saat ini.
          </p>
        </div>

        {credStatus?.urlsEnvLocked && (
          <div className="p-3.5 rounded-xl bg-[#ECFDF5] dark:bg-[#143326] border border-[#BBF7D0] dark:border-[#1E4A37] text-xs font-medium text-[#047857] dark:text-[#6EE7B7]">
            Sebagian URL sedang diatur melalui Environment Variables server (<code className="font-mono">TRIPAY_CALLBACK_URL</code> / <code className="font-mono">TRIPAY_RETURN_URL</code>).
          </div>
        )}

        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#F5F7F6] dark:bg-[#1A221F] border border-[#E5EBE7] dark:border-[#28332E] space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#2B302C] dark:text-[#F2F6F4]">
                  URL Callback (Webhook Notifikasi Tripay)
                </p>
                <p className="text-[11px] text-[#5C6660] dark:text-[#9CB0A7]">
                  Menerima status pembayaran otomatis (PAID, EXPIRED, FAILED, REFUND) via POST.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 bg-white dark:bg-[#19201D]"
                onClick={() => handleCopyUrl('callback', effectiveCallbackUrl)}
              >
                {copiedField === 'callback' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </Button>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111614] border border-[#DCE5E0] dark:border-[#2B3933] font-mono text-xs text-[#2B302C] dark:text-[#E5EFEA] break-all">
              {effectiveCallbackUrl}
            </div>
            <InputField
              label="URL Callback Kustom (opsional)"
              value={callbackUrlInput}
              onChange={(e) => setCallbackUrlInput(e.target.value)}
              placeholder={defaultCallbackUrl}
              disabled={Boolean(credStatus?.urlsEnvLocked)}
            />
          </div>

          <div className="p-4 rounded-2xl bg-[#F5F7F6] dark:bg-[#1A221F] border border-[#E5EBE7] dark:border-[#28332E] space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#2B302C] dark:text-[#F2F6F4]">
                  URL Pelanggan (Return / Redirect URL)
                </p>
                <p className="text-[11px] text-[#5C6660] dark:text-[#9CB0A7]">
                  Halaman tujuan pembeli setelah menyelesaikan atau keluar dari halaman pembayaran Tripay.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 bg-white dark:bg-[#19201D]"
                onClick={() => handleCopyUrl('return', effectiveReturnUrl)}
              >
                {copiedField === 'return' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </Button>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#111614] border border-[#DCE5E0] dark:border-[#2B3933] font-mono text-xs text-[#2B302C] dark:text-[#E5EFEA] break-all">
              {effectiveReturnUrl}
            </div>
            <InputField
              label="URL Pelanggan Kustom (opsional)"
              value={returnUrlInput}
              onChange={(e) => setReturnUrlInput(e.target.value)}
              placeholder={defaultReturnUrl}
              disabled={Boolean(credStatus?.urlsEnvLocked)}
            />
            <p className="text-[11px] text-[#5C6660] dark:text-[#9CB0A7]">
              Catatan: Jika dikosongkan, setiap transaksi baru otomatis mengarahkan pembeli kembali ke halaman status pesanan <code className="font-mono">/payment/[id-order]</code>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button type="submit" disabled={savingUrls || Boolean(credStatus?.urlsEnvLocked)}>
            {savingUrls ? 'Menyimpan...' : 'Simpan URL Tripay'}
          </Button>
          {(callbackUrlInput || returnUrlInput) && !credStatus?.urlsEnvLocked && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCallbackUrlInput('');
                setReturnUrlInput('');
              }}
            >
              Gunakan URL Otomatis
            </Button>
          )}
        </div>
      </form>

      {/* Template Environment Variables untuk Upload ke Vercel */}
      <div className="soft-card p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#303034] dark:text-[#F2F6F4]">
            Download Template .env (Vercel)
          </h2>
          <p className="text-xs text-[#6B6770] dark:text-[#B4C2BC] leading-relaxed">
            Unduh file ini lalu unggah di <strong>Vercel → Project Settings → Environment Variables → Import .env</strong>. Demi keamanan, <code className="font-mono">TRIPAY_API_KEY</code> dan <code className="font-mono">TRIPAY_PRIVATE_KEY</code> sengaja dikosongkan agar Anda isi langsung di Vercel.
          </p>
        </div>

        <pre className="p-4 rounded-2xl bg-[#F5F7F6] dark:bg-[#111614] border border-[#DCE5E0] dark:border-[#2B3933] font-mono text-[11px] leading-relaxed text-[#2B302C] dark:text-[#E5EFEA] overflow-x-auto whitespace-pre-wrap break-all">
          {vercelEnvContent}
        </pre>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={handleDownloadVercelEnv}>
            <Download className="w-4 h-4" />
            <span>Download .env (Vercel)</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleCopyUrl('env', vercelEnvContent)}
          >
            {copiedField === 'env' ? (
              <>
                <Check className="w-4 h-4" />
                <span>Isi .env Disalin</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Salin Isi .env</span>
              </>
            )}
          </Button>
        </div>
      </div>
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
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<{ id: string; name: string; slug: string; description: string; order: number } | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  const list: Category[] =
    target === 'productCategories'
      ? productCategories
      : target === 'serviceCategories'
        ? serviceCategories
        : blogCategories;

  const [orderedList, setOrderedList] = useState<Category[]>(list);

  useEffect(() => {
    setOrderedList(list);
    setDraggedId(null);
    setDragOverId(null);
  }, [list, target]);

  const ensureStarterPersistedIfEmpty = async () => {
    const existingSnap = await getDocs(query(collection(db, target), limit(1)));
    if (!existingSnap.empty) return false;
    const batch = writeBatch(db);
    list.forEach((cat, idx) => {
      batch.set(doc(db, target, cat.id), {
        id: cat.id,
        name: cat.name.slice(0, 80),
        slug: cat.slug,
        ...(cat.description ? { description: cat.description.slice(0, 300) } : {}),
        order: typeof cat.order === 'number' ? cat.order : idx + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return true;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const id = makeId('cat');
    try {
      await ensureStarterPersistedIfEmpty();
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
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setSaving(true);
    try {
      await ensureStarterPersistedIfEmpty();
      const docRef = doc(db, target, editing.id);
      const snap = await getDoc(docRef);
      const nextSlug = slugify(editing.name) || editing.slug;
      if (snap.exists()) {
        await updateDoc(docRef, {
          name: editing.name.trim().slice(0, 80),
          slug: nextSlug,
          description: editing.description.trim().slice(0, 300),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(docRef, {
          id: editing.id,
          name: editing.name.trim().slice(0, 80),
          slug: nextSlug,
          description: editing.description.trim().slice(0, 300),
          order: editing.order,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setEditing(null);
      await onRefresh();
      showToast('Kategori berhasil diperbarui.', 'success');
    } catch {
      showToast('Gagal memperbarui kategori.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await ensureStarterPersistedIfEmpty();
      await deleteDoc(doc(db, target, id));
      await onRefresh();
      showToast('Kategori dihapus.', 'success');
    } catch {
      showToast('Gagal menghapus kategori.', 'error');
    }
  };

  const persistOrder = async (nextList: Category[]) => {
    const prevList = orderedList;
    setOrderedList(nextList);
    setReordering(true);
    try {
      await ensureStarterPersistedIfEmpty();
      const batch = writeBatch(db);
      let changedCount = 0;
      nextList.forEach((cat, idx) => {
        const nextOrder = idx + 1;
        if (cat.order !== nextOrder) {
          batch.update(doc(db, target, cat.id), {
            order: nextOrder,
            updatedAt: serverTimestamp(),
          });
          changedCount += 1;
        }
      });
      if (changedCount > 0) {
        await batch.commit();
      }
      await onRefresh();
      showToast('Urutan kategori berhasil disimpan.', 'success');
    } catch {
      setOrderedList(prevList);
      showToast('Gagal menyimpan urutan kategori.', 'error');
    } finally {
      setReordering(false);
    }
  };

  const reorderByIds = (sourceId: string, targetId: string) => {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const fromIndex = orderedList.findIndex((c) => c.id === sourceId);
    const toIndex = orderedList.findIndex((c) => c.id === targetId);
    if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;
    const next = [...orderedList];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    void persistOrder(next);
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const nextIndex = index + delta;
    if (nextIndex < 0 || nextIndex >= orderedList.length || reordering) return;
    const next = [...orderedList];
    const [moved] = next.splice(index, 1);
    next.splice(nextIndex, 0, moved);
    void persistOrder(next);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-[#2B302C]">Manajemen Kategori</h2>
        <p className="text-xs text-[#5C6660] mt-1">
          Kelola nama dan urutan kategori untuk Produk, Layanan, dan Blog. Pengaturan tampil di beranda tersedia di menu Website &amp; Banner.
        </p>
      </div>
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
                ? 'bg-[#2B302C] text-white'
                : 'bg-[#F5F7F6] text-[#5F6963] hover:bg-[#E3EEE9]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleAdd} className="soft-card p-5 space-y-3">
        <p className="text-xs font-semibold text-[#2B302C]">Tambah Kategori Baru</p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama kategori baru..."
            required
            className="flex-1 min-w-0 px-4 py-2.5 text-sm border border-[#E5ECE9] bg-[#F5F7F6] text-[#2B302C] rounded-xl focus:outline-none focus:border-[#2B302C]"
          />
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Tambah'}
          </Button>
        </div>
      </form>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-xs text-[#5C6660]">
            Geser urutan kategori (drag &amp; drop atau tombol panah) untuk mengatur urutan tampilan.
          </p>
          {reordering && (
            <span className="text-[11px] font-semibold text-[#2F6B57]">
              Menyimpan urutan...
            </span>
          )}
        </div>

        <div className="soft-card divide-y divide-[#E5EBE7]">
          {orderedList.map((cat, idx) => {
            const isDragging = draggedId === cat.id;
            const isOver = dragOverId === cat.id && draggedId !== cat.id;

            return (
              <div
                key={cat.id}
                draggable={!reordering}
                onDragStart={(e) => {
                  setDraggedId(cat.id);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', cat.id);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverId !== cat.id) setDragOverId(cat.id);
                }}
                onDragLeave={() => {
                  if (dragOverId === cat.id) setDragOverId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const sourceId = draggedId || e.dataTransfer.getData('text/plain');
                  setDraggedId(null);
                  setDragOverId(null);
                  reorderByIds(sourceId, cat.id);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                className={`px-3 sm:px-5 py-3.5 flex items-center justify-between gap-2 sm:gap-3 transition-colors select-none cursor-grab active:cursor-grabbing ${
                  isDragging
                    ? 'opacity-45 bg-[#F5F7F6]'
                    : isOver
                      ? 'bg-[#E3F1EC] ring-2 ring-inset ring-[#2B302C]'
                      : 'hover:bg-[#FAFBFB]'
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <span
                    className="text-[#8E9A93] shrink-0"
                    title="Geser untuk mengubah urutan"
                    aria-hidden="true"
                  >
                    <GripVertical className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-[#5C6660] w-5 text-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2B302C] truncate">{cat.name}</p>
                    <p className="text-xs font-mono text-[#5C6660] truncate">/{cat.slug}</p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0 || reordering}
                    onClick={() => moveItem(idx, -1)}
                    className="p-1.5 rounded-full text-[#5C6660] hover:bg-[#E5ECE9] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    aria-label={`Geser ${cat.name} ke atas`}
                    title="Geser ke atas"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderedList.length - 1 || reordering}
                    onClick={() => moveItem(idx, 1)}
                    className="p-1.5 rounded-full text-[#5C6660] hover:bg-[#E5ECE9] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    aria-label={`Geser ${cat.name} ke bawah`}
                    title="Geser ke bawah"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        id: cat.id,
                        name: cat.name,
                        slug: cat.slug,
                        description: cat.description || '',
                        order: typeof cat.order === 'number' ? cat.order : idx + 1,
                      })
                    }
                    className="p-2 rounded-full text-[#2B302C] hover:bg-[#F5F7F6] transition-colors"
                    aria-label={`Ubah kategori ${cat.name}`}
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat.id)}
                    className="p-2 rounded-full text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                    aria-label={`Hapus kategori ${cat.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Ubah Kategori" maxWidth="max-w-lg">
        {editing && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <InputField
              label="Nama Kategori *"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              required
            />

            <TextareaField
              label="Deskripsi (opsional)"
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              placeholder="Deskripsi singkat kategori..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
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

export function AdSenseSettingsPanel() {
  const { siteSettings, refreshPublicData } = useData();
  const { showToast } = useToast();
  const [form, setForm] = useState<SiteSetting>(siteSettings);
  const [saving, setSaving] = useState(false);
  const [copiedAdsKey, setCopiedAdsKey] = useState<'url' | 'content' | null>(null);

  useEffect(() => {
    setForm(siteSettings);
  }, [siteSettings]);

  const trimmedPubId = (form.adsensePublisherId || '').trim();
  const pubIdValid = trimmedPubId === '' || ADSENSE_PUB_ID_REGEX.test(trimmedPubId);

  const adsTxtPublicUrl = 'https://sapalewa.id/ads.txt';
  const customAdsTxtClean = (form.adsenseAdsTxt || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
  const effectiveAdsTxt = customAdsTxtClean
    ? `${customAdsTxtClean}\n`
    : ADSENSE_PUB_ID_REGEX.test(trimmedPubId)
      ? `google.com, ${trimmedPubId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`
      : '# Isi Publisher ID AdSense di atas atau masukkan isi ads.txt secara manual.\n';

  const handleCopyAdsTxt = async (key: 'url' | 'content', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAdsKey(key);
      showToast(key === 'url' ? 'Link ads.txt berhasil disalin.' : 'Isi ads.txt berhasil disalin.', 'success');
      window.setTimeout(() => setCopiedAdsKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      showToast('Gagal menyalin ke clipboard.', 'error');
    }
  };

  const handleDownloadAdsTxt = () => {
    const blob = new Blob([effectiveAdsTxt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ads.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('File ads.txt berhasil diunduh.', 'success');
  };

  const isAllowedLink = (val: string) =>
    val === '' ||
    val.startsWith('https://') ||
    val.startsWith('http://') ||
    val === '/' ||
    (val.startsWith('/') && !val.startsWith('//'));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        showToast('Sesi login tidak ditemukan. Silakan masuk dengan Google terlebih dahulu.', 'error');
        return;
      }

      const pubId = (form.adsensePublisherId || '').trim();
      if (pubId && !ADSENSE_PUB_ID_REGEX.test(pubId)) {
        showToast('Format Publisher ID tidak valid. Gunakan format ca-pub-1234567890123456.', 'error');
        return;
      }

      const slotChecks: { label: string; value: string }[] = [
        { label: 'Slot Banner Atas', value: (form.adsenseSlotTop || '').trim() },
        { label: 'Slot In-Feed', value: (form.adsenseSlotInFeed || '').trim() },
        { label: 'Slot Detail Konten', value: (form.adsenseSlotDetail || '').trim() },
        { label: 'Slot Banner Bawah', value: (form.adsenseSlotBottom || '').trim() },
        { label: 'Slot Atas Artikel', value: (form.adsenseSlotArticleTop || '').trim() },
        { label: 'Slot Tengah Artikel', value: (form.adsenseSlotArticleMiddle || '').trim() },
        { label: 'Slot Bawah Artikel', value: (form.adsenseSlotArticleBottom || '').trim() },
        { label: 'Slot Sidebar Artikel', value: (form.adsenseSlotArticleSidebar || '').trim() },
      ];
      for (const s of slotChecks) {
        if (s.value && !ADSENSE_SLOT_ID_REGEX.test(s.value)) {
          showToast(`${s.label} harus berupa angka (4–30 digit).`, 'error');
          return;
        }
      }

      const slotLabel = (form.adsenseSlotLabel || '').trim();
      const fallbackTitle = (form.adsenseFallbackTitle || '').trim();
      const fallbackCtaLabel = (form.adsenseFallbackCtaLabel || '').trim();
      const fallbackCtaLink = (form.adsenseFallbackCtaLink || '').trim();

      if (slotLabel.length > 40) {
        showToast('Label slot maksimal 40 karakter.', 'error');
        return;
      }
      if (fallbackTitle.length > 120) {
        showToast('Headline ruang promosi maksimal 120 karakter.', 'error');
        return;
      }
      if (fallbackCtaLabel.length > 40) {
        showToast('Teks tombol maksimal 40 karakter.', 'error');
        return;
      }
      if (fallbackCtaLink.length > 300 || !isAllowedLink(fallbackCtaLink)) {
        showToast('Link tujuan harus kosong, path internal (/kontak), atau diawali https:// / http://.', 'error');
        return;
      }
      if (customAdsTxtClean.length > 4000) {
        showToast('Isi custom ads.txt maksimal 4000 karakter.', 'error');
        return;
      }

      await currentUser.getIdTokenResult(true);

      await setDoc(
        doc(db, 'siteSettings', 'general'),
        {
          adsenseEnabled: Boolean(form.adsenseEnabled),
          adsensePublisherId: pubId,
          adsenseAdsTxt: customAdsTxtClean,
          adsenseAutoAds: Boolean(form.adsenseAutoAds),
          adsenseShowPlaceholders: form.adsenseShowPlaceholders !== false,
          adsenseSlotTop: slotChecks[0].value,
          adsenseSlotInFeed: slotChecks[1].value,
          adsenseSlotDetail: slotChecks[2].value,
          adsenseSlotBottom: slotChecks[3].value,
          adsenseSlotArticleTop: slotChecks[4].value,
          adsenseSlotArticleMiddle: slotChecks[5].value,
          adsenseSlotArticleBottom: slotChecks[6].value,
          adsenseSlotArticleSidebar: slotChecks[7].value,
          adsenseSlotLabel: slotLabel,
          adsenseFallbackTitle: fallbackTitle,
          adsenseFallbackCtaLabel: fallbackCtaLabel,
          adsenseFallbackCtaLink: fallbackCtaLink,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      await refreshPublicData();
      showToast('Pengaturan Google AdSense berhasil disimpan.', 'success');
    } catch (err) {
      const fbErr = err as { code?: string; message?: string };
      const code = fbErr?.code || 'unknown';
      const email = auth.currentUser?.email || 'tidak ada';
      let claimEmailVerified: unknown = undefined;
      try {
        const res = await auth.currentUser?.getIdTokenResult();
        claimEmailVerified = res?.claims?.email_verified;
      } catch {
        // Ignore secondary diagnostic read errors
      }
      console.error('adsense save error:', {
        code,
        message: fbErr?.message || String(err),
        email,
        emailVerified: auth.currentUser?.emailVerified,
        claimEmailVerified,
      });
      if (code === 'permission-denied' || (fbErr?.message || '').toLowerCase().includes('permission')) {
        showToast(`Akses ditolak Firestore (${code}) untuk akun ${email}. Pastikan aturan Firestore sudah terbaru.`, 'error');
      } else {
        showToast(`Gagal menyimpan pengaturan AdSense (${code}).`, 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="sunny-hero-gradient rounded-[24px] p-6 sm:p-7 border border-[#DCE7E2] dark:border-[#24322C] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#4F6B60] dark:text-[#9FD3C3]">Monetisasi &amp; Slot Promosi</p>
          <h2 className="font-display-playful text-2xl sm:text-3xl text-[#2B302C] dark:text-[#F2F6F4] mt-1">
            Pengaturan Google AdSense
          </h2>
          <p className="text-sm text-[#4F5A54] dark:text-[#C5D2CB] mt-1">
            Pasang Publisher ID dan Ad Slot ID resmi Google AdSense tanpa perlu mengedit kode.
          </p>
        </div>
        <span
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
            form.adsenseEnabled && ADSENSE_PUB_ID_REGEX.test(trimmedPubId)
              ? 'bg-[#2B302C] text-white dark:bg-[#CFE7E0] dark:text-[#171E1B]'
              : 'bg-white/90 text-[#5F6963] dark:bg-[#171E1B] dark:text-[#B4C0B9] border border-[#DCE7E2] dark:border-[#2C3A34]'
          }`}
        >
          {form.adsenseEnabled && ADSENSE_PUB_ID_REGEX.test(trimmedPubId)
            ? 'AdSense Aktif'
            : form.adsenseShowPlaceholders !== false
              ? 'Mode Pratinjau Slot'
              : 'Nonaktif'}
        </span>
      </div>

      <div className="soft-card p-6 sm:p-8 space-y-6">
        {/* Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="p-4 rounded-[16px] bg-[#F5F7F6] dark:bg-[#1C2421] border border-[#E5ECE9] dark:border-[#2A3732] flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1"
              checked={Boolean(form.adsenseEnabled)}
              onChange={(e) => setForm({ ...form, adsenseEnabled: e.target.checked })}
            />
            <div>
              <span className="block text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Aktifkan AdSense</span>
              <span className="block text-xs text-[#5F6963] dark:text-[#B4C0B9] mt-0.5">
                Muat script resmi Google AdSense di halaman publik.
              </span>
            </div>
          </label>

          <label className="p-4 rounded-[16px] bg-[#DCEEE8] dark:bg-[#1E2E28] border border-[#C3DFD5] dark:border-[#2C4239] flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1"
              checked={form.adsenseShowPlaceholders !== false}
              onChange={(e) => setForm({ ...form, adsenseShowPlaceholders: e.target.checked })}
            />
            <div>
              <span className="block text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Tampilkan Slot Pratinjau</span>
              <span className="block text-xs text-[#4F5A54] dark:text-[#C5D2CB] mt-0.5">
                Tampilkan ruang promosi elegan saat slot AdSense belum diisi.
              </span>
            </div>
          </label>

          <label className="p-4 rounded-[16px] bg-[#F0E8DE] dark:bg-[#231F1A] border border-[#E3D8C8] dark:border-[#342D25] flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="mt-1"
              checked={Boolean(form.adsenseAutoAds)}
              onChange={(e) => setForm({ ...form, adsenseAutoAds: e.target.checked })}
            />
            <div>
              <span className="block text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Auto Ads</span>
              <span className="block text-xs text-[#5E5448] dark:text-[#C5B8A8] mt-0.5">
                Izinkan Google mengatur posisi iklan otomatis dari dashboard AdSense.
              </span>
            </div>
          </label>
        </div>

        {/* Publisher ID */}
        <div className="space-y-2">
          <InputField
            label="Publisher ID Google AdSense"
            value={form.adsensePublisherId || ''}
            onChange={(e) => setForm({ ...form, adsensePublisherId: e.target.value })}
            placeholder="ca-pub-1234567890123456"
          />
          <p className={`text-xs ${pubIdValid ? 'text-[#5F6963]' : 'text-[#C2412E]'}`}>
            {pubIdValid
              ? 'Ambil dari akun Google AdSense → Akun → Informasi Akun → ID Penayang.'
              : 'Format belum sesuai. Contoh: ca-pub-1234567890123456'}
          </p>
        </div>

        {/* ads.txt Verification Card */}
        <div className="p-5 rounded-[18px] bg-[#E8F3EF] border border-[#C6DFD6] space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#2B302C]">Link &amp; Verifikasi ads.txt</h3>
              <p className="text-xs text-[#4C5E56] mt-0.5">
                Otomatis aktif dari Publisher ID di atas untuk verifikasi kepemilikan situs di Google AdSense.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/ads.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#C6DFD6] text-xs font-semibold text-[#2B302C] hover:border-[#2B302C] transition-colors"
              >
                <span>Buka /ads.txt</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={handleDownloadAdsTxt}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2B302C] text-white text-xs font-semibold hover:bg-[#1E221F] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download ads.txt</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <input
              type="text"
              readOnly
              value={adsTxtPublicUrl}
              aria-label="URL ads.txt publik"
              className="flex-1 min-w-0 px-3.5 py-2 text-xs font-mono bg-white border border-[#C6DFD6] rounded-xl text-[#2B302C]"
            />
            <button
              type="button"
              onClick={() => void handleCopyAdsTxt('url', adsTxtPublicUrl)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#C6DFD6] text-xs font-semibold text-[#2B302C] hover:border-[#2B302C] transition-colors shrink-0"
            >
              {copiedAdsKey === 'url' ? <Check className="w-3.5 h-3.5 text-[#2F6A53]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAdsKey === 'url' ? 'Tersalin' : 'Salin Link'}</span>
            </button>
          </div>

          <TextareaField
            label="Isi Custom ads.txt (opsional)"
            rows={3}
            value={form.adsenseAdsTxt || ''}
            onChange={(e) => setForm({ ...form, adsenseAdsTxt: e.target.value })}
            placeholder={
              ADSENSE_PUB_ID_REGEX.test(trimmedPubId)
                ? `Kosongkan untuk otomatis memakai:\ngoogle.com, ${trimmedPubId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`
                : 'google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0'
            }
          />

          <div className="rounded-xl bg-white border border-[#C6DFD6] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#4C5E56]">Pratinjau isi /ads.txt</span>
              <button
                type="button"
                onClick={() => void handleCopyAdsTxt('content', effectiveAdsTxt)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2F6A53] hover:underline"
              >
                {copiedAdsKey === 'content' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedAdsKey === 'content' ? 'Isi Tersalin' : 'Salin Isi'}</span>
              </button>
            </div>
            <pre className="text-xs font-mono text-[#2B302C] whitespace-pre-wrap break-all leading-relaxed">
              {effectiveAdsTxt.trim()}
            </pre>
          </div>
        </div>

        {/* Slot IDs */}
        <div className="p-5 rounded-[18px] bg-[#F5F7F6] dark:bg-[#1C2421] border border-[#E5ECE9] dark:border-[#2A3732] space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">ID Unit Iklan (Ad Slot ID)</h3>
            <p className="text-xs text-[#5F6963] dark:text-[#B4C0B9] mt-0.5">
              Masukkan hanya angka Slot ID dari unit iklan responsif di dashboard AdSense Anda.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Slot Banner Atas (Beranda & Katalog)"
              value={form.adsenseSlotTop || ''}
              onChange={(e) => setForm({ ...form, adsenseSlotTop: e.target.value })}
              placeholder="1234567890"
            />
            <InputField
              label="Slot In-Feed (Produk, Layanan, Blog, Portfolio)"
              value={form.adsenseSlotInFeed || ''}
              onChange={(e) => setForm({ ...form, adsenseSlotInFeed: e.target.value })}
              placeholder="2345678901"
            />
            <InputField
              label="Slot Detail (Detail Produk, Layanan, Artikel)"
              value={form.adsenseSlotDetail || ''}
              onChange={(e) => setForm({ ...form, adsenseSlotDetail: e.target.value })}
              placeholder="3456789012"
            />
            <InputField
              label="Slot Bawah (Pre-Footer Global Semua Halaman)"
              value={form.adsenseSlotBottom || ''}
              onChange={(e) => setForm({ ...form, adsenseSlotBottom: e.target.value })}
              placeholder="4567890123"
            />
          </div>
          <div className="pt-3 border-t border-[#E5ECE9] dark:border-[#2A3732] space-y-3">
            <p className="text-xs font-semibold text-[#4F6B60] dark:text-[#9FD3C3]">
              Slot Khusus Halaman Artikel (kosongkan jika ingin memakai Slot Detail)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <InputField
                label="Atas Artikel"
                value={form.adsenseSlotArticleTop || ''}
                onChange={(e) => setForm({ ...form, adsenseSlotArticleTop: e.target.value })}
                placeholder="5678901234"
              />
              <InputField
                label="Tengah Artikel"
                value={form.adsenseSlotArticleMiddle || ''}
                onChange={(e) => setForm({ ...form, adsenseSlotArticleMiddle: e.target.value })}
                placeholder="6789012345"
              />
              <InputField
                label="Bawah Artikel"
                value={form.adsenseSlotArticleBottom || ''}
                onChange={(e) => setForm({ ...form, adsenseSlotArticleBottom: e.target.value })}
                placeholder="7890123456"
              />
              <InputField
                label="Sidebar Artikel (Sticky)"
                value={form.adsenseSlotArticleSidebar || ''}
                onChange={(e) => setForm({ ...form, adsenseSlotArticleSidebar: e.target.value })}
                placeholder="8901234567"
              />
            </div>
          </div>
        </div>

        {/* Fallback House Slot Customization */}
        <div className="p-5 rounded-[18px] bg-[#EAE1D5]/60 dark:bg-[#231F1A] border border-[#E0D4C3] dark:border-[#342D25] space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Tampilan Kartu Cadangan (Ruang Sponsor)</h3>
            <p className="text-xs text-[#5E5448] dark:text-[#C5B8A8] mt-0.5">
              Ditampilkan dengan gaya senada ketika AdSense belum aktif atau unit iklan sedang menunggu persetujuan.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Label Kecil Slot"
              value={form.adsenseSlotLabel || ''}
              onChange={(e) => setForm({ ...form, adsenseSlotLabel: e.target.value })}
              placeholder="Ruang Iklan"
            />
            <InputField
              label="Teks Tombol"
              value={form.adsenseFallbackCtaLabel || ''}
              onChange={(e) => setForm({ ...form, adsenseFallbackCtaLabel: e.target.value })}
              placeholder="Hubungi Kami"
            />
          </div>
          <InputField
            label="Headline Kartu Promosi"
            value={form.adsenseFallbackTitle || ''}
            onChange={(e) => setForm({ ...form, adsenseFallbackTitle: e.target.value })}
            placeholder="Tampilkan brand Anda di ruang promosi utama Sapalewa"
          />
          <InputField
            label="Link Tujuan Tombol"
            value={form.adsenseFallbackCtaLink || ''}
            onChange={(e) => setForm({ ...form, adsenseFallbackCtaLink: e.target.value })}
            placeholder="/kontak atau https://..."
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[#5F6963] dark:text-[#B4C0B9]">
            Sesuai kebijakan Google AdSense, iklan aktif otomatis dinonaktifkan di halaman Admin CMS.
          </p>
          <Button type="submit" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Pengaturan AdSense'}
          </Button>
        </div>
      </div>

      {/* Live Preview Section */}
      <div className="soft-card p-6 sm:p-8 space-y-5">
        <div>
          <h3 className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4]">Pratinjau Tampilan Slot Iklan</h3>
          <p className="text-xs text-[#5F6963] dark:text-[#B4C0B9] mt-0.5">
            Seluruh slot dirancang serasi dengan nuansa sage-mint, pasir hangat, dan putih bersih di seluruh halaman.
          </p>
        </div>
        <div className="space-y-4">
          <AdSlot slotKey="bottom" variant="banner" previewMode labelOverride={form.adsenseSlotLabel || 'Ruang Iklan'} />
          <AdSlot slotKey="infeed" variant="infeed" previewMode labelOverride={form.adsenseSlotLabel || 'Ruang Iklan'} />
          <AdSlot slotKey="detail" variant="detail" previewMode labelOverride={form.adsenseSlotLabel || 'Ruang Iklan'} />
          <AdSlot slotKey="top" variant="compact" previewMode labelOverride={form.adsenseSlotLabel || 'Ruang Iklan'} />
        </div>
      </div>
    </form>
  );
}

