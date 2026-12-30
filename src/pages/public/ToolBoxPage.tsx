import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Receipt,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useRouter } from '../../context/RouterContext';
import { useToast } from '../../context/ToastContext';
import { safeHref } from '../../lib/utils';
import { Button, EmptyState, SkeletonCard } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';
import type { ToolboxIconKey, ToolboxStatus } from '../../types';

export function renderToolboxIcon(iconKey?: ToolboxIconKey, className = 'w-5 h-5') {
  switch (iconKey) {
    case 'calculator':
      return <Calculator className={className} />;
    case 'receipt':
      return <Receipt className={className} />;
    case 'file':
      return <FileText className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'chart':
      return <BarChart3 className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    default:
      return <Wrench className={className} />;
  }
}

export const TOOLBOX_STATUS_META: Record<ToolboxStatus, { label: string; className: string }> = {
  active: { label: 'Tersedia', className: 'text-[#2F6A53] dark:text-[#9FD3C3]' },
  beta: { label: 'Beta', className: 'text-[#9A6B2F] dark:text-[#E8C088]' },
  coming_soon: { label: 'Segera Hadir', className: 'text-[#6A756F] dark:text-[#9CB0A7]' },
};

const CARD_SURFACES = [
  'bg-[#F0E8DE] dark:bg-[#23201B] border-[#E5DDD2] dark:border-[#322E27]',
  'bg-[#CFE7E0] dark:bg-[#1B2B25] border-[#BEDCD3] dark:border-[#263C34]',
  'bg-[#F5F7F6] dark:bg-[#171E1B] border-[#E5EBE7] dark:border-[#28332E]',
] as const;

