import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useRouter } from '../../context/RouterContext';
import { Button, Modal, SafeImage } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';
import type { PortfolioItem } from '../../types';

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
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">Creative Portfolio</p>
            <h1 className="font-display-playful text-3xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4]">
              Karya &amp; Studi Kasus
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
              Kumpulan proyek branding, desain kemasan, UI/UX, dan sistem konten sosial media yang telah dikerjakan bersama klien Sapalewa.
            </p>
          </div>
          <Button onClick={() => navigate('/layanan')}>
            <span>Mulai Project</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#E5EBE7] dark:border-[#28332E]">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#2B302C] text-white dark:bg-[#A8DACB] dark:text-[#111614]'
                  : 'bg-[#F0F5F2] dark:bg-[#1C2622] text-[#5C6660] dark:text-[#B4C2BC] hover:bg-[#E1ECE6] dark:hover:bg-[#25322D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="bg-[#EAE1D5] dark:bg-[#1E1C18] rounded-[20px] p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className="bg-white dark:bg-[#19201D] border border-[#E6ECE8] dark:border-[#28332E] rounded-[16px] overflow-hidden text-left group hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-16px_rgba(43,48,44,0.22)] transition-all duration-200"
              >
                <div className="aspect-[16/10] bg-[#F5F7F6] dark:bg-[#222B27] overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC]">
                    <span>{item.category}</span>
                    {item.clientName && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{item.clientName}</span>
                      </>
                    )}
                    {item.year && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.year}</span>
                      </>
                    )}
                  </p>
                  <h2 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4] mt-1 group-hover:underline">
                    {item.title}
                  </h2>
                  {item.summary && (
                    <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC] mt-1.5 line-clamp-2">{item.summary}</p>
                  )}
                  {item.impactMetric && (
                    <p className="text-xs font-semibold text-[#2F6B57] dark:text-[#A8DACB] mt-3">
                      {item.impactMetric}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        <AdSlot slotKey="infeed" variant="infeed" />
      </div>

      <Modal
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem?.title || 'Detail Portfolio'}
        maxWidth="max-w-3xl"
      >
        {activeItem && (
          <div className="space-y-5">
            <div className="rounded-[14px] overflow-hidden bg-[#F0E8DE] dark:bg-[#24211C] aspect-[16/10]">
              <SafeImage src={activeItem.image} alt={activeItem.title} className="w-full h-full" />
            </div>
            <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC]">
              <span>{activeItem.category}</span>
              {activeItem.clientName && <span> · Klien: {activeItem.clientName}</span>}
              {activeItem.year && <span className="tabular-nums"> · {activeItem.year}</span>}
            </p>
            <p className="text-[15px] text-[#2B302C] dark:text-[#F2F6F4] leading-relaxed">{activeItem.summary}</p>
            {activeItem.impactMetric && (
              <div className="p-4 rounded-xl bg-[#CFE7E0] dark:bg-[#1E312A] text-sm font-semibold text-[#2B302C] dark:text-[#E2EFE9]">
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
