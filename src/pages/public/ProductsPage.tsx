import React, { useMemo, useState } from 'react';
import { PackageOpen, Search, ShoppingCart } from 'lucide-react';
import { Link } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatIDR } from '../../lib/utils';
import { Button, EmptyState, SafeImage, SkeletonCard } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';

const PAGE_SIZE = 8;

export function ProductsPage({ initialCategory }: { initialCategory?: string }) {
  const { products, productCategories, loading } = useData();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();

  const [search, setSearch] = useState(
    () => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('q') || '' : ''),
  );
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
    const effective = (p: (typeof products)[number]) =>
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
    <div className="bg-white dark:bg-[#111614] transition-colors">
      {/* Split Sage & Sand Header Banner */}
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB] mb-1.5">
            Marketplace Produk Digital
          </p>
          <h1 className="font-display-playful text-3xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4]">
            Semua Produk Digital
          </h1>
          <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] mt-2.5 max-w-xl leading-relaxed">
            Template desain, UI kit, aset grafis, dan e-book siap pakai. File otomatis terbuka di dashboard setelah pembayaran terverifikasi.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E5EBE7] dark:border-[#28332E]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setPage(1);
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                category === 'all'
                  ? 'bg-[#2B302C] text-white dark:bg-[#A8DACB] dark:text-[#111614]'
                  : 'bg-[#F0F5F2] text-[#5C6660] hover:bg-[#E1ECE6] dark:bg-[#1C2622] dark:text-[#B4C2BC] dark:hover:bg-[#25322D]'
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
                className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  category === cat.slug
                    ? 'bg-[#2B302C] text-white dark:bg-[#A8DACB] dark:text-[#111614]'
                    : 'bg-[#F0F5F2] text-[#5C6660] hover:bg-[#E1ECE6] dark:bg-[#1C2622] dark:text-[#B4C2BC] dark:hover:bg-[#25322D]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-[#5C6660] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari produk..."
                className="w-full sm:w-56 pl-9 pr-3.5 py-2 text-sm rounded-full bg-[#F5F7F6] dark:bg-[#18201D] border border-[#DCE5DF] dark:border-[#2E3A34] text-[#2B302C] dark:text-[#F2F6F4]"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Urutkan produk"
              className="px-4 py-2 text-sm font-medium rounded-full bg-[#F5F7F6] dark:bg-[#18201D] border border-[#DCE5DF] dark:border-[#2E3A34] text-[#2B302C] dark:text-[#F2F6F4]"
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={<PackageOpen className="w-6 h-6" />}
            title="Produk belum ditemukan"
            description="Coba ubah kata kunci pencarian atau pilih kategori lain."
            action={
              <Button
                variant="accent"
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
          <div className="bg-[#F5F7F6] dark:bg-[#151B18] border border-[#E5EBE7] dark:border-[#222D28] rounded-[20px] p-3.5 sm:p-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {pageItems.map((product) => {
                const hasDiscount =
                  typeof product.discountPrice === 'number' &&
                  product.discountPrice > 0 &&
                  product.discountPrice < product.price;
                const finalPrice = hasDiscount ? product.discountPrice! : product.price;
                return (
                  <article
                    key={product.id}
                    className="bg-white dark:bg-[#19201D] border border-[#E6ECE8] dark:border-[#28332E] rounded-[16px] p-2.5 sm:p-3 flex flex-col hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-16px_rgba(43,48,44,0.22)] transition-all duration-200"
                  >
                    <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden bg-[#F0E8DE] dark:bg-[#24211C]">
                      <Link to={`/produk/${product.slug}`} className="block w-full h-full">
                        <SafeImage
                          src={product.thumbnail}
                          alt={product.name}
                          className="w-full h-full transition-transform duration-300 hover:scale-[1.04]"
                        />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Tambah ${product.name} ke keranjang`}
                        onClick={() => {
                          addItem(product);
                          openCart();
                          showToast(`${product.name} ditambahkan ke keranjang.`, 'success');
                        }}
                        className="w-8 h-8 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#F2F6F4] border border-[#E6ECE8] dark:border-[#2E3A34] flex items-center justify-center absolute top-2.5 right-2.5 shadow-sm hover:bg-[#2B302C] hover:text-white dark:hover:bg-[#A8DACB] dark:hover:text-[#111614] transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="pt-3 px-0.5 flex-1 flex flex-col">
                      <Link
                        to={`/produk/${product.slug}`}
                        className="text-sm font-semibold text-[#2B302C] dark:text-[#F2F6F4] hover:underline line-clamp-1 leading-snug"
                      >
                        {product.name}
                      </Link>
                      <p className="text-[11px] text-[#5C6660] dark:text-[#B4C2BC] mt-0.5 line-clamp-1">
                        {product.categoryName}
                      </p>
                      <div className="mt-auto pt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0 font-mono tabular-nums">
                          <span className="block text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] whitespace-nowrap">
                            {formatIDR(finalPrice)}
                          </span>
                          {hasDiscount && (
                            <span className="block text-[10px] text-[#7C8780] line-through whitespace-nowrap">
                              {formatIDR(product.price)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            addItem(product);
                            openCart();
                            showToast(`${product.name} ditambahkan ke keranjang.`, 'success');
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#2B302C] dark:bg-[#A8DACB] text-white dark:text-[#111614] text-[11px] font-semibold hover:bg-[#1E221F] dark:hover:bg-[#BCE3D7] transition-colors whitespace-nowrap shrink-0"
                        >
                          Tambah
                        </button>
                      </div>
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
                <span className="text-xs font-semibold text-[#2B302C] dark:text-[#F2F6F4] px-2 tabular-nums whitespace-nowrap">
                  Halaman {safePage} dari {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage === totalPages}
                  onClick={() => setPage(safePage + 1)}
                >
                  Berikutnya
                </Button>
              </div>
            )}
          </div>
        )}

        <div className="mt-8">
          <AdSlot slotKey="infeed" variant="infeed" />
        </div>
      </section>
    </div>
  );
}
