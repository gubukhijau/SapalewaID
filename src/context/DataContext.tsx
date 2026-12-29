import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  DEFAULT_PAYMENT_SETTINGS,
  DEFAULT_SITE_SETTINGS,
  STARTER_BLOG_CATEGORIES,
  STARTER_BLOG_POSTS,
  STARTER_PORTFOLIO,
  STARTER_PRODUCTS,
  STARTER_PRODUCT_ASSETS,
  STARTER_PRODUCT_CATEGORIES,
  STARTER_SERVICES,
  STARTER_SERVICE_CATEGORIES,
  STARTER_TOOLBOX_ITEMS,
} from '../data/starterData';
import type {
  BlogPost,
  Category,
  PaymentSetting,
  PortfolioItem,
  Product,
  Service,
  SiteSetting,
  ToolboxItem,
} from '../types';

interface DataContextValue {
  products: Product[];
  productCategories: Category[];
  services: Service[];
  serviceCategories: Category[];
  portfolio: PortfolioItem[];
  blogPosts: BlogPost[];
  blogCategories: Category[];
  toolboxItems: ToolboxItem[];
  siteSettings: SiteSetting;
  paymentSettings: PaymentSetting;
  loading: boolean;
  isCatalogSeeded: boolean;
  refreshPublicData: () => Promise<void>;
  seedStarterCatalog: () => Promise<void>;
}

