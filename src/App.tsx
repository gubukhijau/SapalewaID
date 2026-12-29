import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { DataProvider, useData } from './context/DataContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ui/Primitives';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AdSenseLoader, AdSlot } from './components/ads/AdSlot';
import { HomePage } from './pages/public/HomePage';
import { ProductsPage } from './pages/public/ProductsPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { ServicesPage, ServiceDetailPage } from './pages/public/ServicesPage';
import { PortfolioPage } from './pages/public/PortfolioPage';
import { BlogPage, BlogDetailPage } from './pages/public/BlogPage';
import { AboutPage, ContactPage, LegalPage } from './pages/public/StaticPages';
import { ToolBoxPage } from './pages/public/ToolBoxPage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { AuthPage } from './pages/auth/AuthPages';
import { CheckoutPage, PaymentPage } from './pages/checkout/CheckoutPage';
import { CustomerDashboard } from './pages/dashboard/CustomerDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { safeBrandImageSrc } from './lib/utils';

function AppRoutes() {
  const { path } = useRouter();
  const { siteSettings } = useData();
  const cleanPath = path.replace(/\/+$/, '') || '/';

  React.useEffect(() => {
    document.documentElement.classList.remove('dark');
    try {
      localStorage.removeItem('sapalewa_theme');
    } catch {
      // Ignore storage access errors
    }
  }, []);

  React.useEffect(() => {
    const faviconSrc = safeBrandImageSrc(siteSettings.faviconUrl);
    const rels = ['icon', 'shortcut icon', 'apple-touch-icon'];
    rels.forEach((rel) => {
      const selector = `link[data-sapalewa-favicon="true"][rel="${rel}"]`;
      const existing = document.head.querySelector<HTMLLinkElement>(selector);
      if (faviconSrc) {
        const link = existing || document.createElement('link');
        link.rel = rel;
        link.href = faviconSrc;
        link.setAttribute('data-sapalewa-favicon', 'true');
        if (!existing) document.head.appendChild(link);
      } else if (existing) {
        existing.remove();
      }
    });
  }, [siteSettings.faviconUrl]);

  if (siteSettings.maintenanceMode && !cleanPath.startsWith('/admin') && !cleanPath.startsWith('/login')) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-[#111614]">
        <div className="max-w-md text-center space-y-3 soft-card p-8">
          <h1 className="text-2xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">Sedang dalam pemeliharaan</h1>
          <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC]">
            SAPALEWA.ID sedang diperbarui untuk pengalaman yang lebih baik. Silakan kembali beberapa saat lagi.
          </p>
        </div>
      </div>
    );
  }

  let content: React.ReactNode;
  if (cleanPath === '/') {
    content = <HomePage />;
  } else if (cleanPath === '/produk') {
    content = <ProductsPage />;
  } else if (cleanPath.startsWith('/produk/')) {
    content = <ProductDetailPage slug={decodeURIComponent(cleanPath.slice('/produk/'.length))} />;
  } else if (cleanPath.startsWith('/kategori/')) {
    content = <ProductsPage initialCategory={decodeURIComponent(cleanPath.slice('/kategori/'.length))} />;
  } else if (cleanPath === '/layanan') {
    content = <ServicesPage />;
  } else if (cleanPath.startsWith('/layanan/')) {
    content = <ServiceDetailPage slug={decodeURIComponent(cleanPath.slice('/layanan/'.length))} />;
  } else if (cleanPath === '/tool-box' || cleanPath === '/toolbox') {
    content = <ToolBoxPage />;
  } else if (cleanPath === '/portfolio') {
    content = <PortfolioPage />;
  } else if (cleanPath === '/blog') {
    content = <BlogPage />;
  } else if (cleanPath.startsWith('/blog/')) {
    content = <BlogDetailPage slug={decodeURIComponent(cleanPath.slice('/blog/'.length))} />;
  } else if (cleanPath.startsWith('/category/')) {
    content = <BlogPage initialCategory={decodeURIComponent(cleanPath.slice('/category/'.length))} />;
  } else if (cleanPath === '/tentang-kami') {
    content = <AboutPage />;
  } else if (cleanPath === '/kontak') {
    content = <ContactPage />;
  } else if (cleanPath === '/privacy-policy') {
    content = <LegalPage type="privacy" />;
  } else if (cleanPath === '/terms') {
    content = <LegalPage type="terms" />;
  } else if (cleanPath === '/login') {
    content = <AuthPage mode="login" />;
  } else if (cleanPath === '/register') {
    content = <AuthPage mode="register" />;
  } else if (cleanPath === '/reset-password') {
    content = <AuthPage mode="reset" />;
  } else if (cleanPath === '/checkout') {
    content = <CheckoutPage />;
  } else if (cleanPath === '/payment') {
    content = <CustomerDashboard subRoute="orders" />;
  } else if (cleanPath.startsWith('/payment/')) {
    content = <PaymentPage orderId={decodeURIComponent(cleanPath.slice('/payment/'.length))} />;
  } else if (cleanPath === '/dashboard' || cleanPath.startsWith('/dashboard/')) {
    const sub = cleanPath === '/dashboard' ? '' : cleanPath.slice('/dashboard/'.length);
    content = <CustomerDashboard subRoute={sub} />;
  } else if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
    const sub = cleanPath === '/admin' ? '' : cleanPath.slice('/admin/'.length);
    content = <AdminDashboard subRoute={sub} />;
  } else {
    content = <NotFoundPage />;
  }

  const isAdminRoute = cleanPath === '/admin' || cleanPath.startsWith('/admin/');
  const showGlobalBottomAd = cleanPath !== '/admin/adsense';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#111614] text-[#2B302C] dark:text-[#F2F6F4] transition-colors">
      <AdSenseLoader />
      <Navbar />
      <main className="flex-1">{content}</main>
      {showGlobalBottomAd && (
        <div className="bg-white dark:bg-[#111614] border-t border-[#E8EEEA] dark:border-[#222D28] py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <AdSlot
              slotKey="bottom"
              variant={isAdminRoute ? 'compact' : 'banner'}
              previewMode={isAdminRoute}
            />
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider>
        <ToastProvider>
          <AuthProvider>
            <DataProvider>
              <CartProvider>
                <AppRoutes />
              </CartProvider>
            </DataProvider>
          </AuthProvider>
        </ToastProvider>
      </RouterProvider>
    </ErrorBoundary>
  );
}
