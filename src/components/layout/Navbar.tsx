import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Leaf,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useData } from '../../context/DataContext';
import { formatIDR, safeBrandImageSrc } from '../../lib/utils';
import { Button, SafeImage } from '../ui/Primitives';

const NAV_LINKS = [
  { label: 'Beranda', to: '/' },
  { label: 'Produk', to: '/produk' },
  { label: 'Layanan', to: '/layanan' },
  { label: 'Tool Box', to: '/tool-box' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Blog', to: '/blog' },
];

export function Navbar() {
  const { path, navigate } = useRouter();
  const { user, isAdmin } = useAuth();
  const { items, count, subtotal, isOpen, openCart, closeCart, updateQty, removeItem } = useCart();
  const { siteSettings } = useData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [logoBroken, setLogoBroken] = useState(false);

  const logoSrc = safeBrandImageSrc(siteSettings.logoUrl);

  useEffect(() => {
    setLogoBroken(false);
  }, [siteSettings.logoUrl]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileMenuOpen(false);
    navigate(q ? `/produk?q=${encodeURIComponent(q)}` : '/produk');
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#111614]/95 backdrop-blur-md border-b border-[#E5EBE7] dark:border-[#28332E]">
        {/* Slim sage-mint utility strip on desktop matching the reference */}
        <div className="hidden md:block bg-[#DCEEE8] dark:bg-[#182420] border-b border-[#CEE3DC] dark:border-[#23332D]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between text-[11px] font-medium text-[#37463F] dark:text-[#BFD7CE]">
            <div className="flex items-center gap-4">
              <span>{siteSettings.email || 'halo@sapalewa.id'}</span>
              <span aria-hidden="true">·</span>
              <span>{siteSettings.address || 'Jakarta & Ambon, Indonesia'}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/tentang-kami" className="hover:text-[#1F2723] dark:hover:text-white transition-colors">
                Tentang Kami
              </Link>
              <Link to="/kontak" className="hover:text-[#1F2723] dark:hover:text-white transition-colors">
                Kontak Studio
              </Link>
            </div>
          </div>
        </div>

        {/* Main crisp single-row navigation */}
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Brand mark with custom logo or soft sage badge */}
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
            ariaLabel={siteSettings.brandName}
          >
            {logoSrc && !logoBroken ? (
              <img
                src={logoSrc}
                alt={siteSettings.brandName || 'SAPALEWA'}
                onError={() => setLogoBroken(true)}
                className="h-9 max-w-[148px] w-auto object-contain shrink-0"
              />
            ) : (
              <>
                <span className="w-8 h-8 rounded-xl bg-[#CFE7E0] text-[#2B302C] flex items-center justify-center shrink-0">
                  <Leaf className="w-4 h-4" />
                </span>
                <span className="text-lg font-bold font-wordmark tracking-tight text-[#2B302C]">
                  {siteSettings.brandName || 'SAPALEWA'}
                </span>
              </>
            )}
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => {
              const active = link.to === '/' ? path === '/' : path.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#2B302C] dark:text-[#A8DACB] font-semibold'
                      : 'text-[#5C6660] dark:text-[#B4C2BC] hover:text-[#2B302C] dark:hover:text-[#F2F6F4]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Soft sage pill search + Account + Cart + Theme */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center bg-[#E3F1EC] dark:bg-[#1B2622] rounded-full px-3.5 h-9 w-44 xl:w-56 border border-transparent focus-within:border-[#9CC8BA] dark:focus-within:border-[#496A5D] transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-[#495B52] dark:text-[#9BB6AB] shrink-0" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari produk..."
                aria-label="Cari produk"
                className="w-full min-w-0 bg-transparent border-0 px-2 py-1 text-xs text-[#2B302C] dark:text-[#F2F6F4] placeholder:text-[#5E7268] dark:placeholder:text-[#8DA399] focus:outline-none focus:shadow-none"
              />
            </form>

            <Link
              to={user ? '/dashboard/profile' : '/login?redirect=/dashboard/profile'}
              ariaLabel={user ? 'Profil Saya' : 'Masuk'}
              className="inline-flex w-9 h-9 rounded-full items-center justify-center text-[#2B302C] dark:text-[#F2F6F4] hover:bg-[#F1F6F3] dark:hover:bg-[#1E2823] transition-colors shrink-0"
            >
              <User className="w-[18px] h-[18px]" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Keranjang (${count} item)`}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#2B302C] dark:text-[#F2F6F4] hover:bg-[#F1F6F3] dark:hover:bg-[#1E2823] transition-colors shrink-0"
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D96B52] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {count}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu"
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#2B302C] dark:text-[#F2F6F4] hover:bg-[#F1F6F3] dark:hover:bg-[#1E2823] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="fixed inset-0 bg-[#19201D]/45 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white dark:bg-[#19201D] border-l border-[#E5EBE7] dark:border-[#28332E] shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#E5EBE7] dark:border-[#28332E]">
              <span className="inline-flex items-center gap-2 text-lg font-bold font-wordmark text-[#2B302C]">
                {logoSrc && !logoBroken ? (
                  <img
                    src={logoSrc}
                    alt={siteSettings.brandName || 'SAPALEWA'}
                    onError={() => setLogoBroken(true)}
                    className="h-8 max-w-[140px] w-auto object-contain shrink-0"
                  />
                ) : (
                  <>
                    <span className="w-7 h-7 rounded-lg bg-[#CFE7E0] flex items-center justify-center">
                      <Leaf className="w-3.5 h-3.5 text-[#2B302C]" />
                    </span>
                    <span>{siteSettings.brandName || 'SAPALEWA'}</span>
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="p-2 rounded-full bg-[#F4F7F5] dark:bg-[#222C27] text-[#2B302C] dark:text-[#F2F6F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="px-5 pt-4">
              <div className="flex items-center bg-[#E3F1EC] dark:bg-[#1B2622] rounded-full px-3 h-10">
                <Search className="w-4 h-4 text-[#495B52] dark:text-[#9BB6AB] shrink-0" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari produk..."
                  className="w-full min-w-0 bg-transparent border-0 px-2 py-1 text-xs text-[#2B302C] dark:text-[#F2F6F4] placeholder:text-[#5E7268] focus:outline-none focus:shadow-none"
                />
              </div>
            </form>

            <nav className="flex-1 p-5 space-y-1">
              {NAV_LINKS.map((link) => {
                const active = link.to === '/' ? path === '/' : path.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#CFE7E0] dark:bg-[#243931] text-[#2B302C] dark:text-[#F2F6F4] font-semibold'
                        : 'text-[#2B302C] dark:text-[#F2F6F4] hover:bg-[#F4F7F5] dark:hover:bg-[#222C27]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/tentang-kami"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-[#2B302C] dark:text-[#F2F6F4] hover:bg-[#F4F7F5] dark:hover:bg-[#222C27]"
              >
                Tentang Kami
              </Link>
              <Link
                to="/kontak"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-[#2B302C] dark:text-[#F2F6F4] hover:bg-[#F4F7F5] dark:hover:bg-[#222C27]"
              >
                Kontak
              </Link>
            </nav>

            <div className="p-5 border-t border-[#E5EBE7] dark:border-[#28332E] space-y-2.5">
              {user ? (
                <>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/dashboard');
                    }}
                  >
                    Dashboard Pelanggan
                  </Button>
                  {isAdmin && (
                    <Button
                      variant="accent"
                      className="w-full"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate('/admin');
                      }}
                    >
                      Admin CMS
                    </Button>
                  )}
                </>
              ) : (
                <Button
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/login');
                  }}
                >
                  Masuk dengan Google
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-[75]">
          <div className="fixed inset-0 bg-[#19201D]/45 backdrop-blur-sm" onClick={closeCart} />
          <aside
            aria-label="Keranjang belanja"
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white dark:bg-[#19201D] border-l border-[#E5EBE7] dark:border-[#28332E] shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-[#E5EBE7] dark:border-[#28332E]">
              <h2 className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4]">Keranjang ({count})</h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Tutup keranjang"
                className="p-2 rounded-full bg-[#F4F7F5] dark:bg-[#222C27] text-[#2B302C] dark:text-[#F2F6F4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#CFE7E0] dark:bg-[#243931] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center mx-auto">
                    <ShoppingCart className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Keranjang masih kosong</p>
                  <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC]">
                    Tambahkan produk digital favorit Anda untuk melanjutkan pembayaran.
                  </p>
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => {
                      closeCart();
                      navigate('/produk');
                    }}
                  >
                    Jelajahi Produk
                  </Button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li
                      key={item.productId}
                      className="p-3 rounded-2xl bg-[#F8FAF9] dark:bg-[#1E2723] border border-[#E5EBE7] dark:border-[#28332E] flex gap-3.5"
                    >
                      <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#F0E8DE] dark:bg-[#24211C] shrink-0">
                        <SafeImage src={item.thumbnail} alt={item.name} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/produk/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] hover:underline line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC] mt-0.5">{item.fileFormat}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5">
                          <div className="flex items-center bg-white dark:bg-[#151C19] border border-[#DCE5DF] dark:border-[#2E3A34] rounded-full px-1 py-0.5">
                            <button
                              type="button"
                              aria-label="Kurangi jumlah"
                              onClick={() => updateQty(item.productId, item.quantity - 1)}
                              className="p-1 text-[#5C6660] hover:text-[#2B302C] dark:hover:text-white"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold tabular-nums text-[#2B302C] dark:text-[#F2F6F4]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Tambah jumlah"
                              onClick={() => updateQty(item.productId, item.quantity + 1)}
                              className="p-1 text-[#5C6660] hover:text-[#2B302C] dark:hover:text-white"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums">
                              {formatIDR(item.price * item.quantity)}
                            </span>
                            <button
                              type="button"
                              aria-label="Hapus item"
                              onClick={() => removeItem(item.productId)}
                              className="p-1 text-[#5C6660] hover:text-[#DC2626]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#E5EBE7] dark:border-[#28332E] bg-[#F5F7F6] dark:bg-[#151C19] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#5C6660] dark:text-[#B4C2BC]">Subtotal</span>
                  <span className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums">
                    {formatIDR(subtotal)}
                  </span>
                </div>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => {
                    closeCart();
                    navigate('/checkout');
                  }}
                >
                  <span>Lanjut ke Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
