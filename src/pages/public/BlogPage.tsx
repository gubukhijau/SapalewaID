import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search, Share2 } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDateID } from '../../lib/utils';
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
    <article className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Blog</span>
        </Link>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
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
      </div>
    </article>
  );
}
