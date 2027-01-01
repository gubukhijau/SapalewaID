export type UserRole = 'CUSTOMER' | 'ADMIN';

export type OrderStatus = 'UNPAID' | 'PAID' | 'EXPIRED' | 'FAILED' | 'REFUNDED';

export type ProjectStatus =
  | 'Menunggu Pembayaran'
  | 'Pembayaran Berhasil'
  | 'Project Diterima'
  | 'Brief Review'
  | 'Dalam Pengerjaan'
  | 'Revisi'
  | 'Finalisasi'
  | 'Selesai'
  | 'File Siap Diunduh';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  whatsapp?: string;
  photoUrl?: string;
  address?: string;
  role: UserRole;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  order?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  shortDescription?: string;
  description?: string;
  thumbnail?: string;
  gallery?: string[];
  price: number;
  discountPrice?: number;
  promoLabel?: string;
  licenseInfo?: string;
  fileFormat?: string;
  fileSize?: string;
  previewUrl?: string;
  salesCount?: number;
  stock?: number;
  featured: boolean;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductAsset {
  productId: string;
  fileName: string;
  fileType?: string;
  fileSize?: string;
  downloadUrl: string;
  storagePath?: string;
  updatedAt?: unknown;
}

export interface ServicePackage {
  name: string;
  price: number;
  estimatedDays: string;
  revisions: number;
  features: string[];
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  shortDescription?: string;
  description?: string;
  coverImage?: string;
  startingPrice: number;
  estimatedDays?: string;
  revisionsIncluded?: number;
  packages?: ServicePackage[];
  active: boolean;
  featured?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  id: string;
  type: 'product' | 'service';
  name: string;
  price: number;
  quantity: number;
  packageName?: string;
  thumbnail?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp?: string;
  orderType: 'product' | 'service';
  items: OrderItem[];
  totalAmount: number;
  paymentMethod?: string;
  paymentReference?: string;
  checkoutUrl?: string;
  status: OrderStatus;
  notes?: string;
  paidAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TransactionRecord {
  id: string;
  orderId: string;
  userId: string;
  reference?: string;
  paymentMethod?: string;
  amount: number;
  status: OrderStatus;
  provider: string;
  safeSummary?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Entitlement {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  orderId: string;
  grantedAt?: unknown;
}

export interface Project {
  id: string;
  orderId: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp?: string;
  projectName: string;
  serviceId?: string;
  serviceCategory: string;
  packageName: string;
  price: number;
  briefDescription: string;
  referenceLinks?: string;
  deadline?: string;
  additionalNotes?: string;
  status: ProjectStatus;
  progress: number;
  revisionsAllowed?: number;
  revisionsUsed?: number;
  deliverableUrl?: string;
  deliverableName?: string;
  completedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectUpdate {
  id: string;
  projectId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  statusLabel?: string;
  message: string;
  attachmentUrl?: string;
  createdAt?: unknown;
}

export interface DownloadLog {
  id: string;
  userId: string;
  itemType: 'product' | 'project';
  itemId: string;
  fileName: string;
  downloadedAt?: unknown;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  thumbnail?: string;
  categorySlug: string;
  categoryName: string;
  tags?: string[];
  seoTitle?: string;
  metaDescription?: string;
  readingTime?: number;
  authorName?: string;
  status: 'draft' | 'published' | 'scheduled';
  publishedAt?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PortfolioItem {
  id: string;
  slug: string;
  title: string;
  clientName?: string;
  category: string;
  summary?: string;
  impactMetric?: string;
  year?: string;
  image: string;
  featured?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSetting {
  brandName: string;
  tagline: string;
  logoUrl?: string;
  faviconUrl?: string;
  heroEyebrow?: string;
  heroHeadline: string;
  heroAccentLine?: string;
  heroSubheadline: string;
  heroImage: string;
  heroSecondaryImage?: string;
  heroBadge?: string;
  heroCardTitle?: string;
  heroCardSubtitle?: string;
  heroPrimaryCtaLabel?: string;
  heroPrimaryCtaLink?: string;
  heroSecondaryCtaLabel?: string;
  heroSecondaryCtaLink?: string;
  featureEyebrow?: string;
  featureHeadline?: string;
  featureBody?: string;
  featureImage?: string;
  featureCtaLabel?: string;
  featureCtaLink?: string;
  aboutHeadline: string;
  aboutBody: string;
  ctaHeadline: string;
  ctaSubheadline: string;
  email: string;
  whatsapp: string;
  address: string;
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  twitterUrl?: string;
  behanceUrl?: string;
  linkedinUrl?: string;
  seoTitle: string;
  seoDescription: string;
  gaMeasurementId?: string;
  gscVerification?: string;
  maintenanceMode?: boolean;
  homeCategoriesTitle?: string;
  homeCategoriesLimit?: number;
  homeCategoriesShowProducts?: boolean;
  homeCategoriesShowServices?: boolean;
  homeCategoriesShowBlog?: boolean;
  homeCategoriesShowToolbox?: boolean;
  homeCategoriesHidden?: string;
  primaryColor?: string;
  accentColor?: string;
  adsenseEnabled?: boolean;
  adsensePublisherId?: string;
  adsenseAdsTxt?: string;
  adsenseAutoAds?: boolean;
  adsenseShowPlaceholders?: boolean;
  adsenseSlotTop?: string;
  adsenseSlotInFeed?: string;
  adsenseSlotDetail?: string;
  adsenseSlotBottom?: string;
  adsenseSlotArticleTop?: string;
  adsenseSlotArticleMiddle?: string;
  adsenseSlotArticleBottom?: string;
  adsenseSlotArticleSidebar?: string;
  adsenseSlotLabel?: string;
  adsenseFallbackTitle?: string;
  adsenseFallbackCtaLabel?: string;
  adsenseFallbackCtaLink?: string;
  updatedAt?: unknown;
}

export interface PaymentSetting {
  tripayEnabled: boolean;
  mode: 'sandbox' | 'production';
  enabledChannels: string[];
  instructions?: string;
  callbackUrl?: string;
  returnUrl?: string;
  updatedAt?: unknown;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  whatsapp?: string;
  subject?: string;
  message: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt?: unknown;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt?: unknown;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  originalPrice: number;
  thumbnail: string;
  categoryName: string;
  fileFormat: string;
  quantity: number;
}

export type ToolboxStatus = 'active' | 'beta' | 'coming_soon';

export type ToolboxIconKey =
  | 'calculator'
  | 'receipt'
  | 'file'
  | 'wrench'
  | 'layers'
  | 'globe'
  | 'chart'
  | 'shield'
  | 'clock'
  | 'sparkles';

export interface ToolboxItem {
  id: string;
  name: string;
  slug: string;
  subdomain: string;
  url: string;
  category: string;
  shortDescription?: string;
  iconKey?: ToolboxIconKey;
  status: ToolboxStatus;
  order?: number;
  featured?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
