import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useRouter } from '../../context/RouterContext';
import { Button, Modal, SafeImage } from '../../components/ui/Primitives';
import type { PortfolioItem } from '../../types';

const CARD_SWATCHES = [
  'bg-[#FDBB4D]',
  'bg-[#84BD4F]',
  'bg-[#F18991]',
  'bg-[#8CC5E3]',
];

export function PortfolioPage() {
  const { portfolio } = useData();
  const { query, navigate } = useRouter();
  const [category, setCategory] = useState('Semua');
  const [activeItem, setActiveItem] = useState<PortfolioItem | null>(null);

  const categories = ['Semua', ...Array.from(new Set(portfolio.map((p) => p.category)))];
  const filtered = category === 'Semua' ? portfolio : portfolio.filter((p) => p.category === category);

  useEffect(() => {
    const slug = query.get('item');
    if (slug) {
      const found = portfolio.find((p) => p.slug === slug);
      if (found) setActiveItem(found);
    }
  }, [query, portfolio]);

  return (
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      {/* Sunny Yellow Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-6">
        <div className="sunny-hero-gradient rounded-[28px] p-7 sm:p-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/85 dark:text-[#FFD84D]">
              Creative Portfolio
            </p>
            <h1 className="font-display-playful text-3xl sm:text-5xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.02] -rotate-1 origin-left inline-block">
              Karya &amp; Studi Kasus
            </h1>
            <p className="font-script-accent text-2xl font-bold text-[#351F1A] dark:text-[#FFD84D]">
              Cerita nyata di balik setiap proyek pilihan
            </p>
            <p className="text-sm sm:text-[15px] text-[#351F1A]/80 dark:text-[#E5D5C8] leading-relaxed pt-1">
              Kumpulan proyek branding, desain kemasan, UI/UX, dan sistem konten sosial media yang telah dikerjakan bersama klien Sapalewa.
            </p>
          </div>
          <Button onClick={() => navigate('/layanan')}>
            <span>Mulai Project</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A] shadow-sm'
                  : 'bg-[#FAF4E6] dark:bg-[#241A17] text-[#6D554B] dark:text-[#D2C0B4] hover:bg-[#F2E8D5] dark:hover:bg-[#332520]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sunny Pastel Yellow Showcase Grid */}
        <div className="bg-[#FFE785] dark:bg-[#3A2B14] rounded-[28px] p-4 sm:p-7">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((item, idx) => {
              const swatch = CARD_SWATCHES[idx % CARD_SWATCHES.length];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="bg-white dark:bg-[#261B18] rounded-[22px] p-3 text-left group shadow-[0_12px_28px_-18px_rgba(53,31,26,0.24)] hover:-translate-y-1 transition-transform duration-200"
                >
                  <div className={`relative aspect-[16/10] rounded-[16px] overflow-hidden ${swatch} p-3`}>
                    <span className="absolute top-2.5 left-2.5 z-10 px-3 py-1 rounded-full bg-white text-[#351F1A] text-[11px] font-bold shadow-xs">
                      {item.category}
                    </span>
                    <div className="w-full h-full rounded-[12px] overflow-hidden shadow-[0_10px_22px_-10px_rgba(53,31,26,0.35)]">
                      <SafeImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    </div>
                  </div>
                  <div className="px-2 pt-4 pb-2">
                    <p className="text-xs font-bold text-[#6D554B] dark:text-[#D2C0B4]">
                      {item.clientName && <span>{item.clientName}</span>}
                      {item.clientName && item.year && <span className="mx-1.5" aria-hidden="true">·</span>}
                      {item.year && <span className="tabular-nums">{item.year}</span>}
                    </p>
                    <h2 className="text-xl font-bold text-[#351F1A] dark:text-[#FFF8EC] mt-1 group-hover:underline">
                      {item.title}
                    </h2>
                    {item.summary && (
                      <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4] mt-1.5 line-clamp-2">{item.summary}</p>
                    )}
                    {item.impactMetric && (
                      <span className="inline-block mt-3 px-3 py-1 rounded-full bg-[#E4F2EA] dark:bg-[#1F342A] text-xs font-bold text-[#285E45] dark:text-[#86EFAC]">
                        {item.impactMetric}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem?.title || 'Detail Portfolio'}
        maxWidth="max-w-3xl"
      >
        {activeItem && (
          <div className="space-y-5">
            <div className="rounded-[20px] bg-[#FDBB4D] p-3">
              <div className="aspect-[16/10] rounded-[14px] overflow-hidden shadow-md">
                <SafeImage src={activeItem.image} alt={activeItem.title} className="w-full h-full" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#6D554B] dark:text-[#D2C0B4]">
              <span className="px-3 py-1 rounded-full bg-[#FFE785] dark:bg-[#3D2F18] text-[#351F1A] dark:text-[#FFD84D]">
                {activeItem.category}
              </span>
              {activeItem.clientName && <span>Klien: {activeItem.clientName}</span>}
              {activeItem.year && <span className="tabular-nums">· {activeItem.year}</span>}
            </div>
            <p className="text-[15px] text-[#351F1A] dark:text-[#FFF8EC] leading-relaxed">{activeItem.summary}</p>
            {activeItem.impactMetric && (
              <div className="p-4 rounded-2xl bg-[#E4F2EA] dark:bg-[#1F342A] text-sm font-bold text-[#285E45] dark:text-[#86EFAC]">
                Dampak terukur: {activeItem.impactMetric}
              </div>
            )}
            <div className="pt-2 flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setActiveItem(null)}>Tutup</Button>
              <Button
                onClick={() => {
                  setActiveItem(null);
                  navigate('/layanan');
                }}
              >
                Pesan Project Serupa
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
