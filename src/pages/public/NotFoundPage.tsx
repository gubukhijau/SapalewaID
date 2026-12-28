import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  FileText,
  Home,
  Layers,
  Mail,
  Search,
  ShoppingBag,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { Button } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';

const QUICK_LINKS = [
  {
    title: 'Produk Digital',
    description: 'Template, UI kit, dan aset kreatif siap pakai.',
    href: '/produk',
    icon: ShoppingBag,
    surface: 'bg-[#F0E8DE] dark:bg-[#23201B] border-[#E5DDD2] dark:border-[#322E27]',
  },
  {
    title: 'Layanan Desain',
    description: 'Branding, website, dan materi kampanye khusus.',
    href: '/layanan',
    icon: Layers,
    surface: 'bg-[#CFE7E0] dark:bg-[#1B2B25] border-[#BEDCD3] dark:border-[#263C34]',
  },
  {
    title: 'Artikel & Insight',
    description: 'Panduan desain, strategi brand, dan bisnis digital.',
    href: '/blog',
    icon: FileText,
    surface: 'bg-[#F5F7F6] dark:bg-[#171E1B] border-[#E5EBE7] dark:border-[#28332E]',
  },
  {
    title: 'Hubungi Kami',
    description: 'Tanyakan tautan yang Anda cari ke tim studio.',
    href: '/kontak',
    icon: Mail,
    surface: 'bg-[#EAE1D5] dark:bg-[#1E1C18] border-[#DFD4C6] dark:border-[#302C25]',
  },
] as const;

export function NotFoundPage() {
  const { path, navigate } = useRouter();
  const { siteSettings } = useData();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const prevTitle = document.title;
    const brand = (siteSettings.brandName || 'SAPALEWA').trim();
    document.title = `404 — Halaman Tidak Ditemukan | ${brand}.ID`;
    return () => {
      document.title = prevTitle;
    };
  }, [siteSettings.brandName]);

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/');
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (q) {
      navigate(`/produk?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/produk');
    }
  };

  const displayPath = path || '/';

  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">
              <span>Kode 404</span>
              <span aria-hidden="true">·</span>
              <span>Halaman tidak ditemukan</span>
            </div>

            <h1 className="font-display-playful text-3xl sm:text-5xl text-[#2B302C] dark:text-[#F2F6F4] leading-[1.12] [text-wrap:balance]">
              Halaman yang Anda cari tidak tersedia
            </h1>

            <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed max-w-xl">
              Alamat{' '}
              <code className="font-mono text-[13px] font-medium text-[#2B302C] dark:text-[#E5EFEA] bg-white/80 dark:bg-[#19201D] px-2 py-0.5 rounded-md border border-[#DCE5E0] dark:border-[#2B3933] break-all">
                {displayPath}
              </code>{' '}
              mungkin sudah dipindahkan, dihapus, atau ada salah ketik pada tautan.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" onClick={() => navigate('/')}>
                <Home className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">Kembali ke Beranda</span>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="bg-white/90 dark:bg-[#19201D]"
                onClick={handleBack}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">Halaman Sebelumnya</span>
              </Button>
            </div>

            <form
              onSubmit={handleSearch}
              className="pt-2 max-w-md flex flex-col sm:flex-row gap-2.5"
              role="search"
              aria-label="Cari produk digital"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#6B7871] dark:text-[#8CA097] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari template, UI kit, atau aset..."
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-white dark:bg-[#19201D] border border-[#D7E2DC] dark:border-[#2B3933] text-sm text-[#2B302C] dark:text-[#F2F6F4] placeholder:text-[#78857E] dark:placeholder:text-[#7A8E85] focus:outline-none focus:ring-2 focus:ring-[#2B302C]/20 dark:focus:ring-[#A8DACB]/30 transition-shadow"
                />
              </div>
              <Button type="submit" variant="secondary" className="h-11 px-5 shrink-0">
                <span className="whitespace-nowrap">Cari Produk</span>
              </Button>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] rounded-[22px] p-6 sm:p-8 shadow-[0_14px_34px_-22px_rgba(43,48,44,0.22)]">
              <div className="rounded-[14px] bg-[#F5F7F6] dark:bg-[#141A17] border border-[#E8EEEA] dark:border-[#24302B] p-6 sm:p-8 flex flex-col items-center text-center gap-5">
                <svg
                  viewBox="0 0 260 150"
                  className="w-full max-w-[260px] h-auto"
                  role="img"
                  aria-label="Ilustrasi peta halaman tidak ditemukan"
                >
                  <rect
                    x="18"
                    y="16"
                    width="224"
                    height="118"
                    rx="16"
                    className="fill-[#EAE1D5] dark:fill-[#24211C]"
                  />
                  <path
                    d="M18 82 Q78 58 130 88 T242 66 L242 118 Q242 134 226 134 L34 134 Q18 134 18 118 Z"
                    className="fill-[#CFE7E0] dark:fill-[#1D3029]"
                  />
                  <path
                    d="M52 106 C76 74, 108 118, 134 86 C158 56, 178 48, 198 48"
                    fill="none"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    className="stroke-[#42574D] dark:stroke-[#A8DACB]"
                  />
                  <circle
                    cx="52"
                    cy="106"
                    r="6"
                    className="fill-white dark:fill-[#19201D] stroke-[#2B302C] dark:stroke-[#A8DACB]"
                    strokeWidth="2.5"
                  />
                  <g transform="translate(198 48)">
                    <circle
                      r="11"
                      className="fill-[#2B302C] dark:fill-[#A8DACB]"
                    />
                    <path
                      d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      className="stroke-white dark:stroke-[#111614]"
                    />
                  </g>
                  <rect
                    x="36"
                    y="30"
                    width="64"
                    height="8"
                    rx="4"
                    className="fill-white/80 dark:fill-[#33423C]"
                  />
                  <rect
                    x="36"
                    y="44"
                    width="42"
                    height="8"
                    rx="4"
                    className="fill-white/60 dark:fill-[#2A3732]"
                  />
                </svg>

                <div className="space-y-1.5">
                  <div className="font-display-playful text-5xl sm:text-6xl font-bold tracking-tight tabular-nums text-[#2B302C] dark:text-[#F2F6F4] leading-none">
                    404
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6660] dark:text-[#9CB0A7]">
                    <Compass className="w-3.5 h-3.5 shrink-0" />
                    <span>Rute tujuan tidak terdaftar</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">
              Jelajahi Halaman Populer
            </h2>
            <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC]">
              Lanjutkan kunjungan Anda melalui beberapa menu utama berikut.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.href}
                type="button"
                onClick={() => navigate(item.href)}
                className={`group text-left p-6 rounded-[18px] border transition-transform duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-5 cursor-pointer ${item.surface}`}
              >
                <div className="space-y-3">
                  <span className="w-10 h-10 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
                    <Icon className="w-4.5 h-4.5" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] whitespace-nowrap">
                  <span>Buka halaman</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-4">
          <AdSlot slotKey="detail" variant="compact" />
        </div>
      </section>
    </div>
  );
}
