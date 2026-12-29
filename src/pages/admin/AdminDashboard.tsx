import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  CreditCard,
  Database,
  Edit2,
  FileText,
  FolderKanban,
  Globe,
  Image,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Link, useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { db } from '../../lib/firebase';
import {
  formatDateID,
  formatIDR,
  getOrderStatusClass,
  getProgressForStatus,
  makeId,
  ORDER_STATUS_LABELS,
  PROJECT_STATUS_FLOW,
  slugify,
} from '../../lib/utils';
import { STUDIO_IMAGES } from '../../data/starterData';
import { Button, EmptyState, InputField, Modal, TextareaField } from '../../components/ui/Primitives';
import {
  AdSenseSettingsPanel,
  BlogCmsPanel,
  CategoriesPanel,
  InquiriesPanel,
  PaymentSettingsPanel,
  PortfolioCmsPanel,
  WebsiteSettingsPanel,
} from './AdminCmsPanels';
import { ToolboxCmsPanel } from './ToolboxCmsPanel';
import type {
  BlogPost,
  Inquiry,
  Order,
  Product,
  Project,
  ProjectStatus,
  Service,
  TransactionRecord,
  UserProfile,
} from '../../types';

type AdminTab =
  | 'overview'
  | 'website'
  | 'products'
  | 'categories'
  | 'services'
  | 'toolbox'
  | 'orders'
  | 'transactions'
  | 'projects'
  | 'customers'
  | 'blog'
  | 'portfolio'
  | 'inquiries'
  | 'adsense'
  | 'payment-settings'
  | 'settings';