export function ToolBoxPage() {
  const { toolboxItems, loading } = useData();
  const { navigate } = useRouter();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(
    () => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('category') || 'all' : 'all'),
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(toolboxItems.map((item) => item.category).filter(Boolean)));
    return unique;
  }, [toolboxItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return toolboxItems.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subdomain.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.shortDescription || '').toLowerCase().includes(q)
      );
    });
  }, [toolboxItems, category, search]);

  const activeCount = toolboxItems.filter((i) => i.status === 'active' || i.status === 'beta').length;

  const handleCopy = async (id: string, targetUrl: string) => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedId(id);
      showToast('Tautan tool berhasil disalin.', 'success');
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      showToast('Gagal menyalin tautan.', 'error');
    }
  };

  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      {/* Hero */}
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">
              <span>Ekosistem Subdomain</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeCount} layanan aktif</span>
            </div>
            <h1 className="font-display-playful text-3xl sm:text-5xl text-[#2B302C] dark:text-[#F2F6F4] leading-[1.12] [text-wrap:balance]">
              Tool Box
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed max-w-2xl">
              Kumpulan aplikasi web praktis berbasis subdomain Sapalewa untuk membantu kebutuhan kerja harian pelanggan—mulai dari perhitungan RAB, pembuatan invoice, hingga tool bisnis lainnya yang terus bertambah.
            </p>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <div className="bg-white/90 dark:bg-[#19201D] border border-[#DCE7E2] dark:border-[#28332E] rounded-[20px] p-5 w-full max-w-xs space-y-3 shadow-[0_14px_34px_-22px_rgba(43,48,44,0.2)]">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-[#CFE7E0] dark:bg-[#243931] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
                  <Wrench className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Akses Langsung</p>
                  <p className="text-xs text-[#5C6660] dark:text-[#9CB0A7]">Satu ekosistem, banyak tool</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#E5ECE9] dark:border-[#28332E] space-y-1.5 text-xs font-mono text-[#42574D] dark:text-[#C4D1CB]">
                {toolboxItems.slice(0, 3).map((item) => (
                  <div key={item.id} className="truncate">
                    {item.subdomain}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* Toolbar: Search + Category filter buttons */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Filter kategori Tool Box">
            <button
              type="button"
              role="tab"
              aria-selected={category === 'all'}
              onClick={() => setCategory('all')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === 'all'
                  ? 'bg-[#2B302C] text-white dark:bg-[#CFE7E0] dark:text-[#1D241F]'
                  : 'bg-[#F5F7F6] dark:bg-[#19201D] text-[#4C5A53] dark:text-[#B4C2BC] hover:bg-[#E7EFEC] dark:hover:bg-[#222D28]'
              }`}
            >
              Semua Tool
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#2B302C] text-white dark:bg-[#CFE7E0] dark:text-[#1D241F]'
                    : 'bg-[#F5F7F6] dark:bg-[#19201D] text-[#4C5A53] dark:text-[#B4C2BC] hover:bg-[#E7EFEC] dark:hover:bg-[#222D28]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#6B7871] dark:text-[#8CA097] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari tool atau subdomain..."
              aria-label="Cari tool atau subdomain"
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#F5F7F6] dark:bg-[#19201D] border border-[#DCE5E0] dark:border-[#2B3933] text-sm text-[#2B302C] dark:text-[#F2F6F4] placeholder:text-[#78857E] dark:placeholder:text-[#7A8E85] focus:outline-none focus:ring-2 focus:ring-[#2B302C]/20 dark:focus:ring-[#A8DACB]/30"
            />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Wrench className="w-6 h-6" />}
            title="Tool tidak ditemukan"
            description="Coba ubah kata kunci pencarian atau pilih kategori lain."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setCategory('all');
                }}
              >
                Reset Pencarian
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, idx) => {
              const validUrl = safeHref(item.url);
              const canOpen = Boolean(validUrl) && item.status !== 'coming_soon';
              const statusMeta = TOOLBOX_STATUS_META[item.status] || TOOLBOX_STATUS_META.active;
              const surface = CARD_SURFACES[idx % CARD_SURFACES.length];

              return (
                <article
                  key={item.id}
                  className={`rounded-[20px] border p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5 ${surface}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <span className="w-11 h-11 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
                        {renderToolboxIcon(item.iconKey, 'w-5 h-5')}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs font-semibold pt-1 whitespace-nowrap">
                        <span className={statusMeta.className}>{statusMeta.label}</span>
                        {item.featured && (
                          <>
                            <span aria-hidden="true" className="text-[#8A948E]">·</span>
                            <span className="text-[#2B302C] dark:text-[#F2F6F4]">Unggulan</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-[#5C6660] dark:text-[#9CB0A7]">
                        {item.category}
                      </p>
                      <h2 className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4] leading-snug">
                        {item.name}
                      </h2>
                      <p className="font-mono text-xs font-semibold text-[#3B5449] dark:text-[#A8DACB] break-all">
                        {item.subdomain}
                      </p>
                    </div>

                    {item.shortDescription && (
                      <p className="text-sm text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
                        {item.shortDescription}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#2B302C]/10 dark:border-[#F2F6F4]/10">
                    {canOpen && validUrl ? (
                      <>
                        <a
                          href={validUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 flex-1 px-4 py-2.5 rounded-full bg-[#2B302C] text-white dark:bg-[#CFE7E0] dark:text-[#1D241F] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                        >
                          <span>Buka Tool</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, validUrl)}
                          aria-label={`Salin tautan ${item.name}`}
                          className="w-10 h-10 rounded-full bg-white dark:bg-[#19201D] border border-[#DCE5E0] dark:border-[#2C3A34] text-[#2B302C] dark:text-[#E5EFEA] flex items-center justify-center hover:bg-[#F5F7F6] dark:hover:bg-[#222D28] transition-colors shrink-0 cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-4 h-4 text-[#2F6A53] dark:text-[#9FD3C3]" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate('/kontak')}
                        className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-full bg-white dark:bg-[#19201D] border border-[#DCE5E0] dark:border-[#2C3A34] text-xs font-semibold text-[#2B302C] dark:text-[#F2F6F4] hover:bg-[#F5F7F6] dark:hover:bg-[#222D28] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Request Akses / Info</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Request Custom Tool CTA */}
        <div className="bg-[#EAE1D5] dark:bg-[#1E1C18] rounded-[20px] p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-semibold text-[#5C6660] dark:text-[#A8DACB]">
              Punya ide tool untuk tim atau pelanggan Anda?
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">
              Ajukan Pembuatan Tool Baru di Ekosistem Sapalewa
            </h2>
          </div>
          <Button className="shrink-0" onClick={() => navigate('/kontak')}>
            <span>Hubungi Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        <AdSlot slotKey="detail" variant="compact" />
      </div>
    </div>
  );
}
