import React, { useEffect, useState } from 'react';
import { useData } from '../../context/DataContext';
import { useRouter } from '../../context/RouterContext';
import { Button, Modal, SafeImage } from '../../components/ui/Primitives';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#806A99] mb-2">
          Creative Portfolio
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#303034]">
          Studi kasus dan karya pilihan
        </h1>
        <p className="text-[15px] text-[#85818A] mt-3 leading-relaxed">
          Kumpulan proyek branding, desain kemasan, UI/UX, dan sistem konten sosial media yang telah dikerjakan bersama klien Sapalewa.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 pb-6 mb-8 border-b-[3px] border-[#121212]">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 text-xs font-bold border-2 border-[#121212] transition-all whitespace-nowrap shrink-0 ${
              category === cat
                ? 'bg-[#121212] text-[#F7B85D] shadow-[3px_3px_0px_#6B4C9A]'
                : 'bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#EAE0F8]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveItem(item)}
            className="soft-card soft-card-hover overflow-hidden text-left group"
          >
            <div className="aspect-[16/10] bg-[#EAE0F8] border-b-2 border-[#121212] overflow-hidden">
              <SafeImage
                src={item.image}
                alt={item.title}
                className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6">
              <p className="text-xs text-[#85818A]">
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
              <h2 className="text-xl font-semibold text-[#303034] mt-1 group-hover:text-[#806A99] transition-colors">
                {item.title}
              </h2>
              {item.summary && <p className="text-sm text-[#85818A] mt-2 line-clamp-2">{item.summary}</p>}
              {item.impactMetric && (
                <p className="text-sm font-medium text-[#806A99] mt-3">{item.impactMetric}</p>
              )}
            </div>
          </button>
        ))}
      </div>

      <Modal
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem?.title || 'Detail Portfolio'}
        maxWidth="max-w-3xl"
      >
        {activeItem && (
          <div className="space-y-5">
            <div className="aspect-[16/10] overflow-hidden bg-[#EAE0F8] border-2 border-[#121212]">
              <SafeImage src={activeItem.image} alt={activeItem.title} className="w-full h-full" />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#52525B]">
              <span>{activeItem.category}</span>
              {activeItem.clientName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Klien: {activeItem.clientName}</span>
                </>
              )}
              {activeItem.year && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeItem.year}</span>
                </>
              )}
            </div>
            <p className="text-[15px] font-medium text-[#121212] leading-relaxed">{activeItem.summary}</p>
            {activeItem.impactMetric && (
              <div className="p-4 bg-[#FDE047] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] text-sm font-bold text-[#121212]">
                Dampak terukur: {activeItem.impactMetric}
              </div>
            )}
            <div className="pt-2 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setActiveItem(null)}>Tutup</Button>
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
