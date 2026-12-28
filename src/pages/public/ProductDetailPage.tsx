import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Layers,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Zap,
} from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatIDR, safeHref } from '../../lib/utils';
import { Button, EmptyState, SafeImage, SectionHeader } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';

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

  const relatedProducts = products
    .filter((p) => p.active && p.id !== product.id)
    .sort((a, b) => Number(b.categorySlug === product.categorySlug) - Number(a.categorySlug === product.categorySlug))
    .slice(0, 4);

  return (
    <div className="bg-white dark:bg-[#111614] pb-12 transition-colors">
      {/* Main Split Sage-Mint & Warm Sand Showcase Band */}
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <Link
            to="/produk"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Produk Digital</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Gallery */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] rounded-[18px] p-3 sm:p-4 shadow-[0_14px_34px_-22px_rgba(43,48,44,0.22)]">
                <div className="aspect-[4/3] rounded-[12px] overflow-hidden bg-[#F0E8DE] dark:bg-[#24211C]">
                  <SafeImage
                    src={gallery[activeImage] || product.thumbnail}
                    alt={product.name}
                    className="w-full h-full"
                  />
                </div>
              </div>

              {gallery.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
                  {gallery.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      aria-label={`Lihat gambar ${idx + 1}`}
                      className={`w-24 h-20 rounded-[12px] p-1 bg-white dark:bg-[#19201D] shrink-0 transition-all border-2 ${
                        activeImage === idx
                          ? 'border-[#2B302C] dark:border-[#A8DACB]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={img}
                        alt={`${product.name} preview ${idx + 1}`}
                        className="w-full h-full rounded-[8px]"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Sticky Purchase Module */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] rounded-[18px] p-6 sm:p-7 shadow-[0_14px_34px_-22px_rgba(43,48,44,0.22)] space-y-5">
              <div>
                <p className="text-xs text-[#5C6660] dark:text-[#A8DACB]">
                  <span>{product.categoryName}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>Siap diunduh</span>
                  {discountPct > 0 && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-semibold text-[#2F6B57] dark:text-[#A8DACB]">Hemat {discountPct}%</span>
                    </>
                  )}
                </p>

                <h1 className="font-display-playful text-2xl sm:text-[28px] text-[#2B302C] dark:text-[#F2F6F4] mt-2">
                  {product.name}
                </h1>
                <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC] mt-2.5 leading-relaxed">
                  {product.shortDescription}
                </p>
              </div>

              <div className="p-4 rounded-[14px] bg-[#F5F7F6] dark:bg-[#151B18] border border-[#E5EBE7] dark:border-[#28332E] flex flex-wrap items-baseline justify-between gap-2">
                <div className="font-mono tabular-nums">
                  <span className="block text-[11px] font-sans font-medium text-[#5C6660] dark:text-[#B4C2BC]">
                    Harga
                  </span>
                  <span className="text-2xl sm:text-3xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">
                    {formatIDR(finalPrice)}
                  </span>
                </div>
                {hasDiscount && (
                  <span className="text-sm font-mono text-[#7C8780] line-through tabular-nums">
                    {formatIDR(product.price)}
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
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
                    className="block text-center text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline pt-1"
                  >
                    Lihat pratinjau eksternal →
                  </a>
                )}
              </div>

              <div className="pt-2 space-y-1 text-xs sm:text-sm">
                <div className="flex items-center justify-between py-2 border-b border-[#E5EBE7] dark:border-[#28332E]">
                  <span className="text-[#5C6660] dark:text-[#B4C2BC]">Format File</span>
                  <span className="font-semibold text-[#2B302C] dark:text-[#F2F6F4] text-right">
                    {product.fileFormat || '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#E5EBE7] dark:border-[#28332E]">
                  <span className="text-[#5C6660] dark:text-[#B4C2BC]">Ukuran File</span>
                  <span className="font-semibold font-mono tabular-nums text-[#2B302C] dark:text-[#F2F6F4]">
                    {product.fileSize || '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-[#5C6660] dark:text-[#B4C2BC]">Total Terjual</span>
                  <span className="font-semibold font-mono tabular-nums text-[#2B302C] dark:text-[#F2F6F4]">
                    {product.salesCount || 0} kali
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Value Highlights Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:divide-x divide-[#E5EBE7] dark:divide-[#28332E]">
          {[
            { icon: Layers, title: 'File Rapi & Editable', desc: 'Layer tertata agar mudah diubah warna, teks, dan asetnya.' },
            { icon: Zap, title: 'Akses Unduhan Instan', desc: 'Otomatis terbuka di Download Center setelah pembayaran terverifikasi.' },
            { icon: ShieldCheck, title: 'Lisensi Komersial Aman', desc: product.licenseInfo || 'Bebas dipakai untuk kebutuhan bisnis & klien Anda.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3.5 sm:px-6 first:sm:pl-0">
              <span className="w-11 h-11 rounded-full bg-[#CFE7E0] dark:bg-[#243931] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">{title}</p>
                <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC] mt-1 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full Description Band (Soft Sage + Sand split) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-[20px] overflow-hidden border border-[#E5EBE7] dark:border-[#28332E] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 bg-[#F5F7F6] dark:bg-[#171E1B] p-6 sm:p-10 space-y-3">
            <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">Tentang Produk Ini</p>
            <h2 className="text-2xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">
              Detail Lengkap &amp; Isi Paket
            </h2>
            <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed whitespace-pre-line pt-1">
              {product.description || product.shortDescription}
            </p>
          </div>
          <div className="lg:col-span-5 bg-[#CFE7E0] dark:bg-[#1B2B25] p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <h3 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4]">Yang Anda dapatkan</h3>
            <ul className="space-y-2.5 text-sm text-[#2B302C] dark:text-[#E2EFE9]">
              {[
                `Format file sumber lengkap (${product.fileFormat || 'Editable'})`,
                `Ukuran paket (${product.fileSize || 'Ringan & cepat diunduh'})`,
                product.licenseInfo || 'Lisensi penggunaan komersial standar',
                'Akses unduh ulang kapan saja dari dashboard pelanggan',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#2F6B57] dark:text-[#A8DACB] shrink-0 mt-0.5" />
                  <span className="leading-snug">{line}</span>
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
                <ShoppingCart className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <AdSlot slotKey="detail" variant="detail" />
      </section>

      {/* Related Products in Warm Sand Band */}
      {relatedProducts.length > 0 && (
        <section className="bg-[#EAE1D5] dark:bg-[#1E1C18] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              centered
              title="Produk Terkait"
              action={
                <Link
                  to="/produk"
                  className="text-xs sm:text-sm font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline whitespace-nowrap"
                >
                  Lihat semua
                </Link>
              }
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {relatedProducts.map((item) => {
                const itemDiscount =
                  typeof item.discountPrice === 'number' &&
                  item.discountPrice > 0 &&
                  item.discountPrice < item.price;
                const itemPrice = itemDiscount ? item.discountPrice! : item.price;
                return (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-[#19201D] border border-[#E6ECE8] dark:border-[#28332E] rounded-[16px] p-2.5 sm:p-3 flex flex-col hover:-translate-y-0.5 transition-transform duration-200"
                  >
                    <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden bg-[#F5F7F6] dark:bg-[#222B27]">
                      <Link to={`/produk/${item.slug}`} className="block w-full h-full">
                        <SafeImage src={item.thumbnail} alt={item.name} className="w-full h-full" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Tambah ${item.name} ke keranjang`}
                        onClick={() => {
                          addItem(item);
                          openCart();
                          showToast(`${item.name} ditambahkan ke keranjang.`, 'success');
                        }}
                        className="w-8 h-8 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#F2F6F4] border border-[#E6ECE8] dark:border-[#2E3A34] flex items-center justify-center absolute top-2.5 right-2.5 shadow-sm hover:bg-[#2B302C] hover:text-white transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="pt-3 px-0.5 flex-1 flex flex-col">
                      <Link
                        to={`/produk/${item.slug}`}
                        className="text-sm font-semibold text-[#2B302C] dark:text-[#F2F6F4] hover:underline line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <p className="text-[11px] text-[#5C6660] dark:text-[#B4C2BC] mt-0.5 line-clamp-1">
                        {item.categoryName}
                      </p>
                      <div className="mt-auto pt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold font-mono tabular-nums text-[#2B302C] dark:text-[#F2F6F4]">
                          {formatIDR(itemPrice)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            addItem(item);
                            openCart();
                            showToast(`${item.name} ditambahkan ke keranjang.`, 'success');
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-[#2B302C] dark:bg-[#A8DACB] text-white dark:text-[#111614] text-[11px] font-semibold hover:bg-[#1E221F] transition-colors whitespace-nowrap shrink-0"
                        >
                          Tambah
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
