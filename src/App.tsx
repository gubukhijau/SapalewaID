import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { DataProvider, useData } from './context/DataContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ui/Primitives';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/public/HomePage';
import { ProductsPage } from './pages/public/ProductsPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { ServicesPage, ServiceDetailPage } from './pages/public/ServicesPage';
import { PortfolioPage } from './pages/public/PortfolioPage';
import { BlogPage, BlogDetailPage } from './pages/public/BlogPage';
import { AboutPage, ContactPage, LegalPage } from './pages/public/StaticPages';
import { AuthPage } from './pages/auth/AuthPages';
import { CheckoutPage, PaymentPage } from './pages/checkout/CheckoutPage';
import { CustomerDashboard } from './pages/dashboard/CustomerDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';

function AppRoutes() {
  const { path } = useRouter();
  const { siteSettings } = useData();
  const cleanPath = path.replace(/\/+$/, '') || '/';

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('sapalewa_theme');
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  if (siteSettings.maintenanceMode && !cleanPath.startsWith('/admin') && !cleanPath.startsWith('/login')) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFFDF7] dark:bg-[#1B1311]">
        <div className="max-w-md text-center space-y-3 soft-card p-8">
          <h1 className="font-display-playful text-2xl uppercase text-[#351F1A] dark:text-[#FFF8EC]">Sedang dalam pemeliharaan</h1>
          <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4]">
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
  } else if (cleanPath.startsWith('/payment/')) {
    content = <PaymentPage orderId={decodeURIComponent(cleanPath.slice('/payment/'.length))} />;
  } else if (cleanPath === '/dashboard' || cleanPath.startsWith('/dashboard/')) {
    const sub = cleanPath === '/dashboard' ? '' : cleanPath.slice('/dashboard/'.length);
    content = <CustomerDashboard subRoute={sub} />;
  } else if (cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
    const sub = cleanPath === '/admin' ? '' : cleanPath.slice('/admin/'.length);
    content = <AdminDashboard subRoute={sub} />;
  } else {
    content = <HomePage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7] dark:bg-[#1B1311] text-[#351F1A] dark:text-[#FFF8EC] transition-colors">
      <Navbar />
      <main className="flex-1">{content}</main>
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
