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
    <footer className="bg-[#121212] text-[#FFFDF7] border-t-[3px] border-[#121212] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link
              to="/"
              className="text-lg font-extrabold tracking-tight text-[#121212] bg-[#F7B85D] border-2 border-[#FFFDF7] px-3 py-1 inline-block"
            >
              {siteSettings.brandName || 'SAPALEWA'}
            </Link>
            <p className="text-sm font-medium text-[#D4D4D8] leading-relaxed max-w-xs">
              {siteSettings.tagline}. Kami membantu brand dan kreator membangun identitas visual serta aset digital yang rapi dan siap bertumbuh.
            </p>
            <p className="text-xs font-medium text-[#A1A1AA]">{siteSettings.address}</p>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-[#F7B85D] mb-4">Navigasi</h3>
            <ul className="space-y-2.5 text-sm font-medium text-[#D4D4D8]">
              <li><Link to="/" className="hover:text-[#C4B5FD] hover:underline transition-colors">Beranda</Link></li>
              <li><Link to="/produk" className="hover:text-[#C4B5FD] hover:underline transition-colors">Produk Digital</Link></li>
              <li><Link to="/layanan" className="hover:text-[#C4B5FD] hover:underline transition-colors">Layanan Jasa Desain</Link></li>
              <li><Link to="/portfolio" className="hover:text-[#C4B5FD] hover:underline transition-colors">Portfolio</Link></li>
              <li><Link to="/blog" className="hover:text-[#C4B5FD] hover:underline transition-colors">Blog &amp; Insights</Link></li>
              <li><Link to="/tentang-kami" className="hover:text-[#C4B5FD] hover:underline transition-colors">Tentang Kami</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-[#F7B85D] mb-4">Kategori Layanan</h3>
            <ul className="space-y-2.5 text-sm font-medium text-[#D4D4D8]">
              {serviceCategories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/layanan/${cat.slug}`} className="hover:text-[#C4B5FD] hover:underline transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-[#F7B85D] mb-4">Kontak</h3>
            <ul className="space-y-2.5 text-sm font-medium text-[#D4D4D8]">
              <li>
                <a href={`mailto:${siteSettings.email}`} className="hover:text-[#C4B5FD] hover:underline transition-colors">
                  {siteSettings.email}
                </a>
              </li>
              {waHref && (
                <li>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:text-[#C4B5FD] hover:underline transition-colors">
                    WhatsApp Studio
                  </a>
                </li>
              )}
              {safeHref(siteSettings.instagramUrl) && (
                <li>
                  <a href={safeHref(siteSettings.instagramUrl)!} target="_blank" rel="noopener noreferrer" className="hover:text-[#C4B5FD] hover:underline transition-colors">
                    Instagram
                  </a>
                </li>
              )}
              {safeHref(siteSettings.behanceUrl) && (
                <li>
                  <a href={safeHref(siteSettings.behanceUrl)!} target="_blank" rel="noopener noreferrer" className="hover:text-[#C4B5FD] hover:underline transition-colors">
                    Behance
                  </a>
                </li>
              )}
              <li>
                <Link to="/kontak" className="hover:text-[#C4B5FD] hover:underline transition-colors">
                  Formulir Konsultasi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t-2 border-[#27272A] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#A1A1AA]">
          <p>&copy; {new Date().getFullYear()} {siteSettings.brandName}.ID. Seluruh hak cipta dilindungi.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#F7B85D] hover:underline transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#F7B85D] hover:underline transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
