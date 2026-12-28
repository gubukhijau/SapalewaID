import React, { useEffect, useRef } from 'react';
import { ArrowRight, Megaphone } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { Link, useRouter } from '../../context/RouterContext';

export const ADSENSE_PUB_ID_REGEX = /^ca-pub-[0-9]{8,24}$/;
export const ADSENSE_SLOT_ID_REGEX = /^[0-9]{4,30}$/;

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

export type AdSlotKey =
  | 'top'
  | 'infeed'
  | 'detail'
  | 'bottom'
  | 'articleTop'
  | 'articleMiddle'
  | 'articleBottom'
  | 'articleSidebar';
export type AdSlotVariant = 'banner' | 'infeed' | 'detail' | 'compact' | 'sidebar';

function safeAdHref(raw?: string): string {
  const val = (raw || '').trim();
  if (!val) return '/kontak';
  if (val.startsWith('https://') || val.startsWith('http://')) return val;
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  return '/kontak';
}

export function AdSenseLoader() {
  const { siteSettings } = useData();
  const { path } = useRouter();
  const cleanPath = path.replace(/\/+$/, '') || '/';
  const isAdminRoute = cleanPath === '/admin' || cleanPath.startsWith('/admin/');

  const pubId = (siteSettings.adsensePublisherId || '').trim();
  const enabled = Boolean(siteSettings.adsenseEnabled) && ADSENSE_PUB_ID_REGEX.test(pubId);

  useEffect(() => {
    if (!enabled || isAdminRoute || typeof document === 'undefined') return;
    const scriptId = 'sapalewa-adsense-script';
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.pubId === pubId) return;
      existing.remove();
    }
    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.pubId = pubId;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
    document.head.appendChild(script);
  }, [enabled, pubId, isAdminRoute]);

  return null;
}

interface AdSlotProps {
  slotKey: AdSlotKey;
  variant?: AdSlotVariant;
  className?: string;
  previewMode?: boolean;
  labelOverride?: string;
}

const SLOT_SIZE_HINT: Record<AdSlotVariant, string> = {
  banner: '970 × 90 / Responsif',
  infeed: 'In-Feed / Responsif',
  detail: '728 × 90 / Responsif',
  compact: 'Banner Ringkas / Responsif',
  sidebar: '300 × 250 / Responsif',
};

