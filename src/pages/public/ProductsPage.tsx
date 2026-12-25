import React, { useMemo, useState } from 'react';
import { PackageOpen, Search, ShoppingBag } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatIDR } from '../../lib/utils';
import { Button, EmptyState, SafeImage, SkeletonCard } from '../../components/ui/Primitives';

const PAGE_SIZE = 8;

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-extrabold uppercase tracking-wide text-[#6B4C9A] mb-2">
          Digital Products Marketplace
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#121212] leading-[1.08]">
          Produk digital siap pakai
        </h1>
        <p className="text-[15px] font-medium text-[#52525B] mt-3 leading-relaxed">
          Pilih template desain, UI kit, presentasi, aset grafis, dan e-book dengan akses unduhan aman otomatis setelah pembayaran terverifikasi.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-8 border-b-[3px] border-[#121212]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setPage(1);
            }}
            className={`px-3.5 py-2 text-xs font-bold border-2 border-[#121212] transition-all whitespace-nowrap shrink-0 ${
              category === 'all'
                ? 'bg-[#121212] text-[#F7B85D] shadow-[3px_3px_0px_#6B4C9A]'
                : 'bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#EAE0F8]'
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
              className={`px-3.5 py-2 text-xs font-bold border-2 border-[#121212] transition-all whitespace-nowrap shrink-0 ${
                category === cat.slug
                  ? 'bg-[#121212] text-[#F7B85D] shadow-[3px_3px_0px_#6B4C9A]'
                  : 'bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#EAE0F8]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[#121212] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari produk..."
              className="w-full sm:w-56 pl-9 pr-3.5 py-2 text-sm font-medium border-2 border-[#121212] bg-white shadow-[2px_2px_0px_#121212] focus:outline-none focus:shadow-[3px_3px_0px_#121212]"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Urutkan produk"
            className="px-3.5 py-2 text-sm font-bold border-2 border-[#121212] bg-white text-[#121212] shadow-[2px_2px_0px_#121212] focus:outline-none focus:shadow-[3px_3px_0px_#121212]"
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
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : pageItems.length === 0 ? (
        <EmptyState
          icon={<PackageOpen className="w-6 h-6" />}
          title="Produk belum ditemukan"
          description="Coba ubah kata kunci pencarian atau pilih kategori produk lain."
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
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {pageItems.map((product) => {
              const hasDiscount =
                typeof product.discountPrice === 'number' &&
                product.discountPrice > 0 &&
                product.discountPrice < product.price;
              const finalPrice = hasDiscount ? product.discountPrice! : product.price;
              return (
                <article key={product.id} className="soft-card soft-card-hover flex flex-col overflow-hidden">
                  <Link
                    to={`/produk/${product.slug}`}
                    className="block aspect-[4/3] bg-[#EAE0F8] border-b-2 border-[#121212] overflow-hidden"
                  >
                    <SafeImage src={product.thumbnail} alt={product.name} className="w-full h-full" />
                  </Link>
                  <div className="p-3 sm:p-5 flex-1 flex flex-col">
                    <p className="text-[11px] sm:text-xs font-bold text-[#52525B] mb-1 sm:mb-1.5 truncate">
                      <span>{product.categoryName}</span>
                      {product.promoLabel && (
                        <>
                          <span className="mx-1 sm:mx-1.5" aria-hidden="true">·</span>
                          <span className="text-[#6B4C9A]">{product.promoLabel}</span>
                        </>
                      )}
                    </p>
                    <Link
                      to={`/produk/${product.slug}`}
                      className="text-sm sm:text-base font-extrabold text-[#121212] hover:text-[#6B4C9A] line-clamp-2 leading-snug"
                    >
                      {product.name}
                    </Link>
                    <p className="hidden sm:block text-xs font-medium text-[#52525B] mt-1.5 line-clamp-2">{product.shortDescription}</p>
                    <div className="mt-auto pt-3 sm:pt-4 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-mono tabular-nums">
                      <span className="text-sm sm:text-base font-bold text-[#121212]">{formatIDR(finalPrice)}</span>
                      {hasDiscount && (
                        <span className="text-[11px] sm:text-xs font-medium text-[#52525B] line-through">{formatIDR(product.price)}</span>
                      )}
                    </div>
                    <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="hidden sm:inline-flex flex-1 min-w-[76px]"
                        onClick={() => navigate(`/produk/${product.slug}`)}
                      >
                        Detail
                      </Button>
                      <Button
                        size="sm"
                        className="w-full sm:w-auto sm:flex-1 sm:min-w-[76px] gap-1.5"
                        onClick={() => {
                          addItem(product);
                          openCart();
                          showToast(`${product.name} ditambahkan ke keranjang.`, 'success');
                        }}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Beli</span>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-12">
              <Button variant="outline" size="sm" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>
                Sebelumnya
              </Button>
              <span className="text-xs font-bold text-[#121212] px-3 py-2 bg-[#EAE0F8] border-2 border-[#121212] tabular-nums whitespace-nowrap">
                Halaman {safePage} dari {totalPages}
              </span>
              <Button variant="outline" size="sm" disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}>
                Berikutnya
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
