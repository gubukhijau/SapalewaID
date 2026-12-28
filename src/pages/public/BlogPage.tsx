import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Search, Share2 } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDateID, safeHref } from '../../lib/utils';
import { Button, EmptyState, SafeImage } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';

export function BlogPage({ initialCategory }: { initialCategory?: string }) {
  const { blogPosts, blogCategories } = useData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory || 'all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return blogPosts.filter((post) => {
      if (category !== 'all' && post.categorySlug !== category) return false;
      if (q && !post.title.toLowerCase().includes(q) && !post.excerpt.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [blogPosts, search, category]);

  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">Blog &amp; Insights</p>
            <h1 className="font-display-playful text-3xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4]">
              Cerita &amp; Wawasan Kreatif
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
              Artikel praktis seputar strategi identitas visual, sistem desain, serta pengelolaan aset kreatif modern.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E5EBE7] dark:border-[#28332E]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                category === 'all'
                  ? 'bg-[#2B302C] text-white dark:bg-[#A8DACB] dark:text-[#111614]'
                  : 'bg-[#F0F5F2] dark:bg-[#1C2622] text-[#5C6660] dark:text-[#B4C2BC] hover:bg-[#E1ECE6] dark:hover:bg-[#25322D]'
              }`}
            >
              Semua
            </button>
            {blogCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                  category === cat.slug
                    ? 'bg-[#2B302C] text-white dark:bg-[#A8DACB] dark:text-[#111614]'
                    : 'bg-[#F0F5F2] dark:bg-[#1C2622] text-[#5C6660] dark:text-[#B4C2BC] hover:bg-[#E1ECE6] dark:hover:bg-[#25322D]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#5C6660] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari artikel..."
              className="w-full md:w-64 pl-10 pr-4 py-2 text-sm rounded-full bg-[#F5F7F6] dark:bg-[#18201D] border border-[#DCE5DF] dark:border-[#2E3A34] text-[#2B302C] dark:text-[#F2F6F4]"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" />}
            title="Artikel belum ditemukan"
            description="Coba gunakan kata kunci pencarian atau kategori lain."
          />
        ) : (
          <div className="bg-[#F5F7F6] dark:bg-[#151B18] border border-[#E5EBE7] dark:border-[#222D28] rounded-[20px] p-4 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {filtered.map((post, idx) => (
                <article
                  key={post.id}
                  className="bg-white dark:bg-[#19201D] border border-[#E6ECE8] dark:border-[#28332E] rounded-[16px] overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-16px_rgba(43,48,44,0.22)] transition-all duration-200"
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className={`block aspect-[4/3] overflow-hidden ${
                      idx % 2 === 0 ? 'bg-[#DCEEE8] dark:bg-[#1E312A]' : 'bg-[#F0E8DE] dark:bg-[#24211C]'
                    }`}
                  >
                    <SafeImage
                      src={post.thumbnail}
                      alt={post.title}
                      className="w-full h-full transition-transform duration-300 hover:scale-[1.04]"
                    />
                  </Link>
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC] mb-1.5">
                      <span>{post.categoryName}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{formatDateID(post.publishedAt || post.createdAt)}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{post.readingTime || 4} mnt</span>
                    </p>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4] hover:underline line-clamp-2"
                    >
                      {post.title}
                    </Link>
                    <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC] mt-2 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline"
                    >
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        <AdSlot slotKey="infeed" variant="infeed" />
      </div>
    </div>
  );
}

function SocialGlyph({ name }: { name: 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'twitter' | 'linkedin' | 'behance' }) {
  switch (name) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.76 2 12 2 12s0 3.24.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.42-4.81zM10 15V9l5.2 3-5.2 3z" />
        </svg>
      );
    case 'twitter':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2H21.5l-7.11 8.127L22.75 22h-6.54l-5.12-6.697L5.23 22H1.97l7.61-8.7L1.5 2h6.71l4.63 6.122L18.244 2zm-1.14 18h1.8L7.23 3.89H5.3L17.104 20z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19h3.38V8.5zM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92zM20.44 12.97c0-3.03-1.62-4.44-3.78-4.44-1.74 0-2.52.96-2.96 1.63V8.5h-3.38c.04.93 0 10.5 0 10.5h3.38v-5.86c0-.31.02-.63.11-.85.25-.63.82-1.28 1.78-1.28 1.26 0 1.76.96 1.76 2.37V19h3.38l-.01-6.03z" />
        </svg>
      );
    case 'behance':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor" aria-hidden="true">
          <path d="M22 7h-7V5h7v2zm-13.5 4.2c.9-.4 1.5-1.2 1.5-2.3 0-2.1-1.6-2.9-3.9-2.9H2v12h4.4c2.4 0 4.3-1.1 4.3-3.5 0-1.6-.8-2.9-2.2-3.3zM4.7 8.1h1.7c.9 0 1.5.4 1.5 1.2 0 .9-.6 1.3-1.5 1.3H4.7V8.1zm1.9 7.8H4.7v-3h2c1.1 0 1.7.5 1.7 1.5 0 1-.7 1.5-1.8 1.5zm12-6.1c-2.6 0-4.4 1.9-4.4 4.7 0 2.9 1.7 4.6 4.5 4.6 2 0 3.5-.9 4.1-2.7h-2.2c-.3.6-.9 1-1.8 1-1.3 0-2-.8-2.1-2.2h6.3c.2-3-1.2-5.4-4.4-5.4zm-1.9 3.7c.2-1.1.9-1.9 2-1.9 1.1 0 1.8.8 1.9 1.9h-3.9z" />
        </svg>
      );
  }
}

function ArticleSidebar({ activeCategorySlug }: { activeCategorySlug: string }) {
  const { blogCategories, blogPosts, siteSettings } = useData();

  type SocialKey = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'twitter' | 'linkedin' | 'behance';
  const allSocialLinks: { key: SocialKey; label: string; href: string | null }[] = [
    { key: 'instagram', label: 'Instagram', href: safeHref(siteSettings.instagramUrl) },
    { key: 'facebook', label: 'Facebook', href: safeHref(siteSettings.facebookUrl) },
    { key: 'tiktok', label: 'TikTok', href: safeHref(siteSettings.tiktokUrl) },
    { key: 'youtube', label: 'YouTube', href: safeHref(siteSettings.youtubeUrl) },
    { key: 'twitter', label: 'X / Twitter', href: safeHref(siteSettings.twitterUrl) },
    { key: 'linkedin', label: 'LinkedIn', href: safeHref(siteSettings.linkedinUrl) },
    { key: 'behance', label: 'Behance', href: safeHref(siteSettings.behanceUrl) },
  ];
  const socialLinks = allSocialLinks.filter((item): item is { key: SocialKey; label: string; href: string } => Boolean(item.href));

  return (
    <div className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto space-y-6 lg:pr-0.5">
      {/* 1. Sticky Ad Slot at the very top of sidebar */}
      <AdSlot slotKey="articleSidebar" variant="sidebar" />

      {/* 2. Blog Categories */}
      <section className="soft-card p-5 space-y-3" aria-label="Kategori artikel">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5EBE7] dark:border-[#28332E]">
          <h2 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Kategori</h2>
          <Link
            to="/blog"
            className="text-[11px] font-semibold text-[#42574D] dark:text-[#A8DACB] hover:underline"
          >
            Semua
          </Link>
        </div>
        <ul className="space-y-1">
          {blogCategories.map((cat) => {
            const count = blogPosts.filter((p) => p.categorySlug === cat.slug).length;
            const isActive = cat.slug === activeCategorySlug;
            return (
              <li key={cat.id}>
                <Link
                  to={`/category/${encodeURIComponent(cat.slug)}`}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-[12px] text-sm transition-colors ${
                    isActive
                      ? 'bg-[#DCEEE8] dark:bg-[#1E312A] text-[#2B302C] dark:text-[#E6F4EF] font-semibold'
                      : 'text-[#4C5A53] dark:text-[#C4D1CB] hover:bg-[#F5F7F6] dark:hover:bg-[#1D2521] hover:text-[#2B302C] dark:hover:text-[#F2F6F4]'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-[#6B7670] dark:text-[#8E9F96] shrink-0">
                    {count}
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 3. Social Media Icons (configured in Admin → Pengaturan Umum) */}
      <section className="soft-card p-5 space-y-3" aria-label="Media sosial">
        <h2 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] pb-2.5 border-b border-[#E5EBE7] dark:border-[#28332E]">
          Ikuti Kami
        </h2>
        {socialLinks.length > 0 ? (
          <div className="flex flex-wrap gap-2.5">
            {socialLinks.map((item, idx) => (
              <a
                key={item.key}
                href={item.href!}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                title={item.label}
                className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-150 hover:-translate-y-0.5 ${
                  idx % 2 === 0
                    ? 'bg-[#DCEEE8] dark:bg-[#1E312A] border-[#C6DFD6] dark:border-[#2B4339] text-[#2B302C] dark:text-[#A8DACB] hover:bg-[#2B302C] hover:text-white dark:hover:bg-[#A8DACB] dark:hover:text-[#111614]'
                    : 'bg-[#F0E8DE] dark:bg-[#25211C] border-[#E3D8C8] dark:border-[#363028] text-[#2B302C] dark:text-[#E5DACB] hover:bg-[#2B302C] hover:text-white dark:hover:bg-[#A8DACB] dark:hover:text-[#111614]'
                }`}
              >
                <SocialGlyph name={item.key} />
              </a>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#5C6660] dark:text-[#8E9F96]">
            Atur tautan media sosial melalui menu Admin CMS → Pengaturan Umum.
          </p>
        )}
      </section>
    </div>
  );
}

