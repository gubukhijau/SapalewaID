import React, { useMemo, useState } from 'react';
import { ArrowRight, Heart, ShoppingCart } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { STUDIO_IMAGES } from '../../data/starterData';
import { formatDateID, formatIDR, slugify } from '../../lib/utils';
import { Button, SafeImage, SectionHeader, SkeletonCard } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';

export function HomePage() {
  const {
    products,
    productCategories,
    services,
    serviceCategories,
    portfolio,
    blogPosts,
    blogCategories,
    toolboxItems,
    siteSettings,
    loading,
  } = useData();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();
  const { navigate } = useRouter();

  const [heroSlide, setHeroSlide] = useState(0);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [catFilter, setCatFilter] = useState<'all' | 'product' | 'service' | 'blog' | 'toolbox'>('all');

  const homeCategories = useMemo(() => {
    const hiddenSet = new Set(
      (siteSettings.homeCategoriesHidden || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    );

    type HomeCatItem = {
      key: string;
      type: 'product' | 'service' | 'blog' | 'toolbox';
      name: string;
      to: string;
    };

    const list: HomeCatItem[] = [];

    if (siteSettings.homeCategoriesShowProducts !== false) {
      productCategories.forEach((cat) => {
        const key = `product:${cat.slug}`;
        if (!hiddenSet.has(key)) {
          list.push({
            key,
            type: 'product',
            name: cat.name,
            to: `/kategori/${cat.slug}`,
          });
        }
      });
    }

    if (siteSettings.homeCategoriesShowServices !== false) {
      serviceCategories.forEach((cat) => {
        const key = `service:${cat.slug}`;
        if (!hiddenSet.has(key)) {
          list.push({
            key,
            type: 'service',
            name: cat.name,
            to: `/layanan?category=${encodeURIComponent(cat.slug)}`,
          });
        }
      });
    }

    if (siteSettings.homeCategoriesShowBlog !== false) {
      blogCategories.forEach((cat) => {
        const key = `blog:${cat.slug}`;
        if (!hiddenSet.has(key)) {
          list.push({
            key,
            type: 'blog',
            name: cat.name,
            to: `/category/${cat.slug}`,
          });
        }
      });
    }

    if (siteSettings.homeCategoriesShowToolbox !== false) {
      const seen = new Set<string>();
      toolboxItems.forEach((item) => {
        const catName = item.category.trim();
        if (!catName || seen.has(catName)) return;
        seen.add(catName);
        const key = `toolbox:${slugify(catName)}`;
        if (!hiddenSet.has(key)) {
          list.push({
            key,
            type: 'toolbox',
            name: catName,
            to: `/tool-box?category=${encodeURIComponent(catName)}`,
          });
        }
      });
    }

    return list;
  }, [
    productCategories,
    serviceCategories,
    blogCategories,
    toolboxItems,
    siteSettings.homeCategoriesHidden,
    siteSettings.homeCategoriesShowProducts,
    siteSettings.homeCategoriesShowServices,
    siteSettings.homeCategoriesShowBlog,
    siteSettings.homeCategoriesShowToolbox,
  ]);

  const activeCategoryTabs = useMemo(() => {
    const counts: Record<'product' | 'service' | 'blog' | 'toolbox', number> = {
      product: 0,
      service: 0,
      blog: 0,
      toolbox: 0,
    };
    homeCategories.forEach((c) => {
      counts[c.type] += 1;
    });
    const tabs: { id: 'all' | 'product' | 'service' | 'blog' | 'toolbox'; label: string }[] = [
      { id: 'all', label: 'Semua' },
    ];
    if (counts.product > 0) tabs.push({ id: 'product', label: 'Produk' });
    if (counts.service > 0) tabs.push({ id: 'service', label: 'Layanan' });
    if (counts.blog > 0) tabs.push({ id: 'blog', label: 'Blog' });
    if (counts.toolbox > 0) tabs.push({ id: 'toolbox', label: 'Tool Box' });
    return tabs;
  }, [homeCategories]);

  const displayedHomeCategories = useMemo(() => {
    const effectiveFilter = activeCategoryTabs.some((t) => t.id === catFilter) ? catFilter : 'all';
    const filtered =
      effectiveFilter === 'all'
        ? homeCategories
        : homeCategories.filter((c) => c.type === effectiveFilter);
    const maxCount = Number(siteSettings.homeCategoriesLimit ?? 0);
    return maxCount > 0 ? filtered.slice(0, maxCount) : filtered;
  }, [homeCategories, activeCategoryTabs, catFilter, siteSettings.homeCategoriesLimit]);

  const activeCategorySectionLink = useMemo(() => {
    if (catFilter === 'service') return { to: '/layanan', label: 'Semua layanan' };
    if (catFilter === 'blog') return { to: '/blog', label: 'Semua artikel' };
    if (catFilter === 'toolbox') return { to: '/tool-box', label: 'Semua tool' };
    return { to: '/produk', label: 'Lihat semua' };
  }, [catFilter]);

  const activeProducts = products.filter((p) => p.active);
  const featuredProducts = activeProducts.filter((p) => p.featured);
  const popularProducts = (featuredProducts.length >= 4 ? featuredProducts : activeProducts).slice(0, 4);
  const bestSellProducts =
    activeProducts.length > 4
      ? activeProducts.slice(0, 4).reverse()
      : popularProducts.slice(0, 4);
  const displayServices = services.filter((s) => s.active).slice(0, 3);
  const displayPortfolio = portfolio.slice(0, 2);
  const latestPosts = blogPosts.slice(0, 3);

  const heroSlides = [
    {
      headline: siteSettings.heroHeadline || 'Desain Segar\nDiskon Spesial',
      subheadline:
        siteSettings.heroSubheadline ||
        'Template digital siap pakai dan jasa desain profesional dengan tampilan bersih, rapi, dan siap mendongkrak brand Anda.',
      image: siteSettings.heroImage || STUDIO_IMAGES.brandKit,
      cardTitle: siteSettings.heroCardTitle || 'SAPALEWA Creative Pack',
      cardSubtitle: siteSettings.heroCardSubtitle || 'Siap pakai & mudah diedit',
      ctaLabel: siteSettings.heroPrimaryCtaLabel || 'Jelajahi Produk',
      ctaLink: siteSettings.heroPrimaryCtaLink || '/produk',
    },
    {
      headline: siteSettings.heroAccentLine || 'Karya Lebih Rapi\nUntuk Brand Anda',
      subheadline:
        'Koleksi UI kit, template media sosial, dan identitas visual yang dikurasi khusus oleh tim kreatif Sapalewa.',
      image: siteSettings.heroSecondaryImage || STUDIO_IMAGES.social,
      cardTitle: 'Social & UI Starter Kit',
      cardSubtitle: 'Rapi untuk kampanye & produk',
      ctaLabel: siteSettings.heroSecondaryCtaLabel || 'Lihat Layanan',
      ctaLink: siteSettings.heroSecondaryCtaLink || '/layanan',
    },
    {
      headline: siteSettings.featureHeadline || 'Layanan Custom\nStudio Kreatif',
      subheadline:
        siteSettings.featureBody ||
        'Butuh identitas visual, kemasan produk, atau website unik? Tim studio kami siap merancangnya dari nol.',
      image: siteSettings.featureImage || STUDIO_IMAGES.brandingService,
      cardTitle: 'Studio Branding & Web',
      cardSubtitle: 'Pantau progres di dashboard',
      ctaLabel: siteSettings.featureCtaLabel || 'Pesan Sekarang',
      ctaLink: siteSettings.featureCtaLink || '/layanan',
    },
  ];

  const currentHero = heroSlides[heroSlide % heroSlides.length];

  const toggleLike = (id: string, name: string) => {
    setLikedIds((prev) => {
      const exists = prev.includes(id);
      showToast(
        exists ? `${name} dihapus dari favorit.` : `${name} disimpan ke favorit.`,
        'success',
      );
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const renderProductCard = (product: (typeof activeProducts)[number], surfaceBg = 'bg-[#F0E8DE] dark:bg-[#24211C]') => {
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
        <div className={`relative aspect-[4/3] rounded-[12px] overflow-hidden ${surfaceBg}`}>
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
          {hasDiscount && (
            <span className="text-[11px] font-mono text-[#7C8780] dark:text-[#8E9F96] line-through tabular-nums mt-1">
              {formatIDR(product.price)}
            </span>
          )}
          <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold font-mono tabular-nums text-[#2B302C] dark:text-[#F2F6F4] whitespace-nowrap">
              {formatIDR(finalPrice)}
            </span>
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
  };

  return (
    <div className="bg-white dark:bg-[#111614] transition-colors">
      {/* 1. Split Sage-Mint & Warm Sand Hero Banner matching the reference */}
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              {siteSettings.heroEyebrow && (
                <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">
                  {siteSettings.heroEyebrow}
                </p>
              )}
              <h1 className="font-display-playful text-[clamp(2.15rem,4.5vw,3.4rem)] text-[#2B302C] dark:text-[#F2F6F4] whitespace-pre-line">
                {currentHero.headline}
              </h1>
              <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] max-w-md leading-relaxed">
                {currentHero.subheadline}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button size="lg" onClick={() => navigate(currentHero.ctaLink)}>
                  <span>{currentHero.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-white/90 dark:bg-[#19201D]/90"
                  onClick={() => navigate(siteSettings.heroSecondaryCtaLink || '/layanan')}
                >
                  {siteSettings.heroSecondaryCtaLabel || 'Konsultasi'}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[440px]">
                <div className="bg-white dark:bg-[#19201D] rounded-[18px] p-3 border border-[#E5EBE7] dark:border-[#28332E] shadow-[0_18px_42px_-22px_rgba(43,48,44,0.28)]">
                  <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden bg-[#F0E8DE] dark:bg-[#24211C]">
                    <SafeImage
                      src={currentHero.image}
                      alt={currentHero.cardTitle}
                      className="w-full h-full"
                    />
                    <button
                      type="button"
                      aria-label="Simpan ke favorit"
                      onClick={() => toggleLike(`hero_${heroSlide}`, currentHero.cardTitle)}
                      className={`w-9 h-9 rounded-full bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] flex items-center justify-center absolute top-3 right-3 shadow-sm transition-colors ${
                        likedIds.includes(`hero_${heroSlide}`)
                          ? 'text-[#D96B52]'
                          : 'text-[#5C6660] hover:text-[#D96B52]'
                      }`}
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={likedIds.includes(`hero_${heroSlide}`) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                  <div className="pt-3 px-1 pb-0.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] truncate">
                        {currentHero.cardTitle}
                      </p>
                      <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC] truncate">
                        {currentHero.cardSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(currentHero.ctaLink)}
                      className="text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline whitespace-nowrap shrink-0"
                    >
                      Lihat →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Slide indicator dots matching the reference hero */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.cardTitle}
                type="button"
                aria-label={`Slide ${idx + 1}: ${slide.cardTitle}`}
                onClick={() => setHeroSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  heroSlide === idx
                    ? 'w-7 bg-[#2B302C] dark:bg-[#A8DACB]'
                    : 'w-2 bg-[#2B302C]/25 dark:bg-[#A8DACB]/30 hover:bg-[#2B302C]/50'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Featured Categories (Text-only rounded chips matching reference, no icons) */}
      {homeCategories.length > 0 && (
        <section className="bg-[#F4F6F8] py-10 sm:py-12 border-b border-[#E5EAEF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              title={siteSettings.homeCategoriesTitle || 'Kategori Pilihan'}
              action={
                <Link
                  to={activeCategorySectionLink.to}
                  className="text-xs sm:text-sm font-semibold text-[#2B302C] hover:underline whitespace-nowrap"
                >
                  {activeCategorySectionLink.label}
                </Link>
              }
            />

            {activeCategoryTabs.length > 2 && (
              <div
                className="flex flex-wrap items-center gap-2 mb-5"
                role="tablist"
                aria-label="Filter sumber kategori"
              >
                {activeCategoryTabs.map((tab) => {
                  const active =
                    (activeCategoryTabs.some((t) => t.id === catFilter) ? catFilter : 'all') === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCatFilter(tab.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#2B302C] text-white'
                          : 'bg-white border border-[#E2E7EC] text-[#5C6660] hover:border-[#2B302C] hover:text-[#2B302C]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {displayedHomeCategories.map((cat) => (
                <Link
                  key={cat.key}
                  to={cat.to}
                  className="inline-flex items-center justify-center rounded-[10px] bg-white border border-[#DFE5EB] px-4 sm:px-5 py-2.5 sm:py-3 text-[13px] sm:text-sm font-semibold text-[#1B211E] whitespace-nowrap transition-all duration-150 hover:border-[#2B302C] hover:shadow-[0_4px_12px_-6px_rgba(27,33,30,0.16)]"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Popular Products (Light mist surface band, 4-col desktop / 2-col mobile) */}
      <section className="bg-[#F5F7F6] dark:bg-[#151B18] border-y border-[#E9EFEA] dark:border-[#222D28] py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            centered
            title="Produk Populer"
            action={
              <Link
                to="/produk"
                className="text-xs sm:text-sm font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline whitespace-nowrap"
              >
                Lihat semua
              </Link>
            }
          />

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {popularProducts.map((product) => renderProductCard(product))}
            </div>
          )}
        </div>
      </section>

      {/* Mid-page Ad Slot (Sage & White reference-matched band) */}
      <section className="bg-white dark:bg-[#111614] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdSlot slotKey="top" variant="infeed" />
        </div>
      </section>

      {/* 4. Daily Best Sells (Warm sand band: left tall promo card + right 2x2 product grid) */}
      <section className="bg-[#EAE1D5] dark:bg-[#1E1C18] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            centered
            title="Pilihan Terbaik"
            action={
              <Link
                to="/produk"
                className="text-xs sm:text-sm font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline whitespace-nowrap"
              >
                Lihat semua
              </Link>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left tall editorial card matching "Bring nature into your home" */}
            <article className="lg:col-span-5 rounded-[18px] overflow-hidden border border-[#DDD4C6] dark:border-[#322E27] bg-[#CFE7E0] dark:bg-[#1B2B25] flex flex-col">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-[56%] overflow-hidden bg-white dark:bg-[#19201D]">
                <SafeImage
                  src={siteSettings.featureImage || STUDIO_IMAGES.brandingService}
                  alt={siteSettings.featureHeadline || 'Studio kreatif Sapalewa'}
                  className="w-full h-full"
                />
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-center items-start space-y-3">
                <p className="text-xs font-semibold text-[#3C564B] dark:text-[#A8DACB]">
                  {siteSettings.featureEyebrow || 'Layanan Custom Studio'}
                </p>
                <h3 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#2B302C] dark:text-[#F2F6F4] leading-tight whitespace-pre-line">
                  {siteSettings.featureHeadline || 'Wujudkan identitas visual terbaik brand Anda'}
                </h3>
                <p className="text-sm text-[#43564D] dark:text-[#C5D8D0] leading-relaxed max-w-sm">
                  {siteSettings.featureBody ||
                    'Butuh identitas visual, kemasan produk, atau website yang rapi dan unik? Tim kami siap merancangnya dari nol.'}
                </p>
                <div className="pt-2">
                  <Button
                    variant="outline"
                    className="bg-white text-[#2B302C] border-white hover:bg-[#F5F7F6] dark:bg-[#A8DACB] dark:text-[#111614] dark:border-[#A8DACB]"
                    onClick={() => navigate(siteSettings.featureCtaLink || '/layanan')}
                  >
                    <span>{siteSettings.featureCtaLabel || 'Pesan Sekarang'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </article>

            {/* Right 2x2 product grid */}
            <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-5">
              {bestSellProducts.map((product) =>
                renderProductCard(product, 'bg-[#F6F7F6] dark:bg-[#222B27]'),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Deals Of The Day / Layanan & Artikel Pilihan (Crisp white band) */}
      <section className="bg-white dark:bg-[#111614] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Services */}
          <div>
            <SectionHeader
              centered
              title="Layanan Studio Pilihan"
              action={
                <Link
                  to="/layanan"
                  className="text-xs sm:text-sm font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline whitespace-nowrap"
                >
                  Lihat semua
                </Link>
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {displayServices.map((service) => (
                <article
                  key={service.id}
                  className="soft-card soft-card-hover overflow-hidden flex flex-col"
                >
                  <Link
                    to={`/layanan/${service.slug}`}
                    className="block aspect-[4/3] bg-[#F0E8DE] dark:bg-[#24211C] overflow-hidden"
                  >
                    <SafeImage
                      src={service.coverImage}
                      alt={service.name}
                      className="w-full h-full transition-transform duration-300 hover:scale-[1.04]"
                    />
                  </Link>
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC] mb-1">
                      <span>{service.categoryName}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{service.estimatedDays || '5–7 hari kerja'}</span>
                    </p>
                    <Link
                      to={`/layanan/${service.slug}`}
                      className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4] hover:underline"
                    >
                      {service.name}
                    </Link>
                    <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC] mt-1.5 line-clamp-2 leading-relaxed">
                      {service.shortDescription}
                    </p>
                    <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#E5EBE7] dark:border-[#28332E]">
                      <span className="text-sm font-bold font-mono tabular-nums text-[#2B302C] dark:text-[#F2F6F4]">
                        {formatIDR(service.startingPrice)}
                      </span>
                      <Button size="sm" onClick={() => navigate(`/layanan/${service.slug}`)}>
                        Pesan
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Portfolio + Blog highlights */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">
                  Karya Pilihan
                </h2>
                <Link
                  to="/portfolio"
                  className="text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline"
                >
                  Lihat semua
                </Link>
              </div>
              <div className="space-y-4">
                {displayPortfolio.map((item) => (
                  <Link
                    key={item.id}
                    to={`/portfolio?item=${item.slug}`}
                    className="soft-card soft-card-hover p-3 flex items-center gap-4 group"
                  >
                    <div className="w-24 aspect-[4/3] rounded-[10px] overflow-hidden bg-[#F0E8DE] dark:bg-[#24211C] shrink-0">
                      <SafeImage src={item.image} alt={item.title} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC]">
                        {item.category}
                        {item.year ? ` · ${item.year}` : ''}
                      </p>
                      <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] truncate group-hover:underline mt-0.5">
                        {item.title}
                      </h3>
                      {item.impactMetric && (
                        <p className="text-xs font-semibold text-[#2F6B57] dark:text-[#A8DACB] mt-1 truncate">
                          {item.impactMetric}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl sm:text-2xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">
                  Artikel Terbaru
                </h2>
                <Link
                  to="/blog"
                  className="text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline"
                >
                  Baca semua
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {latestPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className="soft-card soft-card-hover p-2.5 flex flex-col group"
                  >
                    <div className="aspect-[4/3] rounded-[10px] overflow-hidden bg-[#E3F1EC] dark:bg-[#1E312A]">
                      <SafeImage src={post.thumbnail} alt={post.title} className="w-full h-full" />
                    </div>
                    <p className="text-[11px] text-[#5C6660] dark:text-[#B4C2BC] mt-2.5 px-0.5">
                      {post.categoryName} · {formatDateID(post.publishedAt || post.createdAt)}
                    </p>
                    <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] line-clamp-2 px-0.5 mt-1 group-hover:underline leading-snug">
                      {post.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
