import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Layers,
  MessageCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { STUDIO_IMAGES } from '../../data/starterData';
import { formatDateID, formatIDR } from '../../lib/utils';
import { Button, SafeImage, SectionHeader, SkeletonCard } from '../../components/ui/Primitives';

const CARD_SWATCHES = [
  'bg-[#FDBB4D]',
  'bg-[#84BD4F]',
  'bg-[#F18991]',
  'bg-[#8CC5E3]',
];

const TRUST_ITEMS = [
  { label: 'Kualitas Studio', icon: Award },
  { label: 'Siap Pakai', icon: CheckCircle2 },
  { label: 'File Editable', icon: Layers },
  { label: 'Support Ramah', icon: MessageCircle },
  { label: 'Transaksi Aman', icon: ShieldCheck },
  { label: 'Akses Instan', icon: Zap },
];

export function HomePage() {
  const { products, services, portfolio, blogPosts, siteSettings, loading } = useData();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const { navigate } = useRouter();

  const [selectedPortfolioCat, setSelectedPortfolioCat] = useState('Semua');

  const featuredProducts = products.filter((p) => p.active && p.featured).slice(0, 8);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.filter((p) => p.active).slice(0, 8);
  const displayServices = services.filter((s) => s.active).slice(0, 6);
  const portfolioCategories = ['Semua', ...Array.from(new Set(portfolio.map((p) => p.category)))];
  const filteredPortfolio =
    selectedPortfolioCat === 'Semua'
      ? portfolio.slice(0, 4)
      : portfolio.filter((p) => p.category === selectedPortfolioCat).slice(0, 4);
  const latestPosts = blogPosts.slice(0, 3);

  const heroEyebrow = siteSettings.heroEyebrow || 'Kreativitas Asli. Solusi Digital.';
  const heroHeadline = siteSettings.heroHeadline || 'Desain Cerdas';
  const heroAccentLine = siteSettings.heroAccentLine || 'Karya Lebih Cerah';
  const heroArtSrc = siteSettings.heroImage || STUDIO_IMAGES.brandKit;
  const heroSecondarySrc = siteSettings.heroSecondaryImage || STUDIO_IMAGES.social;
  const heroBadge = siteSettings.heroBadge || 'Best Seller';
  const heroCardTitle = siteSettings.heroCardTitle || 'SAPALEWA Creative Pack';
  const heroCardSubtitle = siteSettings.heroCardSubtitle || 'Kualitas agency, siap edit';
  const heroPrimaryCtaLabel = siteSettings.heroPrimaryCtaLabel || 'Jelajahi Produk';
  const heroPrimaryCtaLink = siteSettings.heroPrimaryCtaLink || '/produk';
  const heroSecondaryCtaLabel = siteSettings.heroSecondaryCtaLabel || 'Konsultasi Desain';
  const heroSecondaryCtaLink = siteSettings.heroSecondaryCtaLink || '/layanan';

  return (
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] transition-colors">
      {/* A. Sunny Yellow Hero Banner configured from Admin CMS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-6">
        <div className="sunny-hero-gradient relative rounded-[28px] overflow-hidden px-6 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16">
          {/* Subtle decorative radial warmth */}
          <div
            className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#FFF5B8]/55 dark:bg-[#FFD84D]/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/85 dark:text-[#FFD84D]">
                {heroEyebrow}
              </p>

              <div className="space-y-1.5">
                <h1 className="font-display-playful text-[clamp(2.35rem,5vw,4.15rem)] uppercase text-[#351F1A] dark:text-[#FFF8EC] whitespace-pre-line">
                  {heroHeadline}
                </h1>
                {heroAccentLine && (
                  <p className="font-script-accent text-[clamp(2.1rem,4.2vw,3.3rem)] font-bold leading-[0.98] text-[#351F1A] dark:text-[#FFD84D]">
                    {heroAccentLine}
                  </p>
                )}
              </div>

              <p className="text-sm sm:text-base font-medium text-[#351F1A]/80 dark:text-[#E5D5C8] max-w-md leading-relaxed pt-1">
                {siteSettings.heroSubheadline ||
                  'Template digital siap pakai dan jasa desain profesional dengan rasa visual yang segar, rapi, dan siap mendongkrak brand Anda.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="lg" onClick={() => navigate(heroPrimaryCtaLink)}>
                  <span>{heroPrimaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                {heroSecondaryCtaLabel && (
                  <Button
                    variant="outline"
                    size="lg"
                    className="bg-white/90 text-[#351F1A] border-[#351F1A]/15 hover:bg-white dark:bg-[#261B18]/80 dark:text-[#FFF8EC] dark:border-[#FFD84D]/30"
                    onClick={() => navigate(heroSecondaryCtaLink)}
                  >
                    {heroSecondaryCtaLabel}
                  </Button>
                )}
              </div>
            </div>

            {/* Right: Product showcase card collage */}
            <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end">
              <div className="relative w-full max-w-[440px]">
                {/* Secondary floating card behind */}
                <div className="hidden sm:block absolute -left-8 -bottom-4 w-44 aspect-[4/3] rounded-[20px] bg-white p-1.5 shadow-[0_18px_36px_-14px_rgba(53,31,26,0.28)] -rotate-6 z-0 overflow-hidden">
                  <div className="w-full h-full rounded-[14px] bg-[#84BD4F] p-1.5 overflow-hidden">
                    <SafeImage
                      src={heroSecondarySrc}
                      alt="Aset kreatif pilihan"
                      className="w-full h-full rounded-[10px]"
                    />
                  </div>
                </div>

                {/* Main hero visual */}
                <div className="relative z-10 rounded-[26px] bg-white dark:bg-[#261B18] p-2.5 shadow-[0_24px_50px_-18px_rgba(53,31,26,0.34)] rotate-2 hover:rotate-0 transition-transform duration-300">
                  <div className="aspect-[4/3] rounded-[18px] bg-[#FDBB4D] overflow-hidden relative">
                    <SafeImage
                      src={heroArtSrc}
                      alt={heroCardTitle}
                      className="w-full h-full"
                    />
                    {heroBadge && (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white text-[#351F1A] text-[11px] font-bold shadow-sm">
                        {heroBadge}
                      </span>
                    )}
                  </div>
                  <div className="px-2 pt-3 pb-1 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] truncate">
                        {heroCardTitle}
                      </p>
                      <p className="text-xs text-[#6D554B] dark:text-[#D2C0B4] truncate">
                        {heroCardSubtitle}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] text-[11px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Baru</span>
                    </span>
                  </div>
                </div>

                {/* Tiny cheerful decorative sun rays */}
                <div
                  className="hidden sm:flex flex-col gap-1.5 absolute -right-5 top-4 text-[#351F1A] dark:text-[#FFD84D]"
                  aria-hidden="true"
                >
                  <span className="w-5 h-0.5 bg-current rounded-full -rotate-12" />
                  <span className="w-7 h-0.5 bg-current rounded-full rotate-3" />
                  <span className="w-4 h-0.5 bg-current rounded-full rotate-12" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. 6-Item Espresso Circle Value Badges matching the reference strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-y-6 gap-x-2 sm:gap-x-0 md:divide-x divide-[#EFE6D5] dark:divide-[#3D2C26]">
          {TRUST_ITEMS.map(({ label, icon: Icon }) => (
            <div key={label} className="flex flex-col items-center text-center px-2 sm:px-3 gap-2.5">
              <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] flex items-center justify-center shadow-sm">
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC] leading-tight max-w-[96px]">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* C. Sunny Pastel Yellow Favorites Showcase Band with 4-color product cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="bg-[#FFE785] dark:bg-[#3A2B14] rounded-[28px] p-4 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/80 dark:text-[#FFD84D] mb-1">
                Favorit Kami
              </p>
              <h2 className="font-display-playful text-2xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.05] -rotate-1 origin-left inline-block">
                Produk Pilihan Anda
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

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {displayProducts.map((product, idx) => {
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
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* D. Value Story Band echoing "GOOD INGREDIENTS. GREAT TASTE." */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="font-display-playful text-3xl sm:text-[40px] uppercase leading-[1.03] text-[#351F1A] dark:text-[#FFF8EC] -rotate-2 origin-left">
              Karya Rapi.
              <br />
              Hasil Nyata.
            </h2>
            <div className="w-36 h-2 rounded-full bg-[#FFD84D] -rotate-2" aria-hidden="true" />
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  title: 'ASET TERKURASI',
                  desc: 'Setiap template disusun dengan grid presisi, tipografi modern, dan layer rapi.',
                  image: STUDIO_IMAGES.brandKit,
                  bg: 'bg-[#FDBB4D]',
                },
                {
                  title: 'GAYA KONSISTEN',
                  desc: 'Mudah disesuaikan dengan warna brand bisnis Anda tanpa merusak tata letak.',
                  image: STUDIO_IMAGES.packaging,
                  bg: 'bg-[#8CC5E3]',
                },
                {
                  title: 'SIAP PRODUKSI',
                  desc: 'Akses unduhan otomatis tersedia begitu pembayaran terverifikasi sistem.',
                  image: STUDIO_IMAGES.uiKit,
                  bg: 'bg-[#84BD4F]',
                },
              ].map((item) => (
                <div key={item.title} className="space-y-3 text-center sm:text-left">
                  <div className={`w-20 h-20 mx-auto sm:mx-0 rounded-[20px] ${item.bg} p-1.5 shadow-sm overflow-hidden`}>
                    <SafeImage src={item.image} alt={item.title} className="w-full h-full rounded-[14px]" />
                  </div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#351F1A] dark:text-[#FFF8EC]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6D554B] dark:text-[#D2C0B4] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex justify-center sm:justify-start">
              <Button onClick={() => navigate('/tentang-kami')}>
                <span>Pelajari Lebih</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* E. Split Feature Banner (Mint Panel, configurable from Admin CMS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[28px] overflow-hidden border border-[#EFE6D5] dark:border-[#3D2C26] shadow-[0_14px_32px_-18px_rgba(53,31,26,0.18)]">
          <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#FDBB4D] overflow-hidden">
            <SafeImage
              src={siteSettings.featureImage || STUDIO_IMAGES.brandingService}
              alt={siteSettings.featureHeadline || 'Layanan jasa desain custom Sapalewa'}
              className="w-full h-full"
            />
          </div>
          <div className="lg:col-span-6 bg-[#E4F2EA] dark:bg-[#1E3328] p-8 sm:p-12 flex flex-col justify-center items-start space-y-4">
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/75 dark:text-[#A9E0BE]">
              {siteSettings.featureEyebrow || 'Layanan Custom Studio'}
            </p>
            <h2 className="font-display-playful text-2xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] whitespace-pre-line">
              {siteSettings.featureHeadline || 'Segar, Berani,\nTak Terlupakan'}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#351F1A]/80 dark:text-[#D5E6DC] max-w-md leading-relaxed">
              {siteSettings.featureBody ||
                'Butuh identitas visual, kemasan produk, atau website yang unik? Tim studio kami siap merancangnya khusus dari nol untuk brand Anda.'}
            </p>
            <div className="pt-2">
              <Button onClick={() => navigate(siteSettings.featureCtaLink || '/layanan')}>
                <span>{siteSettings.featureCtaLabel || 'Pesan Sekarang'}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* F. Design Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <SectionHeader
          eyebrow="Layanan Studio"
          title="Jasa Desain Profesional"
          description="Pilih paket, kirim brief, pantau progres secara real-time, dan unduh file final di satu dashboard."
          action={
            <Link
              to="/layanan"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#351F1A] dark:text-[#FFD84D] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Semua Layanan</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayServices.map((service, index) => (
            <article key={service.id} className="soft-card soft-card-hover p-3 flex flex-col">
              <Link
                to={`/layanan/${service.slug}`}
                className={`block aspect-[4/3] rounded-[14px] overflow-hidden p-2 ${CARD_SWATCHES[index % CARD_SWATCHES.length]}`}
              >
                <div className="w-full h-full rounded-[10px] overflow-hidden">
                  <SafeImage src={service.coverImage} alt={service.name} className="w-full h-full" />
                </div>
              </Link>
              <div className="p-2.5 flex-1 flex flex-col">
                <p className="text-xs font-medium text-[#6D554B] dark:text-[#D2C0B4] mb-1">
                  <span>{String(index + 1).padStart(2, '0')}.</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{service.estimatedDays || '5–7 hari kerja'}</span>
                </p>
                <Link
                  to={`/layanan/${service.slug}`}
                  className="text-base font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:underline"
                >
                  {service.name}
                </Link>
                <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4] mt-1.5 line-clamp-2 leading-relaxed">
                  {service.shortDescription}
                </p>
                <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE6D5] dark:border-[#3D2C26]">
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#6D554B] dark:text-[#D2C0B4]">Mulai dari</span>
                    <span className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] font-mono tabular-nums whitespace-nowrap">
                      {formatIDR(service.startingPrice)}
                    </span>
                  </div>
                  <Button size="sm" onClick={() => navigate(`/layanan/${service.slug}`)}>
                    Pesan Sekarang
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* G. Creative Portfolio */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <SectionHeader
          eyebrow="Showcase & Portfolio"
          title="Karya Pilihan Kami"
          action={
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#FAF4E6] dark:bg-[#241A17] rounded-full border border-[#EFE6D5] dark:border-[#3D2C26]">
              {portfolioCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedPortfolioCat(cat)}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
                    selectedPortfolioCat === cat
                      ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A]'
                      : 'text-[#6D554B] dark:text-[#D2C0B4] hover:text-[#351F1A] dark:hover:text-[#FFF8EC]'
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
              className="soft-card soft-card-hover p-3 overflow-hidden group block"
            >
              <div className="aspect-[16/10] rounded-[14px] overflow-hidden bg-[#FAF4E6] dark:bg-[#352620]">
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-3">
                <p className="text-xs font-medium text-[#6D554B] dark:text-[#D2C0B4]">
                  <span>{item.category}</span>
                  {item.year && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.year}</span>
                    </>
                  )}
                </p>
                <h3 className="text-lg font-bold text-[#351F1A] dark:text-[#FFF8EC] mt-1 group-hover:underline">
                  {item.title}
                </h3>
                {item.impactMetric && (
                  <p className="text-sm font-bold text-[#5A8D33] dark:text-[#A3E674] mt-1.5">{item.impactMetric}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* H. Blog & Insights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <SectionHeader
          eyebrow="Blog & Insights"
          title="Cerita & Tips Desain"
          action={
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#351F1A] dark:text-[#FFD84D] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Baca Semua Artikel</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {latestPosts.map((post, idx) => (
            <article key={post.id} className="soft-card soft-card-hover p-3 flex flex-col">
              <Link
                to={`/blog/${post.slug}`}
                className={`block aspect-[4/3] rounded-[14px] overflow-hidden p-2 ${CARD_SWATCHES[(idx + 1) % CARD_SWATCHES.length]}`}
              >
                <div className="w-full h-full rounded-[10px] overflow-hidden">
                  <SafeImage src={post.thumbnail} alt={post.title} className="w-full h-full" />
                </div>
              </Link>
              <div className="p-2.5 flex-1 flex flex-col">
                <p className="text-xs font-medium text-[#6D554B] dark:text-[#D2C0B4] mb-1.5">
                  <span>{post.categoryName}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{formatDateID(post.publishedAt || post.createdAt)}</span>
                </p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="text-base font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:underline line-clamp-2"
                >
                  {post.title}
                </Link>
                <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4] mt-1.5 line-clamp-2 leading-relaxed">{post.excerpt}</p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="mt-auto pt-3 inline-flex items-center gap-1 text-xs font-bold text-[#351F1A] dark:text-[#FFD84D] hover:underline"
                >
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* I. Bottom Sunny CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="sunny-hero-gradient rounded-[28px] px-6 py-12 sm:px-12 sm:py-16 text-center space-y-5">
          <h2 className="font-display-playful text-2xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] max-w-2xl mx-auto -rotate-1">
            {siteSettings.ctaHeadline}
          </h2>
          <p className="text-sm sm:text-base font-medium text-[#351F1A]/80 dark:text-[#E5D5C8] max-w-xl mx-auto leading-relaxed">
            {siteSettings.ctaSubheadline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button size="lg" onClick={() => navigate('/layanan')}>
              <span>Mulai Project</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="bg-white text-[#351F1A] border-[#351F1A]/15 hover:bg-[#FFFDF7] dark:bg-[#261B18] dark:text-[#FFF8EC]"
              onClick={() => navigate('/kontak')}
            >
              Hubungi Kami
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