export function BlogDetailPage({ slug }: { slug: string }) {
  const { blogPosts } = useData();
  const { showToast } = useToast();
  const { navigate } = useRouter();
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="Artikel tidak ditemukan"
          description="Artikel yang Anda buka tidak tersedia."
          action={<Button onClick={() => navigate('/blog')}>Kembali ke Blog</Button>}
        />
      </div>
    );
  }

  const related = blogPosts.filter((p) => p.id !== post.id).slice(0, 3);
  const paragraphs = post.content.split(/\n\n+/).filter(Boolean);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/blog/${post.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Tautan artikel disalin ke clipboard.', 'success');
    } catch {
      showToast('Salin tautan secara manual dari bilah alamat.', 'info');
    }
  };

  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Blog</span>
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <article className="lg:col-span-8 min-w-0 space-y-8">
          <header className="sunny-hero-gradient rounded-[20px] p-6 sm:p-10 space-y-4 border border-[#E1EAE5] dark:border-[#24312B]">
            <p className="text-xs font-medium text-[#42574D] dark:text-[#A8DACB]">
              <span>{post.categoryName}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{formatDateID(post.publishedAt || post.createdAt)}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{post.readingTime || 4} menit baca</span>
            </p>
            <h1 className="font-display-playful text-2xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4]">
              {post.title}
            </h1>
            <p className="text-sm sm:text-base text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
              {post.excerpt}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#2B302C]/10 dark:border-[#A8DACB]/20">
              <span className="text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB]">
                Oleh {post.authorName || 'Tim Sapalewa'}
              </span>
              <Button variant="outline" size="sm" className="bg-white/90 dark:bg-[#19201D]" onClick={handleShare}>
                <Share2 className="w-3.5 h-3.5" />
                <span>Bagikan</span>
              </Button>
            </div>
          </header>

          <div className="rounded-[18px] overflow-hidden border border-[#E5EBE7] dark:border-[#28332E] bg-[#F0E8DE] dark:bg-[#24211C] aspect-[16/9]">
            <SafeImage src={post.thumbnail} alt={post.title} className="w-full h-full" />
          </div>

          <AdSlot slotKey="articleTop" variant="compact" />

          <div className="soft-card p-6 sm:p-10 space-y-5 text-[16px] text-[#2B302C] dark:text-[#E5EFEA] leading-[1.82]">
            {paragraphs.map((para, idx) => {
              const middleIndex = Math.max(0, Math.floor(paragraphs.length / 2) - 1);
              const showMiddleAd = paragraphs.length >= 2 && idx === middleIndex;
              return (
                <React.Fragment key={idx}>
                  <p>{para}</p>
                  {showMiddleAd && (
                    <div className="py-2">
                      <AdSlot slotKey="articleMiddle" variant="infeed" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}

            {post.tags && post.tags.length > 0 && (
              <div className="pt-6 border-t border-[#E5EBE7] dark:border-[#28332E] flex flex-wrap items-center gap-3 text-xs text-[#5C6660] dark:text-[#A8DACB]">
                {post.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
            )}
          </div>

          <AdSlot slotKey="articleBottom" variant="detail" />

          {related.length > 0 && (
            <section className="bg-[#CFE7E0] dark:bg-[#1B2B25] rounded-[20px] p-6 sm:p-8 space-y-5">
              <h2 className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">Artikel Terkait</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    to={`/blog/${item.slug}`}
                    className="bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] rounded-[14px] p-4 block hover:-translate-y-0.5 transition-transform"
                  >
                    <p className="text-[11px] text-[#5C6660] dark:text-[#A8DACB]">
                      {item.categoryName} · {item.readingTime || 4} mnt
                    </p>
                    <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] mt-1.5 line-clamp-2 hover:underline">
                      {item.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        <aside className="lg:col-span-4 min-w-0 lg:self-stretch" aria-label="Sidebar artikel">
          <ArticleSidebar activeCategorySlug={post.categorySlug} />
        </aside>
      </div>
    </div>
  );
}
