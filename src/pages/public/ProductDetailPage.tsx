import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, FileText, ShieldCheck, ShoppingBag } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatIDR, safeHref } from '../../lib/utils';
import { Button, EmptyState, SafeImage } from '../../components/ui/Primitives';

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
  const previewLink = safeHref(product.previewUrl);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/produk"
        className="inline-flex items-center gap-1.5 text-sm text-[#85818A] hover:text-[#806A99] mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Produk Digital</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] overflow-hidden bg-[#EAE0F8] border-[3px] border-[#121212] shadow-[6px_6px_0px_#121212]">
            <SafeImage
              src={gallery[activeImage] || product.thumbnail}
              alt={product.name}
              className="w-full h-full"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {gallery.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-24 h-16 overflow-hidden border-2 shrink-0 transition-all ${
                    activeImage === idx
                      ? 'border-[#121212] shadow-[3px_3px_0px_#6B4C9A]'
                      : 'border-[#121212] opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={img} alt={`${product.name} preview ${idx + 1}`} className="w-full h-full" />
                </button>
              ))}
            </div>
          )}

          <div className="pt-8 border-t-2 border-[#121212] space-y-4">
            <h2 className="text-xl font-extrabold text-[#121212]">Deskripsi Lengkap</h2>
            <p className="text-[15px] font-medium text-[#52525B] leading-relaxed whitespace-pre-line">
              {product.description || product.shortDescription}
            </p>
          </div>
        </div>

        {/* Sticky Purchase Module */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 soft-card p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-bold text-[#52525B]">
              <span>{product.categoryName}</span>
              {product.promoLabel && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className="text-[#6B4C9A]">{product.promoLabel}</span>
                </>
              )}
            </p>
            <h1 className="text-2xl font-extrabold text-[#121212] mt-1.5">{product.name}</h1>
            <p className="text-sm font-medium text-[#52525B] mt-2 leading-relaxed">{product.shortDescription}</p>
          </div>

          <div className="pt-4 border-t-2 border-[#121212] flex flex-wrap items-baseline gap-3 font-mono tabular-nums">
            <span className="text-3xl font-extrabold text-[#121212]">{formatIDR(finalPrice)}</span>
            {hasDiscount && (
              <span className="text-sm font-medium text-[#52525B] line-through">{formatIDR(product.price)}</span>
            )}
          </div>

          <div className="space-y-2.5 text-sm text-[#303034]">
            <div className="flex items-center justify-between py-2 border-b border-[#EAE7ED]">
              <span className="text-[#85818A]">Format File</span>
              <span className="font-medium text-right">{product.fileFormat || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#EAE7ED]">
              <span className="text-[#85818A]">Ukuran File</span>
              <span className="font-medium font-mono tabular-nums">{product.fileSize || '-'}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#EAE7ED]">
              <span className="text-[#85818A]">Terjual</span>
              <span className="font-medium font-mono tabular-nums">{product.salesCount || 0} kali</span>
            </div>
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
              Beli Sekarang
            </Button>
            <Button
              variant="secondary"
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
                className="block text-center text-xs font-medium text-[#806A99] hover:underline pt-1"
              >
                Lihat tautan pratinjau eksternal
              </a>
            )}
          </div>

          <div className="pt-4 border-t border-[#EAE7ED] space-y-2 text-xs text-[#85818A]">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#806A99] shrink-0 mt-0.5" />
              <span>{product.licenseInfo || 'Lisensi penggunaan komersial standar.'}</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#806A99] shrink-0 mt-0.5" />
              <span>File unduhan otomatis terbuka di Download Center setelah pembayaran terverifikasi.</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
