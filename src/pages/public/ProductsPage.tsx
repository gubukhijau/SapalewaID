import React, { useMemo, useState } from 'react';
import { PackageOpen, Plus, Search } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatIDR } from '../../lib/utils';
import { Button, EmptyState, SafeImage, SkeletonCard } from '../../components/ui/Primitives';

const PAGE_SIZE = 8;

const CARD_SWATCHES = [
  'bg-[#FDBB4D]',
  'bg-[#84BD4F]',
  'bg-[#F18991]',
  'bg-[#8CC5E3]',
];

export function ProductsPage({ initialCategory }: { initialCategory?: string }) {
  const { products, productCategories, loading } = useData();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const { query, navigate } = useRouter();

  const [search, setSearch] = useState(query.get('q') || '');
  const [category, setCategory] = useState(initialCategory || 'all');
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'bestseller' | 'price-asc' | 'price-desc'>('featured');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => p.active);
    if (category !== 'all') {
      list = list.filter((p) => p.categorySlug === category);
    }
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.shortDescription || '').toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q),
      );
    }
    const effective = (p: typeof products[number]) =>
      typeof p.discountPrice === 'number' && p.discountPrice > 0 && p.discountPrice < p.price
        ? p.discountPrice
        : p.price;

    switch (sortBy) {
      case 'price-asc':
        list = [...list].sort((a, b) => effective(a) - effective(b));
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => effective(b) - effective(a));
        break;
      case 'bestseller':
        list = [...list].sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));
        break;
      case 'featured':
        list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
      default:
        break;
    }
    return list;
  }, [products, category, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-[#6D554B] dark:text-[#FFD84D] mb-1.5">
          Digital Products Marketplace
        </p>
        <h1 className="font-display-playful text-3xl sm:text-5xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block">
          Semua Produk Digital
        </h1>
        <p className="text-[15px] text-[#6D554B] dark:text-[#D2C0B4] mt-3 leading-relaxed">
          Pilih template desain, UI kit, aset grafis, dan e-book siap pakai. File otomatis tersedia di dashboard begitu pembayaran terverifikasi.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#EFE6D5] dark:border-[#3D2C26]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setPage(1);
            }}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
              category === 'all'
                ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A]'
                : 'bg-[#FAF4E6] text-[#6D554B] hover:bg-[#F2E6CE] dark:bg-[#2E211D] dark:text-[#D2C0B4] dark:hover:bg-[#3B2B25]'
            }`}
          >
            Semua
          </button>
          {productCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.slug);
                setPage(1);
              }}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
                category === cat.slug
                  ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A]'
                  : 'bg-[#FAF4E6] text-[#6D554B] hover:bg-[#F2E6CE] dark:bg-[#2E211D] dark:text-[#D2C0B4] dark:hover:bg-[#3B2B25]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6D554B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari produk..."
              className="w-full sm:w-56 pl-9 pr-3.5 py-2 text-sm rounded-full bg-[#FFFBF2] dark:bg-[#241916] border-[1.5px] border-[#E9DFC9] dark:border-[#46322B] text-[#351F1A] dark:text-[#FFF8EC]"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Urutkan produk"
            className="px-4 py-2 text-sm font-semibold rounded-full bg-[#FFFBF2] dark:bg-[#241916] border-[1.5px] border-[#E9DFC9] dark:border-[#46322B] text-[#351F1A] dark:text-[#FFF8EC]"
          >
            <option value="featured">Unggulan</option>
            <option value="newest">Terbaru</option>
            <option value="bestseller">Terlaris</option>
            <option value="price-asc">Harga Terendah</option>
            <option value="price-desc">Harga Tertinggi</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-[#FFE785] dark:bg-[#3A2B14] rounded-[28px] p-4 sm:p-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      ) : pageItems.length === 0 ? (
        <EmptyState
          icon={<PackageOpen className="w-6 h-6" />}
          title="Produk belum ditemukan"
          description="Coba ubah kata kunci pencarian atau pilih kategori lain."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setCategory('all');
              }}
            >
              Reset Filter
            </Button>
          }
        />
      ) : (
        <div className="bg-[#FFE785] dark:bg-[#3A2B14] rounded-[28px] p-3.5 sm:p-6 lg:p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {pageItems.map((product, idx) => {
              const hasDiscount =
                typeof product.discountPrice === 'number' &&
                product.discountPrice > 0 &&
                product.discountPrice < product.price;
              const finalPrice = hasDiscount ? product.discountPrice! : product.price;
              const swatchBg = CARD_SWATCHES[idx % CARD_SWATCHES.length];
              const badgeText = product.promoLabel || (idx % 2 === 0 ? 'Best seller' : 'New');
              return (
                <article
                  key={product.id}
                  className="bg-white dark:bg-[#261B18] rounded-[18px] p-2 sm:p-2.5 flex flex-col shadow-[0_10px_24px_-16px_rgba(53,31,26,0.22)] hover:-translate-y-1 transition-transform duration-200"
                >
                  <Link
                    to={`/produk/${product.slug}`}
                    className={`relative block aspect-[4/3] rounded-[14px] overflow-hidden ${swatchBg} p-2 sm:p-3`}
                  >
                    <span className="absolute top-2 left-2 z-10 px-2.5 py-0.5 rounded-full bg-white text-[#351F1A] text-[10px] sm:text-[11px] font-bold shadow-xs">
                      {badgeText}
                    </span>
                    <div className="w-full h-full rounded-[10px] overflow-hidden shadow-[0_8px_18px_-8px_rgba(53,31,26,0.35)]">
                      <SafeImage
                        src={product.thumbnail}
                        alt={product.name}
                        className="w-full h-full transition-transform duration-300 hover:scale-[1.05]"
                      />
                    </div>
                  </Link>

                  <div className="px-1 pt-2.5 pb-1 flex-1 flex flex-col">
                    <Link
                      to={`/produk/${product.slug}`}
                      className="text-sm sm:text-[15px] font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:underline line-clamp-1 leading-snug"
                    >
                      {product.name}
                    </Link>
                    <p className="text-[11px] sm:text-xs text-[#6D554B] dark:text-[#D2C0B4] mt-0.5 line-clamp-1">
                      {product.categoryName}
                    </p>
                    <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0 font-mono tabular-nums">
                        <span className="block text-xs sm:text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] whitespace-nowrap">
                          {formatIDR(finalPrice)}
                        </span>
                        {hasDiscount && (
                          <span className="block text-[10px] text-[#8E7569] line-through whitespace-nowrap">
                            {formatIDR(product.price)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            addItem(product);
                            openCart();
                            showToast(`${product.name} ditambahkan ke keranjang.`, 'success');
                          }}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] text-[11px] font-bold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                        >
                          <span>add</span>
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/produk/${product.slug}`)}
                      className="mt-2 hidden sm:block text-left text-[11px] font-semibold text-[#6D554B] dark:text-[#FFD84D] hover:underline"
                    >
                      Lihat detail produk →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
              <Button variant="outline" size="sm" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>
                Sebelumnya
              </Button>
              <span className="text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC] px-2 tabular-nums whitespace-nowrap">
                Halaman {safePage} dari {totalPages}
              </span>
              <Button variant="outline" size="sm" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>
                Berikutnya
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
