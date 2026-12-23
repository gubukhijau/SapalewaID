import React, { useState } from 'react';
import {
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  User,
  X,
  ArrowRight,
} from 'lucide-react';
import { Link, useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useData } from '../../context/DataContext';
import { formatIDR } from '../../lib/utils';
import { Button, SafeImage } from '../ui/Primitives';

const NAV_LINKS = [
  { label: 'Beranda', to: '/' },
  { label: 'Produk Digital', to: '/produk' },
  { label: 'Jasa Desain', to: '/layanan' },
  { label: 'Blog', to: '/blog' },
  { label: 'Tentang Kami', to: '/tentang-kami' },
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
      <header className="sticky top-0 z-50 h-16 bg-white/95 backdrop-blur-sm border-b border-[#EAE7ED]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-[#303034] whitespace-nowrap shrink-0"
            ariaLabel={siteSettings.brandName}
          >
            {siteSettings.brandName || 'SAPALEWA'}
          </Link>

          {/* Zone 2: 5 concise single-line links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Navigasi utama">
            {NAV_LINKS.map((link) => {
              const active = link.to === '/' ? path === '/' : path.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#806A99] border-[#806A99]'
                      : 'text-[#85818A] border-transparent hover:text-[#303034]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Search, Cart, Account */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari produk"
              className="p-2 rounded-lg text-[#303034] hover:bg-[#F4EFF8] hover:text-[#806A99] transition-colors shrink-0"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Keranjang (${count} item)`}
              className="relative p-2 rounded-lg text-[#303034] hover:bg-[#F4EFF8] hover:text-[#806A99] transition-colors shrink-0"
            >
              <ShoppingBag className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#806A99] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {count}
                </span>
              )}
            </button>

            <div className="hidden sm:block">
              {user ? (
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-[#F4EFF8] text-[#5C4A73] hover:bg-[#EAE1F2] transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="w-4 h-4" />
                  <span>{isAdmin ? 'Admin CMS' : 'Dashboard'}</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-xl bg-[#806A99] text-white hover:bg-[#685380] transition-colors whitespace-nowrap shrink-0"
                >
                  Masuk
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu"
              className="lg:hidden p-2 rounded-lg text-[#303034] hover:bg-[#F4EFF8] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/35 backdrop-blur-[2px] flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <form
            onSubmit={handleSearchSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-2xl border border-[#EAE7ED] shadow-2xl p-4 flex items-center gap-3"
          >
            <Search className="w-5 h-5 text-[#85818A] shrink-0" />
            <input
              type="search"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari template, UI kit, e-book, atau aset desain..."
              className="flex-1 min-w-0 text-sm text-[#303034] placeholder:text-[#85818A] focus:outline-none"
            />
            <Button type="submit" size="sm" className="shrink-0">
              Cari
            </Button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Tutup pencarian"
              className="p-1.5 text-[#85818A] hover:text-[#303034] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="fixed inset-0 bg-black/35" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white border-l border-[#EAE7ED] shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#EAE7ED]">
              <span className="text-base font-bold text-[#303034]">{siteSettings.brandName}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="p-2 text-[#85818A] hover:text-[#303034]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-5 space-y-1">
              {NAV_LINKS.map((link) => {
                const active = link.to === '/' ? path === '/' : path.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#F4EFF8] text-[#806A99]'
                        : 'text-[#303034] hover:bg-[#FAF8FC]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/portfolio"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#303034] hover:bg-[#FAF8FC]"
              >
                Portfolio
              </Link>
              <Link
                to="/kontak"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#303034] hover:bg-[#FAF8FC]"
              >
                Kontak
              </Link>
            </nav>
            <div className="p-5 border-t border-[#EAE7ED] space-y-2.5">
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
          <div className="fixed inset-0 bg-black/35" onClick={closeCart} />
          <aside
            aria-label="Keranjang belanja"
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white border-l border-[#EAE7ED] shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-[#EAE7ED]">
              <h2 className="text-base font-semibold text-[#303034]">Keranjang ({count})</h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Tutup keranjang"
                className="p-2 -mr-2 text-[#85818A] hover:text-[#303034]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#F4EFF8] text-[#806A99] flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-[#303034]">Keranjang masih kosong</p>
                  <p className="text-xs text-[#85818A]">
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
                <ul className="divide-y divide-[#EAE7ED]">
                  {items.map((item) => (
                    <li key={item.productId} className="py-4 flex gap-4">
                      <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#F4EFF8] shrink-0">
                        <SafeImage src={item.thumbnail} alt={item.name} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/produk/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-semibold text-[#303034] hover:text-[#806A99] line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#85818A] mt-0.5">{item.fileFormat}</p>
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-[#EAE7ED] rounded-lg">
                            <button
                              type="button"
                              aria-label="Kurangi jumlah"
                              onClick={() => updateQty(item.productId, item.quantity - 1)}
                              className="p-1.5 text-[#85818A] hover:text-[#303034]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Tambah jumlah"
                              onClick={() => updateQty(item.productId, item.quantity + 1)}
                              className="p-1.5 text-[#85818A] hover:text-[#303034]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-[#303034] font-mono tabular-nums">
                              {formatIDR(item.price * item.quantity)}
                            </span>
                            <button
                              type="button"
                              aria-label="Hapus item"
                              onClick={() => removeItem(item.productId)}
                              className="text-[#85818A] hover:text-[#B91C1C]"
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
              <div className="p-6 border-t border-[#EAE7ED] bg-[#FAF8FC] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#85818A]">Subtotal</span>
                  <span className="text-lg font-semibold text-[#303034] font-mono tabular-nums">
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
