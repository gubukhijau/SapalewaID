import React from 'react';
import { Link } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { safeHref } from '../../lib/utils';

export function Footer() {
  const { siteSettings, serviceCategories } = useData();
  const waHref = siteSettings.whatsapp
    ? `https://wa.me/${siteSettings.whatsapp.replace(/[^0-9]/g, '')}`
    : null;

  return (
    <footer className="bg-[#351F1A] text-[#FFF8EC] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-flex items-baseline gap-0.5 text-2xl font-bold uppercase font-wordmark tracking-tight text-[#FFD84D]"
            >
              <span>{siteSettings.brandName || 'SAPALEWA'}</span>
              <sup className="text-[10px] font-sans font-bold top-[-0.9em]">®</sup>
            </Link>
            <p className="text-sm text-[#E2D3C6] leading-relaxed max-w-xs">
              {siteSettings.tagline}. Creative studio &amp; marketplace produk digital siap pakai dengan sentuhan hangat dan modern.
            </p>
            <p className="text-xs text-[#CBB8A8]">{siteSettings.address}</p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FFD84D] mb-4">Navigasi</h3>
            <ul className="space-y-2.5 text-sm text-[#E2D3C6]">
              <li><Link to="/" className="hover:text-[#FFD84D] transition-colors">Beranda</Link></li>
              <li><Link to="/produk" className="hover:text-[#FFD84D] transition-colors">Produk Digital</Link></li>
              <li><Link to="/layanan" className="hover:text-[#FFD84D] transition-colors">Layanan Desain</Link></li>
              <li><Link to="/portfolio" className="hover:text-[#FFD84D] transition-colors">Portfolio</Link></li>
              <li><Link to="/blog" className="hover:text-[#FFD84D] transition-colors">Blog &amp; Insights</Link></li>
              <li><Link to="/tentang-kami" className="hover:text-[#FFD84D] transition-colors">Tentang Kami</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FFD84D] mb-4">Kategori Layanan</h3>
            <ul className="space-y-2.5 text-sm text-[#E2D3C6]">
              {serviceCategories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/layanan/${cat.slug}`} className="hover:text-[#FFD84D] transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#FFD84D] mb-4">Kontak</h3>
            <ul className="space-y-2.5 text-sm text-[#E2D3C6]">
              <li>
                <a href={`mailto:${siteSettings.email}`} className="hover:text-[#FFD84D] transition-colors">
                  {siteSettings.email}
                </a>
              </li>
              {waHref && (
                <li>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:text-[#FFD84D] transition-colors">
                    WhatsApp Studio
                  </a>
                </li>
              )}
              {safeHref(siteSettings.instagramUrl) && (
                <li>
                  <a href={safeHref(siteSettings.instagramUrl)!} target="_blank" rel="noopener noreferrer" className="hover:text-[#FFD84D] transition-colors">
                    Instagram
                  </a>
                </li>
              )}
              {safeHref(siteSettings.behanceUrl) && (
                <li>
                  <a href={safeHref(siteSettings.behanceUrl)!} target="_blank" rel="noopener noreferrer" className="hover:text-[#FFD84D] transition-colors">
                    Behance
                  </a>
                </li>
              )}
              <li>
                <Link to="/kontak" className="hover:text-[#FFD84D] transition-colors">
                  Formulir Konsultasi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#4F352E] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#CBB8A8]">
          <p>&copy; {new Date().getFullYear()} {siteSettings.brandName}.ID. Seluruh hak cipta dilindungi.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#FFD84D] transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#FFD84D] transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