const ADMIN_NAV: { key: AdminTab; label: string; to: string; icon: React.ReactNode }[] = [
  { key: 'overview', label: 'Overview', to: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
  { key: 'website', label: 'Website & Banner', to: '/admin/website', icon: <Globe className="w-4 h-4" /> },
  { key: 'products', label: 'Produk Digital', to: '/admin/products', icon: <Package className="w-4 h-4" /> },
  { key: 'categories', label: 'Kategori', to: '/admin/categories', icon: <Tag className="w-4 h-4" /> },
  { key: 'services', label: 'Layanan Jasa', to: '/admin/services', icon: <Briefcase className="w-4 h-4" /> },
  { key: 'toolbox', label: 'Tool Box', to: '/admin/toolbox', icon: <Wrench className="w-4 h-4" /> },
  { key: 'orders', label: 'Pesanan', to: '/admin/orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { key: 'transactions', label: 'Transaksi', to: '/admin/transactions', icon: <CreditCard className="w-4 h-4" /> },
  { key: 'projects', label: 'Project Desain', to: '/admin/projects', icon: <FolderKanban className="w-4 h-4" /> },
  { key: 'customers', label: 'Pelanggan', to: '/admin/customers', icon: <Users className="w-4 h-4" /> },
  { key: 'blog', label: 'Blog CMS', to: '/admin/blog', icon: <FileText className="w-4 h-4" /> },
  { key: 'portfolio', label: 'Portfolio', to: '/admin/portfolio', icon: <Image className="w-4 h-4" /> },
  { key: 'inquiries', label: 'Pesan Masuk', to: '/admin/inquiries', icon: <Mail className="w-4 h-4" /> },
  { key: 'adsense', label: 'Iklan AdSense', to: '/admin/adsense', icon: <Megaphone className="w-4 h-4" /> },
  { key: 'payment-settings', label: 'Payment Tripay', to: '/admin/payment-settings', icon: <CreditCard className="w-4 h-4" /> },
  { key: 'settings', label: 'General Settings', to: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
];

export function AdminDashboard({ subRoute }: { subRoute: string }) {
  const { user, isAdmin, authReady, getIdToken, logout } = useAuth();
  const { products, productCategories, services, serviceCategories, portfolio, isCatalogSeeded, seedStarterCatalog, refreshPublicData } = useData();
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const validTabs: AdminTab[] = ADMIN_NAV.map((n) => n.key);
  const activeTab: AdminTab = validTabs.includes(subRoute as AdminTab) ? (subRoute as AdminTab) : 'overview';

  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  // Product modal
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editProd, setEditProd] = useState<Product | null>(null);
  const [editProdAssetUrl, setEditProdAssetUrl] = useState('');
  const [editProdAssetName, setEditProdAssetName] = useState('');

  // Service modal
  const [srvModalOpen, setSrvModalOpen] = useState(false);
  const [editSrv, setEditSrv] = useState<Service | null>(null);

  // Project modal
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [projectNote, setProjectNote] = useState('');

  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [ordSnap, txSnap, prjSnap, usrSnap, postSnap, inqSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), limit(100))),
        getDocs(query(collection(db, 'transactions'), limit(100))),
        getDocs(query(collection(db, 'projects'), limit(100))),
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'blogPosts'), limit(100))),
        getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100))).catch(() =>
          getDocs(query(collection(db, 'inquiries'), limit(100))),
        ),
      ]);
      setOrders(ordSnap.docs.map((d) => d.data() as Order));
      setTransactions(txSnap.docs.map((d) => d.data() as TransactionRecord));
      setProjects(prjSnap.docs.map((d) => d.data() as Project));
      setCustomers(usrSnap.docs.map((d) => d.data() as UserProfile));
      setAllPosts(postSnap.docs.map((d) => d.data() as BlogPost));
      setInquiries(inqSnap.docs.map((d) => d.data() as Inquiry));
    } catch {
      showToast('Sebagian data Admin gagal dimuat.', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData().catch(() => setLoading(false));
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, isAdmin, loadAdminData]);

  const paidOrders = useMemo(() => orders.filter((o) => o.status === 'PAID'), [orders]);
  const totalRevenue = useMemo(() => paidOrders.reduce((s, o) => s + o.totalAmount, 0), [paidOrders]);
  const chartData = useMemo(() => {
    const grouped: Record<string, number> = {
      'Produk Digital': 0,
      'Jasa Desain': 0,
    };
    paidOrders.forEach((o) => {
      if (o.orderType === 'product') grouped['Produk Digital'] += o.totalAmount;
      else grouped['Jasa Desain'] += o.totalAmount;
    });
    return Object.entries(grouped).map(([name, revenue]) => ({ name, revenue }));
  }, [paidOrders]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterCatalog();
      await loadAdminData();
      showToast('Katalog awal SAPALEWA berhasil dipublikasikan ke Firestore.', 'success');
    } catch {
      showToast('Gagal melakukan seeding katalog.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const openEditProduct = async (p?: Product) => {
    if (p) {
      setEditProd(p);
      try {
        const assetSnap = await getDoc(doc(db, 'productAssets', p.id));
        if (assetSnap.exists()) {
          const data = assetSnap.data() as { fileName?: string; downloadUrl?: string };
          setEditProdAssetName(data.fileName || '');
          setEditProdAssetUrl(data.downloadUrl || '');
        } else {
          setEditProdAssetName('');
          setEditProdAssetUrl('');
        }
      } catch {
        setEditProdAssetName('');
        setEditProdAssetUrl('');
      }
    } else {
      setEditProd({
        id: '',
        slug: '',
        name: '',
        categorySlug: productCategories[0]?.slug || 'design-template',
        categoryName: productCategories[0]?.name || 'Design Template',
        shortDescription: '',
        description: '',
        thumbnail: STUDIO_IMAGES.brandKit,
        gallery: [],
        price: 150000,
        discountPrice: 0,
        promoLabel: '',
        licenseInfo: 'Lisensi komersial standar.',
        fileFormat: 'Figma, PDF',
        fileSize: '50 MB',
        featured: false,
        active: true,
        salesCount: 0,
        stock: -1,
      });
      setEditProdAssetName('');
      setEditProdAssetUrl('');
    }
    setProdModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProd || !editProd.name.trim()) return;
    const id = editProd.id || makeId('prod');
    const cat = productCategories.find((c) => c.slug === editProd.categorySlug);
    try {
      await setDoc(doc(db, 'products', id), {
        id,
        slug: slugify(editProd.slug || editProd.name),
        name: editProd.name.trim().slice(0, 160),
        categorySlug: editProd.categorySlug,
        categoryName: cat?.name || editProd.categoryName,
        shortDescription: (editProd.shortDescription || '').slice(0, 320),
        description: (editProd.description || '').slice(0, 5000),
        thumbnail: (editProd.thumbnail || '').slice(0, 500),
        gallery: editProd.thumbnail ? [editProd.thumbnail] : [],
        price: Math.max(0, Number(editProd.price) || 0),
        discountPrice: Math.max(0, Number(editProd.discountPrice) || 0),
        promoLabel: (editProd.promoLabel || '').slice(0, 40),
        licenseInfo: (editProd.licenseInfo || '').slice(0, 500),
        fileFormat: (editProd.fileFormat || '').slice(0, 120),
        fileSize: (editProd.fileSize || '').slice(0, 40),
        previewUrl: (editProd.previewUrl || '').slice(0, 500),
        salesCount: Number(editProd.salesCount) || 0,
        stock: Number(editProd.stock ?? -1),
        featured: Boolean(editProd.featured),
        active: Boolean(editProd.active),
        createdAt: editProd.id ? editProd.createdAt || serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (editProdAssetUrl.trim()) {
        await setDoc(doc(db, 'productAssets', id), {
          productId: id,
          fileName: (editProdAssetName.trim() || `${slugify(editProd.name)}.zip`).slice(0, 200),
          fileType: editProd.fileFormat || 'Digital File',
          fileSize: editProd.fileSize || '',
          downloadUrl: editProdAssetUrl.trim().slice(0, 1000),
          updatedAt: serverTimestamp(),
        });
      }

      setProdModalOpen(false);
      await refreshPublicData();
      showToast('Produk digital tersimpan.', 'success');
    } catch {
      showToast('Gagal menyimpan produk.', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      await refreshPublicData();
      showToast('Produk dihapus.', 'success');
    } catch {
      showToast('Gagal menghapus produk.', 'error');
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editSrv || !editSrv.name.trim()) return;
    const id = editSrv.id || makeId('srv');
    const cat = serviceCategories.find((c) => c.slug === editSrv.categorySlug);
    try {
      await setDoc(doc(db, 'services', id), {
        id,
        slug: slugify(editSrv.slug || editSrv.name),
        name: editSrv.name.trim().slice(0, 160),
        categorySlug: editSrv.categorySlug,
        categoryName: cat?.name || editSrv.categoryName,
        shortDescription: (editSrv.shortDescription || '').slice(0, 320),
        description: (editSrv.description || '').slice(0, 4000),
        coverImage: (editSrv.coverImage || '').slice(0, 500),
        startingPrice: Math.max(0, Number(editSrv.startingPrice) || 0),
        estimatedDays: (editSrv.estimatedDays || '5–7 hari kerja').slice(0, 60),
        revisionsIncluded: Number(editSrv.revisionsIncluded) || 3,
        packages: editSrv.packages || [
          {
            name: 'Standar',
            price: Math.max(0, Number(editSrv.startingPrice) || 0),
            estimatedDays: editSrv.estimatedDays || '5–7 hari kerja',
            revisions: Number(editSrv.revisionsIncluded) || 3,
            features: ['Konsep orisinal', 'Revisi terarah', 'File sumber final'],
          },
        ],
        active: Boolean(editSrv.active),
        featured: Boolean(editSrv.featured),
        createdAt: editSrv.id ? editSrv.createdAt || serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSrvModalOpen(false);
      await refreshPublicData();
      showToast('Layanan jasa tersimpan.', 'success');
    } catch {
      showToast('Gagal menyimpan layanan.', 'error');
    }
  };

  const handleVerifyPaid = async (order: Order) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'PAID',
        paidAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const txId = makeId('tx');
      await setDoc(doc(db, 'transactions', txId), {
        id: txId,
        orderId: order.id,
        userId: order.userId,
        reference: order.paymentReference || `ADMIN-${order.orderNumber}`,
        paymentMethod: order.paymentMethod || 'Manual Verification',
        amount: order.totalAmount,
        status: 'PAID',
        provider: order.paymentReference ? 'Tripay' : 'Manual Admin',
        safeSummary: `Diverifikasi Lunas oleh Admin untuk ${order.orderNumber}`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (order.orderType === 'product') {
        for (const item of order.items) {
          const entId = `${order.userId}_${item.id}`;
          await setDoc(doc(db, 'entitlements', entId), {
            id: entId,
            userId: order.userId,
            productId: item.id,
            productName: item.name,
            orderId: order.id,
            grantedAt: serverTimestamp(),
          });
        }
      } else {
        const linkedProject = projects.find((p) => p.orderId === order.id);
        if (linkedProject) {
          await updateDoc(doc(db, 'projects', linkedProject.id), {
            status: 'Pembayaran Berhasil',
            progress: 15,
            updatedAt: serverTimestamp(),
          });
        }
      }

      await loadAdminData();
      showToast(`Order ${order.orderNumber} diverifikasi LUNAS. Akses pelanggan otomatis dibuka.`, 'success');
    } catch {
      showToast('Gagal memverifikasi pembayaran order.', 'error');
    }
  };

  const handleRefundOrder = async (order: Order) => {
    try {
      const token = await getIdToken();
      if (token && order.paymentReference) {
        await fetch('/api/payment/refund', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ orderId: order.id, reference: order.paymentReference, reason: 'Refund diproses Admin CMS' }),
        }).catch(() => {});
      }
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'REFUNDED',
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
      showToast(`Order ${order.orderNumber} ditandai REFUNDED.`, 'info');
    } catch {
      showToast('Gagal memproses refund.', 'error');
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProject || !user) return;
    try {
      const isDone = editProject.status === 'Selesai' || editProject.status === 'File Siap Diunduh';
      const patch: Record<string, unknown> = {
        status: editProject.status,
        progress: Number(editProject.progress),
        revisionsAllowed: Number(editProject.revisionsAllowed || 3),
        revisionsUsed: Number(editProject.revisionsUsed || 0),
        deliverableUrl: (editProject.deliverableUrl || '').trim().slice(0, 1000),
        deliverableName: (editProject.deliverableName || '').trim().slice(0, 200),
        updatedAt: serverTimestamp(),
      };
      if (isDone) patch.completedAt = serverTimestamp();

      await updateDoc(doc(db, 'projects', editProject.id), patch);

      if (projectNote.trim()) {
        const updId = makeId('upd');
        await setDoc(doc(db, 'projects', editProject.id, 'updates', updId), {
          id: updId,
          projectId: editProject.id,
          authorId: user.uid,
          authorName: 'Tim Admin Sapalewa',
          authorRole: 'ADMIN',
          statusLabel: editProject.status,
          message: projectNote.trim().slice(0, 2000),
          attachmentUrl: (editProject.deliverableUrl || '').trim().slice(0, 1000),
          createdAt: serverTimestamp(),
        });
      }
      setEditProject(null);
      setProjectNote('');
      await loadAdminData();
      showToast('Progress project diperbarui.', 'success');
    } catch {
      showToast('Gagal memperbarui project.', 'error');
    }
  };

  const handleToggleCustomerRole = async (cust: UserProfile) => {
    const newRole = cust.role === 'ADMIN' ? 'CUSTOMER' : 'ADMIN';
    try {
      await updateDoc(doc(db, 'users', cust.uid), {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
      if (newRole === 'ADMIN') {
        await setDoc(doc(db, 'admins', cust.uid), {
          uid: cust.uid,
          email: cust.email,
          grantedBy: user?.uid || 'admin',
          createdAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(doc(db, 'admins', cust.uid));
      }
      await loadAdminData();
      showToast(`Role ${cust.name} diubah menjadi ${newRole}.`, 'success');
    } catch {
      showToast('Gagal mengubah role pengguna.', 'error');
    }
  };

  const handleToggleCustomerActive = async (cust: UserProfile) => {
    try {
      await updateDoc(doc(db, 'users', cust.uid), {
        active: !cust.active,
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
      showToast(`Status akun ${cust.name} diperbarui.`, 'success');
    } catch {
      showToast('Gagal mengubah status akun.', 'error');
    }
  };

  if (!authReady) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-[#85818A]">Memverifikasi akses Admin...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<Settings className="w-6 h-6" />}
          title="Akses Terbatas — Admin CMS"
          description="Halaman ini hanya dapat diakses oleh akun Admin terverifikasi. Masuk dengan akun Administrator SAPALEWA."
          action={<Button onClick={() => navigate(user ? '/dashboard' : '/login?redirect=/admin')}>{user ? 'Ke Dashboard Pelanggan' : 'Masuk'}</Button>}
        />
      </div>
    );
  }

  const filteredOrders = orderStatusFilter === 'ALL' ? orders : orders.filter((o) => o.status === orderStatusFilter);

  return (
    <div className="bg-[#F5F7F6] dark:bg-[#111614] min-h-[calc(100vh-140px)] transition-colors">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 soft-card p-3 space-y-0.5">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#2F6A53] dark:text-[#9FD3C3]">Admin CMS</p>
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.key}
              to={item.to}
              className={`flex items-center gap-2.5 px-3 py-2 text-sm font-semibold rounded-xl transition-all ${
                activeTab === item.key
                  ? 'bg-[#DCEEE8] text-[#2B302C] dark:bg-[#243B33] dark:text-[#F2F6F4]'
                  : 'text-[#5F6963] dark:text-[#B4C0B9] hover:bg-[#F5F7F6] dark:hover:bg-[#1F2925] hover:text-[#2B302C] dark:hover:text-[#F2F6F4]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
          <div className="pt-2 mt-2 border-t border-[#E5ECE9] dark:border-[#26322D]">
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold rounded-xl text-[#C2412E] dark:text-[#F88A78] hover:bg-[#FEE8E4] dark:hover:bg-[#3A1E1A] transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Keluar</span>
            </button>
          </div>
        </aside>

        <main className="lg:col-span-9 space-y-6">
          {!isCatalogSeeded && (
            <div className="p-5 rounded-2xl bg-[#F0E8DE] dark:bg-[#2A231C] border border-[#E0D3C2] dark:border-[#3E3328] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4]">Inisialisasi Katalog Awal Firestore</p>
                <p className="text-xs text-[#5A4B3C] dark:text-[#D5C6B5]">
                  Database Firestore Anda saat ini masih kosong. Klik tombol di samping untuk menyimpan kategori, produk, layanan, portfolio, blog, dan pengaturan awal ke Firestore.
                </p>
              </div>
              <Button size="sm" onClick={handleSeed} disabled={seeding}>
                <Database className="w-4 h-4" />
                <span>{seeding ? 'Memproses...' : 'Inisialisasi Data Awal'}</span>
              </Button>
            </div>
          )}

          {loading ? (
            <div className="soft-card p-8 text-sm text-[#5F6963] dark:text-[#B4C0B9]">Memuat panel Admin CMS...</div>
          ) : activeTab === 'overview' ? (
            <>
              <div className="sunny-hero-gradient rounded-[24px] p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 border border-[#DCE7E2] dark:border-[#24322C]">
                <div>
                  <p className="text-xs font-semibold text-[#4F6B60] dark:text-[#9FD3C3]">
                    Panel Kendali Utama
                  </p>
                  <h1 className="font-display-playful text-2xl sm:text-3xl text-[#2B302C] dark:text-[#F2F6F4] mt-1">
                    Ringkasan Bisnis
                  </h1>
                </div>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar</span>
                </Button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Pendapatan', val: formatIDR(totalRevenue), bg: 'bg-[#CFE7E0] dark:bg-[#1E2E28]' },
                  { label: 'Transaksi Lunas', val: paidOrders.length, bg: 'bg-[#EAE1D5] dark:bg-[#26201A]' },
                  { label: 'Pelanggan Terdaftar', val: customers.length, bg: 'bg-white dark:bg-[#171E1B] border border-[#E5ECE9] dark:border-[#26322D]' },
                  { label: 'Project Aktif', val: projects.filter((p) => p.status !== 'Selesai' && p.status !== 'File Siap Diunduh').length, bg: 'bg-[#DCEEE8] dark:bg-[#1B2B25]' },
                ].map((k) => (
                  <div key={k.label} className={`${k.bg} rounded-[20px] p-5`}>
                    <p className="text-xs font-semibold text-[#4F5A54] dark:text-[#C5D2CB]">{k.label}</p>
                    <p className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums mt-2">{k.val}</p>
                  </div>
                ))}
              </div>

              <div className="soft-card p-6 space-y-4">
                <h2 className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4]">Distribusi Pendapatan Terverifikasi</h2>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" stroke="#5F6963" fontSize={12} fontWeight={600} tickLine={false} axisLine={{ stroke: '#E5ECE9' }} />
                      <YAxis stroke="#5F6963" fontSize={12} fontWeight={600} tickLine={false} axisLine={false} />
                      <Tooltip
                        formatter={(val) => formatIDR(Number(val))}
                        contentStyle={{
                          border: '1px solid #E5ECE9',
                          borderRadius: '14px',
                          backgroundColor: '#FFFFFF',
                          boxShadow: '0 12px 28px -12px rgba(30,45,38,0.16)',
                          fontWeight: 600,
                          color: '#2B302C',
                        }}
                      />
                      <Bar dataKey="revenue" fill="#6B9E8E" radius={[12, 12, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          ) : activeTab === 'website' ? (
            <WebsiteSettingsPanel mode="website" />
          ) : activeTab === 'adsense' ? (
            <AdSenseSettingsPanel />
          ) : activeTab === 'settings' ? (
            <WebsiteSettingsPanel mode="general" />
          ) : activeTab === 'payment-settings' ? (
            <PaymentSettingsPanel />
          ) : activeTab === 'categories' ? (
            <CategoriesPanel onRefresh={refreshPublicData} />
          ) : activeTab === 'toolbox' ? (
            <ToolboxCmsPanel />
          ) : activeTab === 'blog' ? (
            <BlogCmsPanel posts={allPosts} onRefresh={loadAdminData} />
          ) : activeTab === 'portfolio' ? (
            <PortfolioCmsPanel items={portfolio} onRefresh={refreshPublicData} />
          ) : activeTab === 'inquiries' ? (
            <InquiriesPanel inquiries={inquiries} onRefresh={loadAdminData} />
          ) : activeTab === 'products' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#303034]">Produk Digital</h2>
                <Button size="sm" onClick={() => openEditProduct()}><Plus className="w-4 h-4" /><span>Tambah Produk</span></Button>
              </div>
              <div className="soft-card overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#FAF8FC] text-xs text-[#85818A] text-left border-b border-[#EAE7ED]">
                    <tr>
                      <th className="px-5 py-3 font-medium">Produk</th>
                      <th className="px-5 py-3 font-medium">Kategori</th>
                      <th className="px-5 py-3 font-medium text-right">Harga</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE7ED]">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="px-5 py-3 font-medium text-[#303034]">{p.name}</td>
                        <td className="px-5 py-3 text-xs text-[#85818A]">{p.categoryName}</td>
                        <td className="px-5 py-3 text-right font-mono tabular-nums">{formatIDR(p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price)}</td>
                        <td className="px-5 py-3 text-xs">{p.active ? 'Aktif' : 'Nonaktif'}</td>
                        <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                          <button type="button" onClick={() => openEditProduct(p)} className="text-[#806A99]" aria-label="Edit produk"><Edit2 className="w-4 h-4 inline" /></button>
                          <button type="button" onClick={() => handleDeleteProduct(p.id)} className="text-[#B91C1C]" aria-label="Hapus produk"><Trash2 className="w-4 h-4 inline" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'services' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#303034]">Layanan Jasa Desain</h2>
                <Button
                  size="sm"
                  onClick={() => {
                    setEditSrv({
                      id: '',
                      slug: '',
                      name: '',
                      categorySlug: serviceCategories[0]?.slug || 'logo-design',
                      categoryName: serviceCategories[0]?.name || 'Logo Design',
                      shortDescription: '',
                      description: '',
                      coverImage: STUDIO_IMAGES.brandingService,
                      startingPrice: 1200000,
                      estimatedDays: '5–7 hari kerja',
                      revisionsIncluded: 3,
                      active: true,
                      featured: true,
                    });
                    setSrvModalOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Layanan</span>
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map((s) => (
                  <div key={s.id} className="soft-card p-5 flex justify-between items-start gap-4">
                    <div>
                      <p className="text-xs text-[#85818A]">{s.categoryName} · {s.estimatedDays}</p>
                      <p className="text-base font-semibold text-[#303034] mt-0.5">{s.name}</p>
                      <p className="text-sm font-mono tabular-nums text-[#806A99] mt-1">{formatIDR(s.startingPrice)}</p>
                    </div>
                    <button type="button" onClick={() => { setEditSrv(s); setSrvModalOpen(true); }} className="text-[#806A99]" aria-label="Edit layanan">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'orders' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#303034]">Order Management</h2>
                <select value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)} className="px-3 py-2 text-xs border border-[#EAE7ED] rounded-xl bg-white">
                  <option value="ALL">Semua Status</option>
                  <option value="UNPAID">Menunggu Pembayaran</option>
                  <option value="PAID">Lunas</option>
                  <option value="REFUNDED">Refund</option>
                  <option value="EXPIRED">Kedaluwarsa</option>
                </select>
              </div>
              <div className="soft-card overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#FAF8FC] text-xs text-[#85818A] text-left border-b border-[#EAE7ED]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Order</th>
                      <th className="px-4 py-3 font-medium">Pelanggan</th>
                      <th className="px-4 py-3 font-medium text-right">Total</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE7ED]">
                    {filteredOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="px-4 py-3 font-mono text-xs">{ord.orderNumber}<br /><span className="text-[#85818A]">{formatDateID(ord.createdAt)}</span></td>
                        <td className="px-4 py-3 text-xs">{ord.customerName}<br /><span className="text-[#85818A]">{ord.customerEmail}</span></td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">{formatIDR(ord.totalAmount)}</td>
                        <td className={`px-4 py-3 text-xs font-semibold whitespace-nowrap ${getOrderStatusClass(ord.status)}`}>{ORDER_STATUS_LABELS[ord.status]}</td>
                        <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                          {ord.status === 'UNPAID' && (
                            <Button size="sm" onClick={() => handleVerifyPaid(ord)}>Verifikasi Lunas</Button>
                          )}
                          {ord.status === 'PAID' && (
                            <Button size="sm" variant="outline" onClick={() => handleRefundOrder(ord)}>Refund</Button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredOrders.length === 0 && (
                      <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-[#85818A]">Belum ada order.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'transactions' ? (
            <div className="soft-card overflow-x-auto">
              <div className="px-6 py-4 border-b border-[#EAE7ED]"><h2 className="text-lg font-bold text-[#303034]">Log Transaksi</h2></div>
              <table className="w-full text-sm">
                <thead className="bg-[#FAF8FC] text-xs text-[#85818A] text-left border-b border-[#EAE7ED]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Referensi</th>
                    <th className="px-5 py-3 font-medium">Provider</th>
                    <th className="px-5 py-3 font-medium text-right">Nominal</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE7ED]">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-5 py-3 font-mono text-xs">{tx.reference || tx.id}</td>
                      <td className="px-5 py-3 text-xs">{tx.provider}</td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums">{formatIDR(tx.amount)}</td>
                      <td className={`px-5 py-3 text-xs font-semibold ${getOrderStatusClass(tx.status)}`}>{ORDER_STATUS_LABELS[tx.status]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === 'projects' ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#303034]">Project Management</h2>
              {projects.length === 0 ? (
                <div className="soft-card p-8 text-sm text-[#85818A]">Belum ada project jasa desain masuk.</div>
              ) : (
                projects.map((p) => (
                  <div key={p.id} className="soft-card p-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#85818A]">{p.customerName} · {p.serviceCategory} · {p.packageName}</p>
                      <p className="text-base font-semibold text-[#303034]">{p.projectName}</p>
                      <p className="text-xs font-medium text-[#806A99] mt-0.5">{p.status} · {p.progress}%</p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => { setEditProject(p); setProjectNote(''); }}>
                      Kelola Progress
                    </Button>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="soft-card overflow-x-auto">
              <div className="px-6 py-4 border-b border-[#EAE7ED]"><h2 className="text-lg font-bold text-[#303034]">Manajemen Pelanggan</h2></div>
              <table className="w-full text-sm">
                <thead className="bg-[#FAF8FC] text-xs text-[#85818A] text-left border-b border-[#EAE7ED]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Nama</th>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE7ED]">
                  {customers.map((c) => (
                    <tr key={c.uid}>
                      <td className="px-5 py-3 font-medium text-[#303034]">{c.name}</td>
                      <td className="px-5 py-3 text-xs text-[#85818A]">{c.email}</td>
                      <td className="px-5 py-3 text-xs font-semibold text-[#806A99]">{c.role}</td>
                      <td className="px-5 py-3 text-xs">{c.active ? 'Aktif' : 'Nonaktif'}</td>
                      <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                        <Button size="sm" variant="outline" onClick={() => handleToggleCustomerRole(c)}>Ubah Role</Button>
                        <Button size="sm" variant="ghost" onClick={() => handleToggleCustomerActive(c)}>{c.active ? 'Nonaktifkan' : 'Aktifkan'}</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Product Modal */}
      <Modal open={prodModalOpen} onClose={() => setProdModalOpen(false)} title={editProd?.id ? 'Edit Produk Digital' : 'Tambah Produk Digital'}>
        {editProd && (
          <form onSubmit={handleSaveProduct} className="space-y-4">
            <InputField label="Nama Produk *" value={editProd.name} onChange={(e) => setEditProd({ ...editProd, name: e.target.value })} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#303034]">Kategori</span>
                <select value={editProd.categorySlug} onChange={(e) => setEditProd({ ...editProd, categorySlug: e.target.value })} className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7ED] rounded-xl bg-white">
                  {productCategories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
              <InputField label="Badge Promo" value={editProd.promoLabel || ''} onChange={(e) => setEditProd({ ...editProd, promoLabel: e.target.value })} placeholder="Hemat 30%" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Harga Normal (IDR) *" type="number" value={editProd.price} onChange={(e) => setEditProd({ ...editProd, price: Number(e.target.value) })} required />
              <InputField label="Harga Diskon (IDR)" type="number" value={editProd.discountPrice || 0} onChange={(e) => setEditProd({ ...editProd, discountPrice: Number(e.target.value) })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Format File" value={editProd.fileFormat || ''} onChange={(e) => setEditProd({ ...editProd, fileFormat: e.target.value })} />
              <InputField label="Ukuran File" value={editProd.fileSize || ''} onChange={(e) => setEditProd({ ...editProd, fileSize: e.target.value })} />
            </div>
            <InputField label="URL Thumbnail" value={editProd.thumbnail || ''} onChange={(e) => setEditProd({ ...editProd, thumbnail: e.target.value })} />
            <TextareaField label="Deskripsi Singkat" rows={2} value={editProd.shortDescription || ''} onChange={(e) => setEditProd({ ...editProd, shortDescription: e.target.value })} />
            <TextareaField label="Deskripsi Lengkap" rows={4} value={editProd.description || ''} onChange={(e) => setEditProd({ ...editProd, description: e.target.value })} />
            <div className="p-4 rounded-xl bg-[#FAF8FC] border border-[#EAE7ED] space-y-3">
              <p className="text-xs font-semibold text-[#5C4A73]">File Deliverable Rahasia (Disimpan di productAssets, hanya untuk pembeli lunas)</p>
              <InputField label="Nama File Unduhan" value={editProdAssetName} onChange={(e) => setEditProdAssetName(e.target.value)} placeholder="Sapalewa-Template-Pack.zip" />
              <InputField label="URL File Unduhan (HTTPS / Firebase Storage)" value={editProdAssetUrl} onChange={(e) => setEditProdAssetUrl(e.target.value)} placeholder="https://..." />
            </div>
            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={editProd.active} onChange={(e) => setEditProd({ ...editProd, active: e.target.checked })} /> Aktif</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={editProd.featured} onChange={(e) => setEditProd({ ...editProd, featured: e.target.checked })} /> Produk Unggulan</label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={() => setProdModalOpen(false)}>Batal</Button>
              <Button type="submit">Simpan Produk</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Service Modal */}
      <Modal open={srvModalOpen} onClose={() => setSrvModalOpen(false)} title={editSrv?.id ? 'Edit Layanan' : 'Tambah Layanan'}>
        {editSrv && (
          <form onSubmit={handleSaveService} className="space-y-4">
            <InputField label="Nama Layanan *" value={editSrv.name} onChange={(e) => setEditSrv({ ...editSrv, name: e.target.value })} required />
            <div className="grid grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#303034]">Kategori</span>
                <select value={editSrv.categorySlug} onChange={(e) => setEditSrv({ ...editSrv, categorySlug: e.target.value })} className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7ED] rounded-xl bg-white">
                  {serviceCategories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
              <InputField label="Harga Mulai (IDR) *" type="number" value={editSrv.startingPrice} onChange={(e) => setEditSrv({ ...editSrv, startingPrice: Number(e.target.value) })} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Estimasi Pengerjaan" value={editSrv.estimatedDays || ''} onChange={(e) => setEditSrv({ ...editSrv, estimatedDays: e.target.value })} />
              <InputField label="Jumlah Revisi" type="number" value={editSrv.revisionsIncluded || 3} onChange={(e) => setEditSrv({ ...editSrv, revisionsIncluded: Number(e.target.value) })} />
            </div>
            <InputField label="URL Cover Image" value={editSrv.coverImage || ''} onChange={(e) => setEditSrv({ ...editSrv, coverImage: e.target.value })} />
            <TextareaField label="Deskripsi Singkat" rows={2} value={editSrv.shortDescription || ''} onChange={(e) => setEditSrv({ ...editSrv, shortDescription: e.target.value })} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={() => setSrvModalOpen(false)}>Batal</Button>
              <Button type="submit">Simpan Layanan</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Project Edit Modal */}
      <Modal open={Boolean(editProject)} onClose={() => setEditProject(null)} title={editProject?.projectName || 'Kelola Project'}>
        {editProject && (
          <form onSubmit={handleUpdateProject} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#FAF8FC] text-xs text-[#303034] space-y-1">
              <p><strong>Brief:</strong> {editProject.briefDescription}</p>
              {editProject.referenceLinks && <p><strong>Referensi:</strong> {editProject.referenceLinks}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#303034]">Status Project</span>
                <select
                  value={editProject.status}
                  onChange={(e) => {
                    const st = e.target.value as ProjectStatus;
                    setEditProject({ ...editProject, status: st, progress: getProgressForStatus(st) });
                  }}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#EAE7ED] rounded-xl bg-white"
                >
                  {PROJECT_STATUS_FLOW.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </label>
              <InputField label="Progress (%)" type="number" min={0} max={100} value={editProject.progress} onChange={(e) => setEditProject({ ...editProject, progress: Number(e.target.value) })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Revisi Terpakai" type="number" value={editProject.revisionsUsed || 0} onChange={(e) => setEditProject({ ...editProject, revisionsUsed: Number(e.target.value) })} />
              <InputField label="Batas Revisi" type="number" value={editProject.revisionsAllowed || 3} onChange={(e) => setEditProject({ ...editProject, revisionsAllowed: Number(e.target.value) })} />
            </div>
            <InputField label="Nama File Final (opsional)" value={editProject.deliverableName || ''} onChange={(e) => setEditProject({ ...editProject, deliverableName: e.target.value })} placeholder="Final-Logo-Brand-Kit.zip" />
            <InputField label="Link File Final / Google Drive" value={editProject.deliverableUrl || ''} onChange={(e) => setEditProject({ ...editProject, deliverableUrl: e.target.value })} placeholder="https://..." />
            <TextareaField label="Tambahkan Catatan Update untuk Pelanggan" rows={3} value={projectNote} onChange={(e) => setProjectNote(e.target.value)} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={() => setEditProject(null)}>Batal</Button>
              <Button type="submit">Simpan &amp; Kirim Update</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
    </div>
  );
}