export function AdSlot({
  slotKey,
  variant = 'banner',
  className = '',
  previewMode = false,
  labelOverride,
}: AdSlotProps) {
  const { siteSettings } = useData();
  const { path } = useRouter();
  const insRef = useRef<HTMLModElement | null>(null);
  const pushedRef = useRef<string>('');

  const cleanPath = path.replace(/\/+$/, '') || '/';
  const isAdminRoute = cleanPath === '/admin' || cleanPath.startsWith('/admin/');

  const pubId = (siteSettings.adsensePublisherId || '').trim();
  const detailFallback = (siteSettings.adsenseSlotDetail || '').trim();
  const slotMap: Record<AdSlotKey, string> = {
    top: (siteSettings.adsenseSlotTop || '').trim(),
    infeed: (siteSettings.adsenseSlotInFeed || '').trim(),
    detail: detailFallback,
    bottom: (siteSettings.adsenseSlotBottom || '').trim(),
    articleTop: (siteSettings.adsenseSlotArticleTop || '').trim() || detailFallback,
    articleMiddle: (siteSettings.adsenseSlotArticleMiddle || '').trim() || detailFallback,
    articleBottom: (siteSettings.adsenseSlotArticleBottom || '').trim() || detailFallback,
    articleSidebar: (siteSettings.adsenseSlotArticleSidebar || '').trim() || detailFallback,
  };
  const slotId = slotMap[slotKey];

  const isLiveAd =
    !previewMode &&
    !isAdminRoute &&
    Boolean(siteSettings.adsenseEnabled) &&
    ADSENSE_PUB_ID_REGEX.test(pubId) &&
    ADSENSE_SLOT_ID_REGEX.test(slotId);

  const showPlaceholder =
    previewMode ||
    siteSettings.adsenseShowPlaceholders !== false;

  useEffect(() => {
    if (!isLiveAd) return;
    const key = `${pubId}:${slotId}:${cleanPath}`;
    if (pushedRef.current === key) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = key;
    } catch {
      // Ignore AdSense runtime push errors (e.g., ad blockers)
    }
  }, [isLiveAd, pubId, slotId, cleanPath]);

  if (!isLiveAd && !showPlaceholder) {
    return null;
  }

  const label = labelOverride || (siteSettings.adsenseSlotLabel || 'Ruang Iklan').trim() || 'Ruang Iklan';
  const fallbackTitle =
    (siteSettings.adsenseFallbackTitle || 'Tampilkan brand Anda di ruang promosi utama Sapalewa').trim();
  const fallbackCta = (siteSettings.adsenseFallbackCtaLabel || 'Hubungi Kami').trim() || 'Hubungi Kami';
  const fallbackHref = safeAdHref(siteSettings.adsenseFallbackCtaLink);
  const isExternal = fallbackHref.startsWith('https://') || fallbackHref.startsWith('http://');

  const ctaContent = (
    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2B302C] dark:bg-[#CFE7E0] text-white dark:text-[#171E1B] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0">
      <span>{fallbackCta}</span>
      <ArrowRight className="w-3.5 h-3.5" />
    </span>
  );

  const renderAction = () =>
    isExternal ? (
      <a href={fallbackHref} target="_blank" rel="noopener noreferrer" className="shrink-0">
        {ctaContent}
      </a>
    ) : (
      <Link to={fallbackHref} className="shrink-0">
        {ctaContent}
      </Link>
    );

  // Live Google AdSense frame styled cleanly to match the reference palette
  if (isLiveAd) {
    return (
      <aside
        aria-label={label}
        className={`rounded-[18px] bg-[#F5F7F6] dark:bg-[#171E1B] border border-[#E5ECE9] dark:border-[#26322D] p-3 sm:p-4 overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="text-[10px] font-semibold tracking-wider uppercase text-[#6B7670] dark:text-[#8E9F96]">
            {label}
          </span>
          <span className="text-[10px] text-[#7C8780] dark:text-[#6E8077]">Google AdSense</span>
        </div>
        <div className={`rounded-[12px] overflow-hidden bg-white dark:bg-[#131916] ${variant === 'sidebar' ? 'min-h-[250px]' : 'min-h-[90px]'} flex items-center justify-center`}>
          <ins
            ref={insRef}
            className="adsbygoogle block w-full"
            style={{ display: 'block' }}
            data-ad-client={pubId}
            data-ad-slot={slotId}
            data-ad-format={variant === 'infeed' ? 'fluid' : variant === 'sidebar' ? 'rectangle' : 'auto'}
            data-full-width-responsive="true"
          />
        </div>
      </aside>
    );
  }

  // Reference-styled organic sage-mint & warm sand ad slot placeholder / house sponsor card
  if (variant === 'compact') {
    return (
      <aside
        aria-label={label}
        className={`rounded-[16px] bg-[#F0E8DE] dark:bg-[#221E19] border border-[#E3D8C8] dark:border-[#342D25] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-full bg-white dark:bg-[#171E1B] text-[#2F6A53] dark:text-[#A8DACB] border border-[#E5ECE9] dark:border-[#2C3A34] flex items-center justify-center shrink-0">
            <Megaphone className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5E5448] dark:text-[#C5B8A8]">
              {label} · {SLOT_SIZE_HINT[variant]}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#2B302C] dark:text-[#F2F6F4] truncate mt-0.5">
              {fallbackTitle}
            </p>
          </div>
        </div>
        {renderAction()}
      </aside>
    );
  }

  if (variant === 'infeed') {
    return (
      <aside
        aria-label={label}
        className={`rounded-[18px] overflow-hidden border border-[#DCE7E2] dark:border-[#263630] bg-white dark:bg-[#171E1B] p-2.5 sm:p-3 ${className}`}
      >
        <div className="rounded-[12px] bg-[#DCEEE8] dark:bg-[#1D2E28] px-5 py-5 sm:px-7 sm:py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#3C564B] dark:text-[#A8DACB]">
              <Megaphone className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
              <span className="opacity-50">·</span>
              <span className="font-normal">{SLOT_SIZE_HINT[variant]}</span>
            </div>
            <p className="text-base sm:text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4] leading-snug">
              {fallbackTitle}
            </p>
          </div>
          {renderAction()}
        </div>
      </aside>
    );
  }

  if (variant === 'detail') {
    return (
      <aside
        aria-label={label}
        className={`rounded-[18px] overflow-hidden border border-[#E5ECE9] dark:border-[#28332E] bg-[#F5F7F6] dark:bg-[#171E1B] p-2.5 sm:p-3 ${className}`}
      >
        <div className="rounded-[12px] bg-white dark:bg-[#131916] border border-[#E8EEEA] dark:border-[#24302B] px-5 py-5 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-10 h-10 rounded-full bg-[#CFE7E0] dark:bg-[#1F332B] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5C6660] dark:text-[#9CB0A6]">
                {label} · {SLOT_SIZE_HINT[variant]}
              </p>
              <p className="text-sm sm:text-base font-bold text-[#2B302C] dark:text-[#F2F6F4] leading-snug mt-0.5">
                {fallbackTitle}
              </p>
            </div>
          </div>
          {renderAction()}
        </div>
      </aside>
    );
  }

  if (variant === 'sidebar') {
    return (
      <aside
        aria-label={label}
        className={`rounded-[20px] sunny-hero-gradient border border-[#DCE7E2] dark:border-[#24322C] p-3 ${className}`}
      >
        <div className="rounded-[14px] bg-white/95 dark:bg-[#171E1B]/95 border border-[#E5ECE9] dark:border-[#28332E] p-5 flex flex-col items-center text-center gap-3.5 min-h-[236px] justify-center">
          <span className="w-12 h-12 rounded-full bg-[#CFE7E0] dark:bg-[#1E312A] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center">
            <Megaphone className="w-5 h-5" />
          </span>
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#42574D] dark:text-[#A8DACB]">
              {label} · {SLOT_SIZE_HINT[variant]}
            </p>
            <p className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] leading-snug">
              {fallbackTitle}
            </p>
          </div>
          {renderAction()}
        </div>
      </aside>
    );
  }

  // Default 'banner' — signature split sage-mint & warm sand card matching the reference hero rhythm
  return (
    <aside
      aria-label={label}
      className={`rounded-[20px] sunny-hero-gradient border border-[#DCE7E2] dark:border-[#24322C] p-3 ${className}`}
    >
      <div className="rounded-[14px] bg-white/90 dark:bg-[#171E1B]/90 backdrop-blur-sm border border-[#E5ECE9] dark:border-[#28332E] px-5 py-5 sm:px-8 sm:py-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          <span className="w-12 h-12 rounded-2xl bg-[#CFE7E0] dark:bg-[#1E312A] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5" />
          </span>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#42574D] dark:text-[#A8DACB]">
              <span>{label}</span>
              <span className="opacity-45">·</span>
              <span className="font-normal text-[#5C6660] dark:text-[#9CB0A6]">{SLOT_SIZE_HINT[variant]}</span>
            </div>
            <p className="text-base sm:text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4] leading-snug">
              {fallbackTitle}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {renderAction()}
        </div>
      </div>
    </aside>
  );
}
