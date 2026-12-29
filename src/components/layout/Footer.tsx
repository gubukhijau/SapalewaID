import React, { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';
import { Link } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { safeBrandImageSrc, safeHref } from '../../lib/utils';

export function Footer() {
  const { siteSettings, serviceCategories } = useData();
  const [logoBroken, setLogoBroken] = useState(false);
  const logoSrc = safeBrandImageSrc(siteSettings.logoUrl);

  useEffect(() => {
    setLogoBroken(false);
  }, [siteSettings.logoUrl]);

  const waHref = siteSettings.whatsapp
    ? `https://wa.me/${siteSettings.whatsapp.replace(/[^0-9]/g, '')}`
    : null;

  return (
    <footer className="bg-[#DCEEE8] text-[#2B302C] border-t border-[#C9E0D8] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-bold font-wordmark tracking-tight text-[#2B302C]">
              {logoSrc && !logoBroken ? (
                <img
                  src={logoSrc}
                  alt={siteSettings.brandName || 'SAPALEWA'}
                  onError={() => setLogoBroken(true)}
                  className="h-9 max-w-[160px] w-auto object-contain shrink-0"
                />
              ) : (
                <>
                  <span className="w-8 h-8 rounded-xl bg-white text-[#2B302C] flex items-center justify-center shrink-0">
                    <Leaf className="w-4 h-4" />
                  </span>
                  <span>{siteSettings.brandName || 'SAPALEWA'}</span>
                </>
              )}
            </Link>
            <p className="text-sm text-[#4A5B53] dark:text-[#B4C2BC] leading-relaxed max-w-xs">
              {siteSettings.tagline}. Creative studio &amp; marketplace produk digital siap pakai yang bersih, rapi, dan modern.
            </p>
            <p className="text-xs text-[#5C6E65] dark:text-[#98AAA2]">{siteSettings.address}</p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#A8DACB] mb-4">Navigasi</h3>
            <ul className="space-y-2.5 text-sm text-[#4A5B53] dark:text-[#B4C2BC]">
              <li><Link to="/" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Beranda</Link></li>
              <li><Link to="/produk" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Produk Digital</Link></li>
              <li><Link to="/layanan" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Layanan Desain</Link></li>
              <li><Link to="/tool-box" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Tool Box</Link></li>
              <li><Link to="/portfolio" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Portfolio</Link></li>
              <li><Link to="/blog" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Blog &amp; Insights</Link></li>
              <li><Link to="/tentang-kami" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Tentang Kami</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#A8DACB] mb-4">Kategori Layanan</h3>
            <ul className="space-y-2.5 text-sm text-[#4A5B53] dark:text-[#B4C2BC]">
              {serviceCategories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/layanan/${cat.slug}`} className="hover:text-[#1F2420] dark:hover:text-white transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#2B302C] dark:text-[#A8DACB] mb-4">Kontak</h3>
            <ul className="space-y-2.5 text-sm text-[#4A5B53] dark:text-[#B4C2BC]">
              <li>
                <a href={`mailto:${siteSettings.email}`} className="hover:text-[#1F2420] dark:hover:text-white transition-colors">
                  {siteSettings.email}
                </a>
              </li>
              {waHref && (
                <li>
                  <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">
                    WhatsApp Studio
                  </a>
                </li>
              )}
              {safeHref(siteSettings.instagramUrl) && (
                <li>
                  <a href={safeHref(siteSettings.instagramUrl)!} target="_blank" rel="noopener noreferrer" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">
                    Instagram
                  </a>
                </li>
              )}
              {safeHref(siteSettings.behanceUrl) && (
                <li>
                  <a href={safeHref(siteSettings.behanceUrl)!} target="_blank" rel="noopener noreferrer" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">
                    Behance
                  </a>
                </li>
              )}
              <li>
                <Link to="/kontak" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">
                  Formulir Konsultasi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#C4DDD4] dark:border-[#24322D] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#54655D] dark:text-[#98AAA2]">
          <p>&copy; {new Date().getFullYear()} {siteSettings.brandName}.ID. Seluruh hak cipta dilindungi.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#1F2420] dark:hover:text-white transition-colors">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
