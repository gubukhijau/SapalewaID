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
      <header className="sticky top-0 z-50 h-16 bg-[#FFFDF7] border-b-[3px] border-[#121212]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            className="text-lg font-extrabold tracking-tight text-[#121212] whitespace-nowrap shrink-0"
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
                  className={`text-sm font-bold whitespace-nowrap shrink-0 py-1 border-b-[3px] transition-colors ${
                    active
                      ? 'text-[#121212] border-[#6B4C9A]'
                      : 'text-[#52525B] border-transparent hover:text-[#121212] hover:border-[#121212]'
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
              className="p-2 border-2 border-[#121212] bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#FDE047] transition-colors shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Keranjang (${count} item)`}
              className="relative p-2 border-2 border-[#121212] bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#F7B85D] transition-colors shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              {count > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[20px] h-[20px] px-1 bg-[#6B4C9A] border-2 border-[#121212] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                  {count}
                </span>
              )}
            </button>

            <div className="hidden sm:block">
              {user ? (
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-extrabold border-2 border-[#121212] shadow-[3px_3px_0px_#121212] bg-[#C4B5FD] text-[#121212] hover:bg-[#B29FF9] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] transition-all whitespace-nowrap shrink-0"
                >
                  <User className="w-4 h-4" />
                  <span>{isAdmin ? 'Admin CMS' : 'Dashboard'}</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-extrabold border-2 border-[#121212] shadow-[3px_3px_0px_#121212] bg-[#6B4C9A] text-white hover:bg-[#543A7A] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] transition-all whitespace-nowrap shrink-0"
                >
                  Masuk
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu"
              className="lg:hidden p-2 border-2 border-[#121212] bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#EAE0F8] transition-colors shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] bg-[#121212]/55 flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <form
            onSubmit={handleSearchSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#FFFDF7] border-[3px] border-[#121212] shadow-[8px_8px_0px_#121212] p-4 flex items-center gap-3"
          >
            <Search className="w-5 h-5 text-[#121212] shrink-0" />
            <input
              type="search"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari template, UI kit, e-book, atau aset desain..."
              className="flex-1 min-w-0 px-3 py-2 text-sm font-medium text-[#121212] placeholder:text-[#52525B] border-2 border-[#121212] bg-white focus:outline-none focus:shadow-[3px_3px_0px_#121212]"
            />
            <Button type="submit" size="sm" className="shrink-0">
              Cari
            </Button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Tutup pencarian"
              className="p-2 border-2 border-[#121212] bg-white text-[#121212] hover:bg-[#F7B85D] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="fixed inset-0 bg-[#121212]/55" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-[#FFFDF7] border-l-[3px] border-[#121212] flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 bg-[#EAE0F8] border-b-2 border-[#121212]">
              <span className="text-base font-extrabold text-[#121212]">{siteSettings.brandName}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="p-1.5 border-2 border-[#121212] bg-white text-[#121212] hover:bg-[#F7B85D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-5 space-y-2">
              {NAV_LINKS.map((link) => {
                const active = link.to === '/' ? path === '/' : path.startsWith(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3.5 py-2.5 text-sm font-bold border-2 transition-all ${
                      active
                        ? 'bg-[#C4B5FD] text-[#121212] border-[#121212] shadow-[3px_3px_0px_#121212]'
                        : 'text-[#121212] border-transparent hover:bg-[#FEF3C7] hover:border-[#121212]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                to="/portfolio"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3.5 py-2.5 text-sm font-bold text-[#121212] border-2 border-transparent hover:bg-[#FEF3C7] hover:border-[#121212]"
              >
                Portfolio
              </Link>
              <Link
                to="/kontak"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3.5 py-2.5 text-sm font-bold text-[#121212] border-2 border-transparent hover:bg-[#FEF3C7] hover:border-[#121212]"
              >
                Kontak
              </Link>
            </nav>
            <div className="p-5 border-t-2 border-[#121212] bg-white space-y-2.5">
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
          <div className="fixed inset-0 bg-[#121212]/55" onClick={closeCart} />
          <aside
            aria-label="Keranjang belanja"
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#FFFDF7] border-l-[3px] border-[#121212] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 h-16 bg-[#F7B85D] border-b-2 border-[#121212]">
              <h2 className="text-base font-extrabold text-[#121212]">Keranjang ({count})</h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Tutup keranjang"
                className="p-1.5 border-2 border-[#121212] bg-white text-[#121212] hover:bg-[#121212] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-14 h-14 bg-[#C4B5FD] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] text-[#121212] flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-extrabold text-[#121212]">Keranjang masih kosong</p>
                  <p className="text-xs font-medium text-[#52525B]">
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
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.productId}
                      className="p-3 bg-white border-2 border-[#121212] shadow-[3px_3px_0px_#121212] flex gap-4"
                    >
                      <div className="w-20 h-16 overflow-hidden bg-[#EAE0F8] border-2 border-[#121212] shrink-0">
                        <SafeImage src={item.thumbnail} alt={item.name} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/produk/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-bold text-[#121212] hover:text-[#6B4C9A] line-clamp-1"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs font-medium text-[#52525B] mt-0.5">{item.fileFormat}</p>
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                          <div className="flex items-center border-2 border-[#121212] bg-white">
                            <button
                              type="button"
                              aria-label="Kurangi jumlah"
                              onClick={() => updateQty(item.productId, item.quantity - 1)}
                              className="p-1.5 text-[#121212] hover:bg-[#EAE0F8]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-bold tabular-nums border-x-2 border-[#121212]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Tambah jumlah"
                              onClick={() => updateQty(item.productId, item.quantity + 1)}
                              className="p-1.5 text-[#121212] hover:bg-[#EAE0F8]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-bold text-[#121212] font-mono tabular-nums">
                              {formatIDR(item.price * item.quantity)}
                            </span>
                            <button
                              type="button"
                              aria-label="Hapus item"
                              onClick={() => removeItem(item.productId)}
                              className="p-1 border-2 border-[#121212] text-[#121212] hover:bg-[#FECACA]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
              <div className="p-6 border-t-[3px] border-[#121212] bg-[#EAE0F8] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#121212]">Subtotal</span>
                  <span className="text-xl font-extrabold text-[#121212] font-mono tabular-nums">
                    {formatIDR(subtotal)}
                  </span>
                </div>
                <Button
                  variant="accent"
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
