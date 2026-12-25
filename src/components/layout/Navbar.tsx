import React, { useState } from 'react';
import {
  ArrowRight,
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
import { formatIDR } from '../../lib/utils';
import { Button, SafeImage } from '../ui/Primitives';

const NAV_LINKS = [
  { label: 'Produk', to: '/produk' },
  { label: 'Jasa Desain', to: '/layanan' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Tentang Kami', to: '/tentang-kami' },
  { label: 'Blog', to: '/blog' },
];

export function Navbar() {
  const { path, navigate } = useRouter();
  const { user, isAdmin } = useAuth();
  const { items, count, subtotal, isOpen, openCart, closeCart, updateQty, removeItem } = useCart();
  const { siteSettings } = useData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/produk?q=${encodeURIComponent(q)}` : '/produk');
  };

  return (
    <>
      <header className="sticky top-0 z-50 h-16 sm:h-[72px] bg-[#FFFDF7]/95 dark:bg-[#1B1311]/95 backdrop-blur-md border-b border-[#EFE6D5] dark:border-[#342621]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Left: Bold condensed wordmark matching the reference */}
          <Link
            to="/"
            className="inline-flex items-baseline gap-0.5 text-2xl sm:text-[26px] font-bold uppercase font-wordmark tracking-tight text-[#351F1A] dark:text-[#FFD84D] whitespace-nowrap shrink-0"
            ariaLabel={siteSettings.brandName}
          >
            <span>{siteSettings.brandName || 'SAPALEWA'}</span>
            <sup className="text-[10px] font-sans font-bold top-[-0.9em]">®</sup>
          </Link>

          {/* Center: Clean minimalist text nav links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => {
              const active = path.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#351F1A] dark:text-[#FFD84D] underline decoration-[#FFD84D] decoration-2 underline-offset-4'
                      : 'text-[#6D554B] dark:text-[#D2C0B4] hover:text-[#351F1A] dark:hover:text-[#FFF8EC]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Minimal icons matching reference (Search, Account, Cart with yellow count pill) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari produk"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#FAF4E6] dark:hover:bg-[#2F221E] transition-colors shrink-0"
            >
              <Search className="w-[19px] h-[19px]" />
            </button>

            <Link
              to={user ? '/dashboard/profile' : '/login?redirect=/dashboard/profile'}
              ariaLabel={user ? 'Profil Saya' : 'Masuk'}
              className="inline-flex w-9 h-9 rounded-full items-center justify-center text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#FAF4E6] dark:hover:bg-[#2F221E] transition-colors shrink-0"
            >
              <User className="w-[19px] h-[19px]" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Keranjang (${count} item)`}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#FAF4E6] dark:hover:bg-[#2F221E] transition-colors shrink-0"
            >
              <ShoppingCart className="w-[19px] h-[19px]" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFD84D] text-[#351F1A] text-[10px] font-extrabold flex items-center justify-center tabular-nums shadow-xs">
                {count}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu"
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#FAF4E6] dark:hover:bg-[#2F221E] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#351F1A]/45 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <form
            onSubmit={handleSearchSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#FFFDF7] dark:bg-[#261B18] border border-[#EFE6D5] dark:border-[#3D2C26] rounded-full shadow-[0_24px_56px_-16px_rgba(53,31,26,0.3)] p-2 pl-4 flex items-center gap-2"
          >
            <Search className="w-5 h-5 text-[#6D554B] dark:text-[#D2C0B4] shrink-0" />
            <input
              type="search"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari produk digital, template, atau layanan..."
              className="flex-1 min-w-0 px-2 py-2 text-sm text-[#351F1A] dark:text-[#FFF8EC] placeholder:text-[#8E7569] bg-transparent border-0 focus:outline-none focus:shadow-none"
            />
            <Button type="submit" size="sm" className="shrink-0">
              <span>Cari</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Tutup pencarian"
              className="p-2 rounded-full text-[#6D554B] hover:text-[#351F1A] dark:hover:text-white hover:bg-[#FAF4E6] dark:hover:bg-[#352620] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="fixed inset-0 bg-[#351F1A]/45 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-[#FFFDF7] dark:bg-[#261B18] border-l border-[#EFE6D5] dark:border-[#3D2C26] shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#EFE6D5] dark:border-[#3D2C26]">
              <span className="text-xl font-bold uppercase font-wordmark text-[#351F1A] dark:text-[#FFD84D]">
                {siteSettings.brandName || 'SAPALEWA'}®
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="p-2 rounded-full bg-[#FAF4E6] dark:bg-[#352620] text-[#351F1A] dark:text-[#FFF8EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-5 space-y-1.5">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  path === '/'
                    ? 'bg-[#FFE785] text-[#351F1A]'
                    : 'text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#FAF4E6] dark:hover:bg-[#352620]'
                }`}
              >
                Beranda
              </Link>
              {NAV_LINKS.map((link) => {
                const active = path.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[#FFE785] text-[#351F1A]'
                        : 'text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#FAF4E6] dark:hover:bg-[#352620]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/kontak"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-semibold text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#FAF4E6] dark:hover:bg-[#352620]"
              >
                Kontak
              </Link>
            </nav>
            <div className="p-5 border-t border-[#EFE6D5] dark:border-[#3D2C26] space-y-2.5">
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
                      variant="secondary"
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
                  Masuk / Daftar
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-[75]">
          <div className="fixed inset-0 bg-[#351F1A]/45 backdrop-blur-sm" onClick={closeCart} />
          <aside
            aria-label="Keranjang belanja"
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#FFFDF7] dark:bg-[#261B18] border-l border-[#EFE6D5] dark:border-[#3D2C26] shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-[#EFE6D5] dark:border-[#3D2C26]">
              <h2 className="text-base font-bold text-[#351F1A] dark:text-[#FFF8EC]">Keranjang ({count})</h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Tutup keranjang"
                className="p-2 rounded-full bg-[#FAF4E6] dark:bg-[#352620] text-[#351F1A] dark:text-[#FFF8EC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#FFE785] text-[#351F1A] flex items-center justify-center mx-auto">
                    <ShoppingCart className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC]">Keranjang masih kosong</p>
                  <p className="text-xs text-[#6D554B] dark:text-[#D2C0B4]">
                    Tambahkan produk digital favorit Anda untuk melanjutkan pembayaran.
                  </p>
                  <Button
                    variant="secondary"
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
                      className="p-3 rounded-2xl bg-white dark:bg-[#2E211D] border border-[#EFE6D5] dark:border-[#3D2C26] flex gap-3.5"
                    >
                      <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#FFE785] shrink-0">
                        <SafeImage src={item.thumbnail} alt={item.name} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/produk/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:underline line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#6D554B] dark:text-[#D2C0B4] mt-0.5">{item.fileFormat}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5">
                          <div className="flex items-center bg-[#FAF4E6] dark:bg-[#241A17] border border-[#E9DFC9] dark:border-[#46322B] rounded-full px-1 py-0.5">
                            <button
                              type="button"
                              aria-label="Kurangi jumlah"
                              onClick={() => updateQty(item.productId, item.quantity - 1)}
                              className="p-1 text-[#6D554B] hover:text-[#351F1A] dark:hover:text-white"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold tabular-nums text-[#351F1A] dark:text-[#FFF8EC]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Tambah jumlah"
                              onClick={() => updateQty(item.productId, item.quantity + 1)}
                              className="p-1 text-[#6D554B] hover:text-[#351F1A] dark:hover:text-white"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] font-mono tabular-nums">
                              {formatIDR(item.price * item.quantity)}
                            </span>
                            <button
                              type="button"
                              aria-label="Hapus item"
                              onClick={() => removeItem(item.productId)}
                              className="p-1 text-[#6D554B] hover:text-[#DC2626]"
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
              <div className="p-6 border-t border-[#EFE6D5] dark:border-[#3D2C26] bg-[#FAF4E6] dark:bg-[#241A17] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#6D554B] dark:text-[#D2C0B4]">Subtotal</span>
                  <span className="text-xl font-bold text-[#351F1A] dark:text-[#FFF8EC] font-mono tabular-nums">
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
