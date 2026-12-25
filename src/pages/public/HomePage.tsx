import React, { useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatDateID, formatIDR } from '../../lib/utils';
import { Button, SafeImage, SectionHeader, SkeletonCard } from '../../components/ui/Primitives';

export function HomePage() {
  const { products, services, portfolio, blogPosts, siteSettings, loading } = useData();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const { navigate } = useRouter();
  const [selectedPortfolioCat, setSelectedPortfolioCat] = useState('Semua');

  const featuredProducts = products.filter((p) => p.active && p.featured).slice(0, 4);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.filter((p) => p.active).slice(0, 4);
  const displayServices = services.filter((s) => s.active).slice(0, 6);
  const portfolioCategories = ['Semua', ...Array.from(new Set(portfolio.map((p) => p.category)))];
  const filteredPortfolio =
    selectedPortfolioCat === 'Semua'
      ? portfolio.slice(0, 4)
      : portfolio.filter((p) => p.category === selectedPortfolioCat).slice(0, 4);
  const latestPosts = blogPosts.slice(0, 3);

  return (
    <div>
      {/* B. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <h1 className="text-[clamp(2.35rem,5vw,4rem)] font-extrabold leading-[1.03] tracking-tight text-[#121212] whitespace-pre-line">
              {siteSettings.heroHeadline}
            </h1>
            <p className="text-base sm:text-lg font-medium text-[#52525B] leading-relaxed max-w-xl">
              {siteSettings.heroSubheadline}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button size="lg" onClick={() => navigate('/produk')}>
                <span>Jelajahi Produk</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button variant="accent" size="lg" onClick={() => navigate('/kontak')}>
                Konsultasi Desain
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-5 text-xs font-bold text-[#121212] border-t-2 border-[#121212]">
              <span>Branding &amp; Visual Identity</span>
              <span aria-hidden="true">·</span>
              <span>UI/UX &amp; Packaging</span>
              <span aria-hidden="true">·</span>
              <span>Aset Digital Siap Pakai</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] sm:min-h-[390px] overflow-hidden bg-[#C4B5FD] border-[3px] border-[#121212] shadow-[8px_8px_0px_#121212]">
              <SafeImage
                src={siteSettings.heroImage}
                alt="Studio kreatif SAPALEWA"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* C. Featured Digital Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t-[3px] border-[#121212]">
        <SectionHeader
          eyebrow="Produk Digital Pilihan"
          title="Template dan aset kreatif siap pakai"
          description="File sumber tertata rapi di Figma, Canva, dan Adobe untuk mempercepat kerja tim desain maupun bisnis Anda."
          action={
            <Link
              to="/produk"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#121212] bg-[#FDE047] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] px-4 py-2 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] transition-all whitespace-nowrap shrink-0"
            >
              <span>Lihat Semua Produk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {displayProducts.map((product) => {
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
                    <SafeImage
                      src={product.thumbnail}
                      alt={product.name}
                      className="w-full h-full transition-transform duration-300 hover:scale-[1.03]"
                    />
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
                      className="text-sm sm:text-base font-extrabold text-[#121212] hover:text-[#6B4C9A] transition-colors line-clamp-2 leading-snug"
                    >
                      {product.name}
                    </Link>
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
        )}
      </section>

      {/* D. Design Services */}
      <section className="bg-[#FEF3C7] border-y-[3px] border-[#121212] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Layanan Jasa Desain"
            title="Kolaborasi kreatif dari konsep hingga file siap produksi"
            description="Setiap proyek dipantau melalui timeline transparan di dashboard pelanggan hingga tahap finalisasi dan pengunduhan aset akhir."
            action={
              <Link
                to="/layanan"
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#121212] bg-white border-2 border-[#121212] shadow-[3px_3px_0px_#121212] px-4 py-2 hover:bg-[#C4B5FD] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] transition-all whitespace-nowrap shrink-0"
              >
                <span>Semua Layanan</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayServices.map((service, index) => (
              <article key={service.id} className="soft-card soft-card-hover flex flex-col overflow-hidden">
                <Link
                  to={`/layanan/${service.slug}`}
                  className="block aspect-[4/3] bg-[#EAE0F8] border-b-2 border-[#121212] overflow-hidden"
                >
                  <SafeImage src={service.coverImage} alt={service.name} className="w-full h-full" />
                </Link>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs font-bold text-[#52525B] mb-1.5">
                    <span>{String(index + 1).padStart(2, '0')}.</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>Estimasi {service.estimatedDays || '5–7 hari kerja'}</span>
                  </p>
                  <Link
                    to={`/layanan/${service.slug}`}
                    className="text-lg font-extrabold text-[#121212] hover:text-[#6B4C9A] transition-colors"
                  >
                    {service.name}
                  </Link>
                  <p className="text-sm font-medium text-[#52525B] mt-2 line-clamp-2 leading-relaxed">
                    {service.shortDescription}
                  </p>
                  <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#121212]">
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-[#52525B]">Mulai dari</span>
                      <span className="text-base font-bold text-[#121212] font-mono tabular-nums whitespace-nowrap">
                        {formatIDR(service.startingPrice)}
                      </span>
                    </div>
                    <Button size="sm" variant="accent" className="shrink-0" onClick={() => navigate(`/layanan/${service.slug}`)}>
                      Pesan Sekarang
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* E. Creative Portfolio */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeader
          eyebrow="Creative Portfolio"
          title="Karya pilihan yang dirancang untuk berdampak"
          action={
            <div className="flex flex-wrap items-center gap-2">
              {portfolioCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedPortfolioCat(cat)}
                  className={`px-3.5 py-2 text-xs font-bold border-2 border-[#121212] transition-all whitespace-nowrap shrink-0 ${
                    selectedPortfolioCat === cat
                      ? 'bg-[#121212] text-[#F7B85D] shadow-[3px_3px_0px_#6B4C9A]'
                      : 'bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#EAE0F8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPortfolio.map((item) => (
            <Link
              key={item.id}
              to={`/portfolio?item=${item.slug}`}
              className="soft-card soft-card-hover overflow-hidden group block"
            >
              <div className="aspect-[16/10] bg-[#EAE0F8] border-b-2 border-[#121212] overflow-hidden">
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-bold text-[#52525B]">
                  <span>{item.category}</span>
                  {item.year && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.year}</span>
                    </>
                  )}
                </p>
                <h3 className="text-xl font-extrabold text-[#121212] mt-1 group-hover:text-[#6B4C9A] transition-colors">
                  {item.title}
                </h3>
                {item.impactMetric && (
                  <p className="text-sm font-bold text-[#6B4C9A] mt-2">{item.impactMetric}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* F. Blog & Insights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t-[3px] border-[#121212]">
        <SectionHeader
          eyebrow="Blog & Insights"
          title="Catatan strategi desain dan produk digital"
          action={
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#121212] bg-[#EAE0F8] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] px-4 py-2 hover:bg-[#F7B85D] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Baca Semua Artikel</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {latestPosts.map((post) => (
            <article key={post.id} className="soft-card soft-card-hover overflow-hidden flex flex-col">
              <Link
                to={`/blog/${post.slug}`}
                className="block aspect-[4/3] bg-[#EAE0F8] border-b-2 border-[#121212] overflow-hidden"
              >
                <SafeImage src={post.thumbnail} alt={post.title} className="w-full h-full" />
              </Link>
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs font-bold text-[#52525B] mb-2">
                  <span>{post.categoryName}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{formatDateID(post.publishedAt || post.createdAt)}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{post.readingTime || 4} menit baca</span>
                </p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="text-base font-extrabold text-[#121212] hover:text-[#6B4C9A] transition-colors line-clamp-2"
                >
                  {post.title}
                </Link>
                <p className="text-sm font-medium text-[#52525B] mt-2 line-clamp-2 leading-relaxed">{post.excerpt}</p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#6B4C9A] hover:underline"
                >
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* G. About Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t-[3px] border-[#121212]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-extrabold tracking-wide uppercase text-[#6B4C9A] mb-2">Tentang Sapalewa</p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#121212] leading-tight">
              {siteSettings.aboutHeadline}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[15px] font-medium text-[#52525B] leading-relaxed">{siteSettings.aboutBody}</p>
            <div className="grid grid-cols-3 gap-3 sm:gap-5">
              <div className="bg-[#EAE0F8] border-2 border-[#121212] shadow-[4px_4px_0px_#121212] p-4">
                <p className="text-xl sm:text-3xl font-extrabold text-[#121212] font-mono tabular-nums">120+</p>
                <p className="text-xs font-bold text-[#121212] mt-1">Proyek selesai</p>
              </div>
              <div className="bg-[#FDE047] border-2 border-[#121212] shadow-[4px_4px_0px_#121212] p-4">
                <p className="text-xl sm:text-3xl font-extrabold text-[#121212] font-mono tabular-nums">40+</p>
                <p className="text-xs font-bold text-[#121212] mt-1">Aset digital</p>
              </div>
              <div className="bg-[#A7F3D0] border-2 border-[#121212] shadow-[4px_4px_0px_#121212] p-4">
                <p className="text-xl sm:text-3xl font-extrabold text-[#121212] font-mono tabular-nums">3–14 hr</p>
                <p className="text-xs font-bold text-[#121212] mt-1">Estimasi kerja</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-[#C4B5FD] border-[3px] border-[#121212] shadow-[8px_8px_0px_#121212] px-6 py-12 sm:px-12 sm:py-16 text-center space-y-5">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#121212] max-w-2xl mx-auto">
            {siteSettings.ctaHeadline}
          </h2>
          <p className="text-sm sm:text-base font-medium text-[#121212]/85 max-w-xl mx-auto leading-relaxed">
            {siteSettings.ctaSubheadline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button size="lg" onClick={() => navigate('/layanan')}>
              Mulai Project
            </Button>
            <Button variant="accent" size="lg" onClick={() => navigate('/kontak')}>
              Hubungi Kami
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
