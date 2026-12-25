import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Layers,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatIDR, safeHref } from '../../lib/utils';
import { Button, EmptyState, SafeImage } from '../../components/ui/Primitives';

const CARD_SWATCHES = [
  'bg-[#FDBB4D]',
  'bg-[#84BD4F]',
  'bg-[#F18991]',
  'bg-[#8CC5E3]',
];

export function ProductDetailPage({ slug }: { slug: string }) {
  const { products } = useData();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const { navigate } = useRouter();
  const product = products.find((p) => p.slug === slug);

  const gallery = product
    ? Array.from(new Set([product.thumbnail, ...(product.gallery || [])].filter(Boolean) as string[]))
    : [];
  const [activeImage, setActiveImage] = useState(0);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<FileText className="w-6 h-6" />}
          title="Produk tidak ditemukan"
          description="Produk yang Anda cari mungkin sudah dipindahkan atau tidak aktif."
          action={<Button onClick={() => navigate('/produk')}>Kembali ke Katalog</Button>}
        />
      </div>
    );
  }

  const hasDiscount =
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;
  const finalPrice = hasDiscount ? product.discountPrice! : product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;
  const previewLink = safeHref(product.previewUrl);
  const activeSwatch = CARD_SWATCHES[activeImage % CARD_SWATCHES.length];
  const badgeText = product.promoLabel || 'Best seller';

  const relatedProducts = products
    .filter((p) => p.active && p.id !== product.id)
    .sort((a, b) => Number(b.categorySlug === product.categorySlug) - Number(a.categorySlug === product.categorySlug))
    .slice(0, 4);

  return (
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <Link
          to="/produk"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF4E6] dark:bg-[#2E211D] text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#F2E6CE] dark:hover:bg-[#3B2B25] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Produk Digital</span>
        </Link>
      </div>

      {/* Main Sunny Yellow Product Showcase Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="sunny-hero-gradient relative rounded-[28px] overflow-hidden p-5 sm:p-8 lg:p-12">
          <div
            className="pointer-events-none absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-[#FFF5B8]/55 dark:bg-[#FFD84D]/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Framed 4-Color Gallery Showcase */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white dark:bg-[#261B18] rounded-[24px] p-3 sm:p-4 shadow-[0_20px_44px_-20px_rgba(53,31,26,0.3)]">
                <div className={`relative aspect-[4/3] rounded-[18px] overflow-hidden ${activeSwatch} p-3 sm:p-5 transition-colors duration-300`}>
                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white text-[#351F1A] text-xs font-bold shadow-sm">
                      {badgeText}
                    </span>
                    {discountPct > 0 && (
                      <span className="px-3 py-1 rounded-full bg-[#351F1A] text-[#FFD84D] text-xs font-bold shadow-sm">
                        Hemat {discountPct}%
                      </span>
                    )}
                  </div>
                  <div className="w-full h-full rounded-[14px] overflow-hidden shadow-[0_14px_30px_-12px_rgba(53,31,26,0.4)]">
                    <SafeImage
                      src={gallery[activeImage] || product.thumbnail}
                      alt={product.name}
                      className="w-full h-full"
                    />
                  </div>
                </div>
              </div>

              {gallery.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
                  {gallery.map((img, idx) => {
                    const thumbSwatch = CARD_SWATCHES[idx % CARD_SWATCHES.length];
                    const selected = activeImage === idx;
                    return (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setActiveImage(idx)}
                        aria-label={`Lihat gambar ${idx + 1}`}
                        className={`w-24 h-20 rounded-[16px] p-1.5 bg-white dark:bg-[#261B18] shrink-0 transition-all border-2 ${
                          selected
                            ? 'border-[#351F1A] dark:border-[#FFD84D] scale-[1.03] shadow-md'
                            : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className={`w-full h-full rounded-[10px] overflow-hidden ${thumbSwatch} p-1`}>
                          <SafeImage
                            src={img}
                            alt={`${product.name} preview ${idx + 1}`}
                            className="w-full h-full rounded-[6px]"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Playful Purchase Card */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white dark:bg-[#261B18] rounded-[24px] p-6 sm:p-7 shadow-[0_20px_44px_-20px_rgba(53,31,26,0.28)] space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className="px-3 py-1 rounded-full bg-[#FFE785] dark:bg-[#3D2F18] text-[#351F1A] dark:text-[#FFD84D]">
                    {product.categoryName}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#E4F2EA] dark:bg-[#1F342A] text-[#285E45] dark:text-[#86EFAC] inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Siap Download</span>
                  </span>
                </div>

                <h1 className="font-display-playful text-2xl sm:text-[2rem] uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.06] -rotate-1 origin-left mt-4">
                  {product.name}
                </h1>
                <p className="font-script-accent text-xl font-bold text-[#6D554B] dark:text-[#FFD84D] mt-1">
                  Siap pakai, rapi, dan mudah disesuaikan
                </p>
                <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4] mt-3 leading-relaxed">
                  {product.shortDescription}
                </p>
              </div>

              <div className="p-4 rounded-[18px] bg-[#FAF4E6] dark:bg-[#241A17] border border-[#EFE6D5] dark:border-[#3D2C26] flex flex-wrap items-baseline justify-between gap-2">
                <div className="font-mono tabular-nums">
                  <span className="block text-[11px] font-sans font-bold uppercase tracking-wider text-[#6D554B] dark:text-[#D2C0B4]">
                    Harga Spesial
                  </span>
                  <span className="text-3xl font-extrabold text-[#351F1A] dark:text-[#FFF8EC]">
                    {formatIDR(finalPrice)}
                  </span>
                </div>
                {hasDiscount && (
                  <span className="text-sm font-mono font-semibold text-[#8E7569] line-through tabular-nums">
                    {formatIDR(product.price)}
                  </span>
                )}
              </div>

              <div className="space-y-3">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    addItem(product);
                    navigate('/checkout');
                  }}
                >
                  <span>Beli Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="accent"
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    addItem(product);
                    openCart();
                    showToast(`${product.name} ditambahkan ke keranjang.`, 'success');
                  }}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Tambah ke Keranjang</span>
                </Button>
                {previewLink && (
                  <a
                    href={previewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center text-xs font-bold text-[#351F1A] dark:text-[#FFD84D] hover:underline pt-1"
                  >
                    Lihat pratinjau eksternal →
                  </a>
                )}
              </div>

              {/* Compact specs rows */}
              <div className="pt-2 space-y-1 text-xs sm:text-sm">
                <div className="flex items-center justify-between py-2 border-b border-[#EFE6D5] dark:border-[#3D2C26]">
                  <span className="text-[#6D554B] dark:text-[#D2C0B4]">Format File</span>
                  <span className="font-bold text-[#351F1A] dark:text-[#FFF8EC] text-right">{product.fileFormat || '-'}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#EFE6D5] dark:border-[#3D2C26]">
                  <span className="text-[#6D554B] dark:text-[#D2C0B4]">Ukuran File</span>
                  <span className="font-bold font-mono tabular-nums text-[#351F1A] dark:text-[#FFF8EC]">{product.fileSize || '-'}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-[#6D554B] dark:text-[#D2C0B4]">Total Terjual</span>
                  <span className="font-bold font-mono tabular-nums text-[#351F1A] dark:text-[#FFF8EC]">{product.salesCount || 0} kali</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 3-Item Espresso Circle Value Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-0 sm:divide-x divide-[#EFE6D5] dark:divide-[#3D2C26]">
          {[
            { icon: Layers, title: 'File Rapi & Editable', desc: 'Layer tertata agar mudah diubah warna, teks, dan asetnya.' },
            { icon: Zap, title: 'Akses Unduhan Instan', desc: 'Otomatis terbuka di Download Center setelah terverifikasi.' },
            { icon: ShieldCheck, title: 'Lisensi Komersial Aman', desc: product.licenseInfo || 'Bebas dipakai untuk kebutuhan bisnis & klien Anda.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start sm:items-center sm:flex-col sm:text-center gap-3.5 px-4">
              <span className="w-12 h-12 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] flex items-center justify-center shrink-0 shadow-sm">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC]">{title}</p>
                <p className="text-xs text-[#6D554B] dark:text-[#D2C0B4] mt-1 leading-relaxed max-w-[240px]">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Mint Green Full Description Band matching the reference split banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-[#E4F2EA] dark:bg-[#1E3128] rounded-[28px] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 space-y-4">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#285E45] dark:text-[#86EFAC]">
              Tentang Produk Ini
            </p>
            <h2 className="font-display-playful text-2xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.06] -rotate-1 origin-left inline-block">
              Detail Lengkap &amp; Isi Paket
            </h2>
            <p className="text-[15px] text-[#351F1A]/85 dark:text-[#DCEFE4] leading-relaxed whitespace-pre-line pt-1">
              {product.description || product.shortDescription}
            </p>
          </div>
          <div className="lg:col-span-5 bg-white/60 dark:bg-[#261B18]/65 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <p className="font-script-accent text-2xl font-bold text-[#351F1A] dark:text-[#FFD84D]">
              Yang Anda dapatkan
            </p>
            <ul className="space-y-3 text-sm text-[#351F1A] dark:text-[#FFF8EC]">
              {[
                `Format file sumber lengkap (${product.fileFormat || 'Editable'})`,
                `Ukuran paket terkompresi (${product.fileSize || 'Ringan & cepat diunduh'})`,
                product.licenseInfo || 'Lisensi penggunaan komersial standar',
                'Akses unduh ulang kapan saja dari dashboard pelanggan',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#285E45] dark:text-[#86EFAC] shrink-0 mt-0.5" />
                  <span className="font-medium leading-snug">{line}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Button
                onClick={() => {
                  addItem(product);
                  openCart();
                  showToast(`${product.name} ditambahkan ke keranjang.`, 'success');
                }}
              >
                <span>Masukkan Keranjang</span>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Sunny Pastel Yellow Related Products Band */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-[#FFE785] dark:bg-[#3A2B14] rounded-[28px] p-4 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/80 dark:text-[#FFD84D] mb-1">
                  Pilihan Lainnya
                </p>
                <h2 className="font-display-playful text-2xl sm:text-3xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block">
                  Produk yang Mungkin Anda Suka
                </h2>
              </div>
              <Link
                to="/produk"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#351F1A] dark:text-[#FFD84D] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {relatedProducts.map((item, idx) => {
                const itemDiscount =
                  typeof item.discountPrice === 'number' &&
                  item.discountPrice > 0 &&
                  item.discountPrice < item.price;
                const itemPrice = itemDiscount ? item.discountPrice! : item.price;
                const swatch = CARD_SWATCHES[idx % CARD_SWATCHES.length];
                return (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-[#261B18] rounded-[18px] p-2 sm:p-2.5 flex flex-col shadow-[0_10px_24px_-16px_rgba(53,31,26,0.22)] hover:-translate-y-1 transition-transform duration-200"
                  >
                    <Link
                      to={`/produk/${item.slug}`}
                      className={`relative block aspect-[4/3] rounded-[14px] overflow-hidden ${swatch} p-2 sm:p-3`}
                    >
                      <span className="absolute top-2 left-2 z-10 px-2.5 py-0.5 rounded-full bg-white text-[#351F1A] text-[10px] sm:text-[11px] font-bold shadow-xs">
                        {item.promoLabel || (idx % 2 === 0 ? 'Best seller' : 'New')}
                      </span>
                      <div className="w-full h-full rounded-[10px] overflow-hidden shadow-[0_8px_18px_-8px_rgba(53,31,26,0.35)]">
                        <SafeImage
                          src={item.thumbnail}
                          alt={item.name}
                          className="w-full h-full transition-transform duration-300 hover:scale-[1.05]"
                        />
                      </div>
                    </Link>
                    <div className="px-1 pt-2.5 pb-1 flex-1 flex flex-col">
                      <Link
                        to={`/produk/${item.slug}`}
                        className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:underline line-clamp-1 leading-snug"
                      >
                        {item.name}
                      </Link>
                      <p className="text-[11px] text-[#6D554B] dark:text-[#D2C0B4] mt-0.5 line-clamp-1">
                        {item.categoryName}
                      </p>
                      <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-[#351F1A] dark:text-[#FFF8EC] whitespace-nowrap">
                          {formatIDR(itemPrice)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            addItem(item);
                            openCart();
                            showToast(`${item.name} ditambahkan ke keranjang.`, 'success');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] text-[11px] font-bold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                        >
                          <span>add</span>
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
