import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search, Share2 } from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDateID } from '../../lib/utils';
import { Button, EmptyState, SafeImage } from '../../components/ui/Primitives';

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#806A99] mb-2">
          Blog &amp; Insights
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#303034]">
          Wawasan branding, desain, dan produk digital
        </h1>
        <p className="text-[15px] text-[#85818A] mt-3 leading-relaxed">
          Artikel praktis seputar strategi identitas visual, sistem desain, serta pengelolaan aset kreatif modern.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b-[3px] border-[#121212]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-3.5 py-2 text-xs font-bold border-2 border-[#121212] transition-all whitespace-nowrap shrink-0 ${
              category === 'all'
                ? 'bg-[#121212] text-[#F7B85D] shadow-[3px_3px_0px_#6B4C9A]'
                : 'bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#EAE0F8]'
            }`}
          >
            Semua
          </button>
          {blogCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.slug)}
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

        <div className="relative">
          <Search className="w-4 h-4 text-[#121212] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari artikel..."
            className="w-full md:w-64 pl-9 pr-3.5 py-2 text-sm font-medium border-2 border-[#121212] bg-white shadow-[2px_2px_0px_#121212] focus:outline-none focus:shadow-[3px_3px_0px_#121212]"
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <article key={post.id} className="soft-card soft-card-hover overflow-hidden flex flex-col">
              <Link to={`/blog/${post.slug}`} className="block aspect-[4/3] bg-[#EAE0F8] border-b-2 border-[#121212] overflow-hidden">
                <SafeImage src={post.thumbnail} alt={post.title} className="w-full h-full" />
              </Link>
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs text-[#85818A] mb-2">
                  <span>{post.categoryName}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{formatDateID(post.publishedAt || post.createdAt)}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{post.readingTime || 4} menit baca</span>
                </p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="text-lg font-semibold text-[#303034] hover:text-[#806A99] transition-colors line-clamp-2"
                >
                  {post.title}
                </Link>
                <p className="text-sm text-[#85818A] mt-2 line-clamp-3 leading-relaxed">{post.excerpt}</p>
                <Link
                  to={`/blog/${post.slug}`}
                  className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#806A99] hover:text-[#685380]"
                >
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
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
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-[#85818A] hover:text-[#806A99] mb-8">
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Blog</span>
      </Link>

      <header className="space-y-4 mb-8">
        <p className="text-xs text-[#85818A]">
          <span className="text-[#806A99] font-semibold">{post.categoryName}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{formatDateID(post.publishedAt || post.createdAt)}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{post.readingTime || 4} menit baca</span>
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#303034] leading-tight">
          {post.title}
        </h1>
        <p className="text-base text-[#85818A] leading-relaxed">{post.excerpt}</p>
        <div className="flex items-center justify-between pt-4 border-t border-[#EAE7ED]">
          <span className="text-xs font-medium text-[#303034]">Oleh {post.authorName || 'Tim Sapalewa'}</span>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="w-3.5 h-3.5" />
            <span>Bagikan</span>
          </Button>
        </div>
      </header>

      <div className="aspect-[16/9] overflow-hidden bg-[#EAE0F8] border-[3px] border-[#121212] shadow-[6px_6px_0px_#121212] mb-10">
        <SafeImage src={post.thumbnail} alt={post.title} className="w-full h-full" />
      </div>

      <div className="space-y-5 text-[16px] text-[#303034] leading-[1.75] max-w-[72ch]">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {post.tags && post.tags.length > 0 && (
        <div className="mt-10 pt-6 border-t border-[#EAE7ED] text-xs text-[#85818A]">
          Topik: {post.tags.join(' · ')}
        </div>
      )}

      {related.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#EAE7ED]">
          <h2 className="text-xl font-semibold text-[#303034] mb-6">Artikel Terkait</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <Link key={item.id} to={`/blog/${item.slug}`} className="soft-card soft-card-hover p-5 block">
                <p className="text-xs text-[#85818A]">{item.categoryName} · {item.readingTime || 4} mnt</p>
                <h3 className="text-sm font-semibold text-[#303034] mt-1.5 line-clamp-2 hover:text-[#806A99]">
                  {item.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