const DataContext = createContext<DataContextValue>({
  products: [],
  productCategories: [],
  services: [],
  serviceCategories: [],
  portfolio: [],
  blogPosts: [],
  blogCategories: [],
  toolboxItems: [],
  siteSettings: DEFAULT_SITE_SETTINGS,
  paymentSettings: DEFAULT_PAYMENT_SETTINGS,
  loading: true,
  isCatalogSeeded: false,
  refreshPublicData: async () => {},
  seedStarterCatalog: async () => {},
});

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [productCategories, setProductCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [serviceCategories, setServiceCategories] = useState<Category[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [blogCategories, setBlogCategories] = useState<Category[]>([]);
  const [toolboxItems, setToolboxItems] = useState<ToolboxItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSetting>(DEFAULT_SITE_SETTINGS);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSetting>(DEFAULT_PAYMENT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        prodSnap,
        prodCatSnap,
        srvSnap,
        srvCatSnap,
        pfSnap,
        blogSnap,
        blogCatSnap,
        toolboxSnap,
        siteSnap,
        paySnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(60))),
        getDocs(query(collection(db, 'productCategories'), limit(30))),
        getDocs(query(collection(db, 'services'), limit(40))),
        getDocs(query(collection(db, 'serviceCategories'), limit(30))),
        getDocs(query(collection(db, 'portfolio'), limit(40))),
        getDocs(query(collection(db, 'blogPosts'), where('status', '==', 'published'), limit(40))),
        getDocs(query(collection(db, 'blogCategories'), limit(20))),
        getDocs(query(collection(db, 'toolboxItems'), limit(60))),
        getDoc(doc(db, 'siteSettings', 'general')),
        getDoc(doc(db, 'paymentSettings', 'tripay')),
      ]);

      const fetchedProducts = prodSnap.docs.map((d) => d.data() as Product);
      const fetchedProdCats = prodCatSnap.docs.map((d) => d.data() as Category);
      const fetchedServices = srvSnap.docs.map((d) => d.data() as Service);
      const fetchedSrvCats = srvCatSnap.docs.map((d) => d.data() as Category);
      const fetchedPortfolio = pfSnap.docs.map((d) => d.data() as PortfolioItem);
      const fetchedPosts = blogSnap.docs.map((d) => d.data() as BlogPost);
      const fetchedBlogCats = blogCatSnap.docs.map((d) => d.data() as Category);
      const fetchedToolbox = toolboxSnap.docs.map((d) => d.data() as ToolboxItem);

      const seeded = fetchedProducts.length > 0 || fetchedServices.length > 0;
      setIsCatalogSeeded(seeded);

      setProducts(seeded ? fetchedProducts : (STARTER_PRODUCTS as Product[]));
      setProductCategories(
        fetchedProdCats.length > 0
          ? fetchedProdCats.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          : (STARTER_PRODUCT_CATEGORIES as Category[]),
      );
      setServices(seeded ? fetchedServices : (STARTER_SERVICES as Service[]));
      setServiceCategories(
        fetchedSrvCats.length > 0
          ? fetchedSrvCats.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          : (STARTER_SERVICE_CATEGORIES as Category[]),
      );
      setPortfolio(fetchedPortfolio.length > 0 ? fetchedPortfolio : (STARTER_PORTFOLIO as PortfolioItem[]));
      setBlogPosts(fetchedPosts.length > 0 ? fetchedPosts : (STARTER_BLOG_POSTS as BlogPost[]));
      setBlogCategories(
        fetchedBlogCats.length > 0
          ? fetchedBlogCats.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          : (STARTER_BLOG_CATEGORIES as Category[]),
      );
      setToolboxItems(
        fetchedToolbox.length > 0
          ? fetchedToolbox.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          : (STARTER_TOOLBOX_ITEMS as ToolboxItem[]),
      );

      if (siteSnap.exists()) {
        setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...(siteSnap.data() as Partial<SiteSetting>) });
      } else {
        setSiteSettings(DEFAULT_SITE_SETTINGS);
      }

      if (paySnap.exists()) {
        setPaymentSettings({ ...DEFAULT_PAYMENT_SETTINGS, ...(paySnap.data() as Partial<PaymentSetting>) });
      } else {
        setPaymentSettings(DEFAULT_PAYMENT_SETTINGS);
      }
    } catch {
      // Render curated defaults if Firestore public read is unreachable during initial boot
      setProducts(STARTER_PRODUCTS as Product[]);
      setProductCategories(STARTER_PRODUCT_CATEGORIES as Category[]);
      setServices(STARTER_SERVICES as Service[]);
      setServiceCategories(STARTER_SERVICE_CATEGORIES as Category[]);
      setPortfolio(STARTER_PORTFOLIO as PortfolioItem[]);
      setBlogPosts(STARTER_BLOG_POSTS as BlogPost[]);
      setBlogCategories(STARTER_BLOG_CATEGORIES as Category[]);
      setToolboxItems(STARTER_TOOLBOX_ITEMS as ToolboxItem[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData().catch(() => {});
  }, [refreshPublicData]);

  // Explicit Admin-triggered starter catalog initializer (never runs automatically on mount)
  const seedStarterCatalog = useCallback(async () => {
    const batch = writeBatch(db);
    const ts = serverTimestamp();

    STARTER_PRODUCT_CATEGORIES.forEach((cat) => {
      batch.set(doc(db, 'productCategories', cat.id), { ...cat, createdAt: ts, updatedAt: ts });
    });
    STARTER_SERVICE_CATEGORIES.forEach((cat) => {
      batch.set(doc(db, 'serviceCategories', cat.id), { ...cat, createdAt: ts, updatedAt: ts });
    });
    STARTER_BLOG_CATEGORIES.forEach((cat) => {
      batch.set(doc(db, 'blogCategories', cat.id), { ...cat, createdAt: ts, updatedAt: ts });
    });
    STARTER_PRODUCTS.forEach((prod) => {
      batch.set(doc(db, 'products', prod.id), { ...prod, createdAt: ts, updatedAt: ts });
    });
    STARTER_PRODUCT_ASSETS.forEach((asset) => {
      batch.set(doc(db, 'productAssets', asset.productId), { ...asset, updatedAt: ts });
    });
    STARTER_SERVICES.forEach((srv) => {
      batch.set(doc(db, 'services', srv.id), { ...srv, createdAt: ts, updatedAt: ts });
    });
    STARTER_PORTFOLIO.forEach((pf) => {
      batch.set(doc(db, 'portfolio', pf.id), { ...pf, createdAt: ts, updatedAt: ts });
    });
    STARTER_BLOG_POSTS.forEach((post) => {
      batch.set(doc(db, 'blogPosts', post.id), { ...post, createdAt: ts, updatedAt: ts });
    });
    STARTER_TOOLBOX_ITEMS.forEach((item) => {
      batch.set(doc(db, 'toolboxItems', item.id), { ...item, createdAt: ts, updatedAt: ts });
    });

    await batch.commit();
    await setDoc(doc(db, 'siteSettings', 'general'), { ...DEFAULT_SITE_SETTINGS, updatedAt: ts });
    await setDoc(doc(db, 'paymentSettings', 'tripay'), { ...DEFAULT_PAYMENT_SETTINGS, updatedAt: ts });
    await refreshPublicData();
  }, [refreshPublicData]);

  return (
    <DataContext.Provider
      value={{
        products,
        productCategories,
        services,
        serviceCategories,
        portfolio,
        blogPosts,
        blogCategories,
        toolboxItems,
        siteSettings,
        paymentSettings,
        loading,
        isCatalogSeeded,
        refreshPublicData,
        seedStarterCatalog,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}
