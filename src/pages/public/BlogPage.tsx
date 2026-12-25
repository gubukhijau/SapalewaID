import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search, Share2 } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDateID } from '../../lib/utils';
import { Button, EmptyState, SafeImage } from '../../components/ui/Primitives';

const CARD_SWATCHES = [
  'bg-[#FDBB4D]',
  'bg-[#84BD4F]',
  'bg-[#F18991]',
  'bg-[#8CC5E3]',
];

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
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      {/* Sunny Yellow Header Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-6">
        <div className="sunny-hero-gradient rounded-[28px] p-7 sm:p-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/85 dark:text-[#FFD84D]">
              Blog &amp; Insights
            </p>
            <h1 className="font-display-playful text-3xl sm:text-5xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.02] -rotate-1 origin-left inline-block">
              Cerita &amp; Wawasan Kreatif
            </h1>
            <p className="font-script-accent text-2xl font-bold text-[#351F1A] dark:text-[#FFD84D]">
              Ide segar seputar branding, desain, dan produk digital
            </p>
            <p className="text-sm sm:text-[15px] text-[#351F1A]/80 dark:text-[#E5D5C8] leading-relaxed pt-1">
              Artikel praktis seputar strategi identitas visual, sistem desain, serta pengelolaan aset kreatif modern.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Filter + Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
                category === 'all'
                  ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A] shadow-sm'
                  : 'bg-[#FAF4E6] dark:bg-[#241A17] text-[#6D554B] dark:text-[#D2C0B4] hover:bg-[#F2E8D5] dark:hover:bg-[#332520]'
              }`}
            >
              Semua
            </button>
            {blogCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
                  category === cat.slug
                    ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A] shadow-sm'
                    : 'bg-[#FAF4E6] dark:bg-[#241A17] text-[#6D554B] dark:text-[#D2C0B4] hover:bg-[#F2E8D5] dark:hover:bg-[#332520]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#6D554B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari artikel..."
              className="w-full md:w-64 pl-10 pr-4 py-2 text-sm rounded-full border-[1.5px] border-[#E9DFC9] dark:border-[#46322B] bg-[#FFFBF2] dark:bg-[#241916] text-[#351F1A] dark:text-[#FFF8EC] placeholder:text-[#8E7569] focus:outline-none focus:border-[#351F1A] dark:focus:border-[#FFD84D]"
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
          <div className="bg-[#FFE785] dark:bg-[#3A2B14] rounded-[28px] p-4 sm:p-7">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {filtered.map((post, idx) => {
                const swatch = CARD_SWATCHES[idx % CARD_SWATCHES.length];
                return (
                  <article
                    key={post.id}
                    className="bg-white dark:bg-[#261B18] rounded-[20px] p-2.5 flex flex-col shadow-[0_10px_24px_-16px_rgba(53,31,26,0.22)] hover:-translate-y-1 transition-transform duration-200"
                  >
                    <Link
                      to={`/blog/${post.slug}`}
                      className={`relative block aspect-[4/3] rounded-[14px] overflow-hidden ${swatch} p-3`}
                    >
                      <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-white text-[#351F1A] text-[11px] font-bold shadow-xs">
                        {post.categoryName}
                      </span>
                      <div className="w-full h-full rounded-[10px] overflow-hidden shadow-[0_8px_18px_-8px_rgba(53,31,26,0.35)]">
                        <SafeImage
                          src={post.thumbnail}
                          alt={post.title}
                          className="w-full h-full transition-transform duration-300 hover:scale-[1.04]"
                        />
                      </div>
                    </Link>
                    <div className="px-2 pt-3.5 pb-1.5 flex-1 flex flex-col">
                      <p className="text-[11px] font-bold text-[#6D554B] dark:text-[#D2C0B4] mb-1.5">
                        <span>{formatDateID(post.publishedAt || post.createdAt)}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{post.readingTime || 4} mnt baca</span>
                      </p>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="text-lg font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:underline transition-colors line-clamp-2"
                      >
                        {post.title}
                      </Link>
                      <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4] mt-2 line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="mt-auto pt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#351F1A] dark:text-[#FFD84D] hover:underline"
                      >
                        <span>Baca Selengkapnya</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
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
    <article className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF4E6] dark:bg-[#2E211D] text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#F2E6CE] dark:hover:bg-[#3B2B25] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Blog</span>
        </Link>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="sunny-hero-gradient rounded-[28px] p-6 sm:p-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC]">
            <span className="px-3 py-1 rounded-full bg-white text-[#351F1A] shadow-xs">
              {post.categoryName}
            </span>
            <span>{formatDateID(post.publishedAt || post.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readingTime || 4} menit baca</span>
          </div>
          <h1 className="font-display-playful text-2xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.08] -rotate-1 origin-left">
            {post.title}
          </h1>
          <p className="text-sm sm:text-base text-[#351F1A]/85 dark:text-[#E5D5C8] leading-relaxed">
            {post.excerpt}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#351F1A]/15 dark:border-[#FFD84D]/25">
            <span className="text-xs font-bold text-[#351F1A] dark:text-[#FFD84D]">
              Oleh {post.authorName || 'Tim Sapalewa'}
            </span>
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="w-3.5 h-3.5" />
              <span>Bagikan</span>
            </Button>
          </div>
        </header>

        <div className="bg-white dark:bg-[#261B18] rounded-[24px] p-3 shadow-[0_16px_38px_-18px_rgba(53,31,26,0.22)]">
          <div className="aspect-[16/9] rounded-[16px] bg-[#FDBB4D] p-3 overflow-hidden">
            <SafeImage src={post.thumbnail} alt={post.title} className="w-full h-full rounded-[12px]" />
          </div>
        </div>

        <div className="soft-card p-6 sm:p-10 space-y-5 text-[16px] text-[#351F1A] dark:text-[#F3E5D5] leading-[1.82]">
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}

          {post.tags && post.tags.length > 0 && (
            <div className="pt-6 border-t border-[#EFE6D5] dark:border-[#3D2C26] flex flex-wrap items-center gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#FAF4E6] dark:bg-[#332520] text-xs font-bold text-[#6D554B] dark:text-[#FFD84D]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {related.length > 0 && (
          <section className="bg-[#E4F2EA] dark:bg-[#1E3128] rounded-[28px] p-6 sm:p-8 space-y-5">
            <h2 className="font-display-playful text-2xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block">
              Artikel Terkait
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.slug}`}
                  className="bg-white dark:bg-[#261B18] rounded-[18px] p-5 block shadow-xs hover:-translate-y-1 transition-transform"
                >
                  <p className="text-[11px] font-bold text-[#285E45] dark:text-[#86EFAC]">
                    {item.categoryName} · {item.readingTime || 4} mnt
                  </p>
                  <h3 className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] mt-1.5 line-clamp-2 hover:underline">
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
