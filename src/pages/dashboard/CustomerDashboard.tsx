import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  CreditCard,
  Download,
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Package,
  Send,
  ShoppingBag,
  User,
} from 'lucide-react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Link, useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  formatDateID,
  formatIDR,
  getOrderStatusClass,
  makeId,
  ORDER_STATUS_LABELS,
  PROJECT_STATUS_FLOW,
  safeHref,
} from '../../lib/utils';
import { Button, EmptyState, InputField, Modal, TextareaField } from '../../components/ui/Primitives';
import type {
  DownloadLog,
  Entitlement,
  Order,
  ProductAsset,
  Project,
  ProjectUpdate,
  TransactionRecord,
} from '../../types';

type TabKey = 'overview' | 'profile' | 'orders' | 'projects' | 'products' | 'payments' | 'downloads';

const SIDEBAR_ITEMS: { key: TabKey; label: string; to: string; icon: React.ReactNode }[] = [
  { key: 'overview', label: 'Overview', to: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { key: 'profile', label: 'Profil Saya', to: '/dashboard/profile', icon: <User className="w-4 h-4" /> },
  { key: 'orders', label: 'Pesanan Saya', to: '/dashboard/orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { key: 'projects', label: 'Project Jasa Desain', to: '/dashboard/projects', icon: <Briefcase className="w-4 h-4" /> },
  { key: 'products', label: 'Produk Digital Saya', to: '/dashboard/products', icon: <Package className="w-4 h-4" /> },
  { key: 'payments', label: 'Riwayat Pembayaran', to: '/dashboard/payments', icon: <CreditCard className="w-4 h-4" /> },
  { key: 'downloads', label: 'Download Center', to: '/dashboard/downloads', icon: <Download className="w-4 h-4" /> },
];

export function CustomerDashboard({ subRoute }: { subRoute: string }) {
  const { user, profile, isAdmin, authReady, logout, updateUserProfile } = useAuth();
  const { navigate } = useRouter();
  const { showToast } = useToast();

  const activeTab: TabKey =
    subRoute === 'profile' ||
    subRoute === 'orders' ||
    subRoute === 'projects' ||
    subRoute === 'products' ||
    subRoute === 'payments' ||
    subRoute === 'downloads'
      ? subRoute
      : 'overview';

  const [orders, setOrders] = useState<Order[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [entitlements, setEntitlements] = useState<Entitlement[]>([]);
  const [assetsMap, setAssetsMap] = useState<Record<string, ProductAsset>>({});
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [downloads, setDownloads] = useState<DownloadLog[]>([]);
  const [loading, setLoading] = useState(true);

  const [profileName, setProfileName] = useState('');
  const [profileWa, setProfileWa] = useState('');
  const [profileAddr, setProfileAddr] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [projectUpdates, setProjectUpdates] = useState<ProjectUpdate[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  useEffect(() => {
    if (profile) {
      setProfileName(profile.name || '');
      setProfileWa(profile.whatsapp || '');
      setProfileAddr(profile.address || '');
      setProfilePhoto(profile.photoUrl || '');
    }
  }, [profile]);

  const loadCustomerData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [ordSnap, prjSnap, entSnap, txSnap, dlSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), where('userId', '==', user.uid), limit(50))),
        getDocs(query(collection(db, 'projects'), where('userId', '==', user.uid), limit(50))),
        getDocs(query(collection(db, 'entitlements'), where('userId', '==', user.uid), limit(50))),
        getDocs(query(collection(db, 'transactions'), where('userId', '==', user.uid), limit(50))),
        getDocs(query(collection(db, 'downloads'), where('userId', '==', user.uid), limit(50))),
      ]);

      setOrders(ordSnap.docs.map((d) => d.data() as Order));
      setProjects(prjSnap.docs.map((d) => d.data() as Project));
      const ents = entSnap.docs.map((d) => d.data() as Entitlement);
      setEntitlements(ents);
      setTransactions(txSnap.docs.map((d) => d.data() as TransactionRecord));
      setDownloads(dlSnap.docs.map((d) => d.data() as DownloadLog));

      // Fetch protected product assets strictly for entitled products
      const fetchedAssets: Record<string, ProductAsset> = {};
      await Promise.all(
        ents.map(async (ent) => {
          try {
            const assetSnap = await getDoc(doc(db, 'productAssets', ent.productId));
            if (assetSnap.exists()) {
              fetchedAssets[ent.productId] = assetSnap.data() as ProductAsset;
            }
          } catch {
            // Skip missing/unreadable asset
          }
        }),
      );
      setAssetsMap(fetchedAssets);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'dashboard');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      loadCustomerData().catch(() => setLoading(false));
    }
  }, [authReady, user, loadCustomerData]);

  const openProjectTimeline = async (project: Project) => {
    setActiveProject(project);
    try {
      const snap = await getDocs(
        query(collection(db, 'projects', project.id, 'updates'), orderBy('createdAt', 'asc'), limit(50)),
      );
      setProjectUpdates(snap.docs.map((d) => d.data() as ProjectUpdate));
    } catch {
      setProjectUpdates([]);
    }
  };

  const handleSendProjectNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeProject || !newMessage.trim()) return;
    setSendingMsg(true);
    try {
      const updId = makeId('upd');
      await setDoc(doc(db, 'projects', activeProject.id, 'updates', updId), {
        id: updId,
        projectId: activeProject.id,
        authorId: user.uid,
        authorName: profile?.name || user.displayName || 'Pelanggan',
        authorRole: 'CUSTOMER',
        message: newMessage.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      setNewMessage('');
      await openProjectTimeline(activeProject);
      showToast('Pesan terkirim ke tim Sapalewa.', 'success');
    } catch {
      showToast('Gagal mengirim pesan project.', 'error');
    } finally {
      setSendingMsg(false);
    }
  };

  const handleRecordDownload = async (itemType: 'product' | 'project', itemId: string, fileName: string, rawUrl: string) => {
    const valid = safeHref(rawUrl);
    if (!valid || !user) return;
    try {
      const dlId = makeId('dl');
      await setDoc(doc(db, 'downloads', dlId), {
        id: dlId,
        userId: user.uid,
        itemType,
        itemId,
        fileName: fileName.slice(0, 200),
        downloadedAt: serverTimestamp(),
      });
      setDownloads((prev) => [
        { id: dlId, userId: user.uid, itemType, itemId, fileName, downloadedAt: new Date().toISOString() },
        ...prev,
      ]);
    } catch {
      // Allow download attempt even if logging fails
    }
    const link = document.createElement('a');
    link.href = valid;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      showToast('Nama lengkap tidak boleh kosong.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await updateUserProfile({
        name: profileName,
        whatsapp: profileWa,
        address: profileAddr,
        photoUrl: profilePhoto,
      });
      showToast('Profil berhasil diperbarui.', 'success');
    } catch {
      showToast('Gagal memperbarui profil.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-sm text-[#85818A]">Memeriksa akun...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<User className="w-6 h-6" />}
          title="Masuk ke Dashboard Pelanggan"
          description="Silakan login menggunakan Firebase untuk melihat pesanan, memantau project desain, dan mengunduh file digital."
          action={<Button onClick={() => navigate('/login?redirect=/dashboard')}>Masuk</Button>}
        />
      </div>
    );
  }

  const activeProjects = projects.filter((p) => p.status !== 'Selesai' && p.status !== 'File Siap Diunduh');
  const completedProjects = projects.filter((p) => p.status === 'Selesai' || p.status === 'File Siap Diunduh');

  return (
    <div className="bg-[#F5F7F6] dark:bg-[#111614] min-h-[calc(100vh-140px)] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 soft-card p-4 space-y-1">
            <div className="px-3.5 py-3 mb-2 rounded-2xl bg-[#CFE7E0] dark:bg-[#1E2E28]">
              <p className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] truncate">{profile?.name || user.displayName || 'Pelanggan'}</p>
              <p className="text-xs text-[#4F6B60] dark:text-[#9FD3C3] truncate">{user.email}</p>
            </div>
            {SIDEBAR_ITEMS.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                  activeTab === item.key
                    ? 'bg-[#DCEEE8] text-[#2B302C] dark:bg-[#243B33] dark:text-[#F2F6F4]'
                    : 'text-[#5F6963] dark:text-[#B4C0B9] hover:bg-[#F5F7F6] dark:hover:bg-[#1F2925] hover:text-[#2B302C] dark:hover:text-[#F2F6F4]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold rounded-xl text-[#C2412E] dark:text-[#F88A78] hover:bg-[#FEE8E4] dark:hover:bg-[#3A1E1A] transition-colors mt-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-9 space-y-6">
            {loading ? (
              <div className="soft-card p-8 text-sm text-[#5F6963] dark:text-[#B4C0B9]">Memuat data dashboard...</div>
            ) : activeTab === 'overview' ? (
              <>
                <div className="sunny-hero-gradient rounded-[24px] p-6 sm:p-7 border border-[#DCE7E2] dark:border-[#24322C]">
                  <p className="text-xs font-semibold text-[#4F6B60] dark:text-[#9FD3C3]">
                    Selamat datang kembali
                  </p>
                  <h1 className="font-display-playful text-2xl sm:text-3xl text-[#2B302C] dark:text-[#F2F6F4] mt-1">
                    Halo, {profile?.name || 'Pelanggan'}
                  </h1>
                  <p className="text-sm text-[#4F5A54] dark:text-[#C5D2CB] mt-1">
                    Ringkasan pesanan, project desain, dan produk digital Anda.
                  </p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Pesanan', val: orders.length, bg: 'bg-[#CFE7E0] dark:bg-[#1E2E28]' },
                    { label: 'Project Aktif', val: activeProjects.length, bg: 'bg-[#EAE1D5] dark:bg-[#26201A]' },
                    { label: 'Produk Digital', val: entitlements.length, bg: 'bg-white dark:bg-[#171E1B] border border-[#E5ECE9] dark:border-[#26322D]' },
                    { label: 'Project Selesai', val: completedProjects.length, bg: 'bg-[#DCEEE8] dark:bg-[#1B2B25]' },
                  ].map((kpi) => (
                    <div key={kpi.label} className={`${kpi.bg} rounded-[20px] p-5`}>
                      <p className="text-xs font-semibold text-[#4F5A54] dark:text-[#C5D2CB]">{kpi.label}</p>
                      <p className="text-2xl font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums mt-2">{kpi.val}</p>
                    </div>
                  ))}
                </div>
                <div className="soft-card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4]">Project Terbaru</h2>
                    <Link to="/dashboard/projects" className="text-xs font-semibold text-[#2F6A53] dark:text-[#9FD3C3] hover:underline">Lihat Semua</Link>
                  </div>
                  {projects.length === 0 ? (
                    <p className="text-sm text-[#5F6963] dark:text-[#B4C0B9]">Belum ada project jasa desain aktif.</p>
                  ) : (
                    <div className="divide-y divide-[#E5ECE9] dark:divide-[#26322D]">
                      {projects.slice(0, 4).map((p) => (
                        <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#2B302C] dark:text-[#F2F6F4]">{p.projectName}</p>
                            <p className="text-xs text-[#5F6963] dark:text-[#B4C0B9]">{p.serviceCategory} · {p.status}</p>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => openProjectTimeline(p)}>
                            Lihat Timeline
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
          ) : activeTab === 'profile' ? (
            <form onSubmit={handleSaveProfile} className="soft-card p-6 sm:p-8 space-y-5 max-w-2xl">
              <div className="sunny-hero-gradient rounded-[20px] p-5 flex flex-wrap items-center justify-between gap-4 border border-[#DCE7E2] dark:border-[#24322C]">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-[#2B302C] dark:bg-[#CFE7E0] text-white dark:text-[#1D241F] font-display-playful text-lg flex items-center justify-center shrink-0 overflow-hidden">
                    {profile?.photoUrl || user.photoURL ? (
                      <img
                        src={profile?.photoUrl || user.photoURL || ''}
                        alt={profile?.name || user.displayName || 'Profil'}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      (profile?.name || user.displayName || user.email || 'U').slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <h1 className="font-display-playful text-xl sm:text-2xl text-[#2B302C] dark:text-[#F2F6F4] truncate">
                      {profile?.name || user.displayName || 'Profil Saya'}
                    </h1>
                    <p className="text-xs font-medium text-[#4F5A54] dark:text-[#C5D2CB] truncate">
                      {user.email} · {isAdmin ? 'Admin' : 'Pelanggan'}
                    </p>
                  </div>
                </div>
                {isAdmin && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => navigate('/admin')}
                  >
                    Buka Admin CMS
                  </Button>
                )}
              </div>
              <InputField label="Email (Google Auth)" value={user.email || ''} disabled />
              <InputField label="Nama Lengkap" value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
              <InputField label="Nomor WhatsApp" value={profileWa} onChange={(e) => setProfileWa(e.target.value)} placeholder="0812xxxxxxxx" />
              <InputField label="URL Foto Profil (opsional)" value={profilePhoto} onChange={(e) => setProfilePhoto(e.target.value)} placeholder="https://..." />
              <TextareaField label="Alamat" rows={3} value={profileAddr} onChange={(e) => setProfileAddr(e.target.value)} />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <Button type="submit" disabled={savingProfile}>
                  {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar</span>
                </Button>
              </div>
            </form>
          ) : activeTab === 'orders' ? (
            <div className="soft-card overflow-hidden">
              <div className="px-6 py-4 bg-[#CFE7E0] dark:bg-[#1E2E28] border-b border-[#BBD7CE] dark:border-[#2C4239]">
                <h1 className="font-display-playful text-xl text-[#2B302C] dark:text-[#F2F6F4]">Pesanan Saya</h1>
              </div>
              {orders.length === 0 ? (
                <div className="p-8">
                  <EmptyState
                    icon={<ShoppingBag className="w-6 h-6" />}
                    title="Belum ada pesanan"
                    description="Pesanan produk digital dan layanan jasa desain Anda akan muncul di sini."
                    action={<Button onClick={() => navigate('/produk')}>Jelajahi Produk</Button>}
                  />
                </div>
              ) : (
                <div className="divide-y divide-[#EAE7ED]">
                  {orders.map((ord) => (
                    <div key={ord.id} className="p-5 sm:p-6 flex flex-col gap-3 hover:bg-[#FAF8FC]/70 transition-colors">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-medium text-[#85818A]">No. Order</span>
                        <span className="font-mono text-sm font-semibold text-[#303034] break-all">{ord.orderNumber}</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-medium text-[#85818A]">Tanggal</span>
                        <span className="text-sm text-[#303034]">{formatDateID(ord.createdAt)}</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-medium text-[#85818A]">Item</span>
                        <span className="text-sm text-[#303034] leading-relaxed">
                          {ord.items.map((i) => i.name).join(', ')}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-medium text-[#85818A]">Total</span>
                        <span className="text-base font-semibold text-[#303034] font-mono tabular-nums">
                          {formatIDR(ord.totalAmount)}
                        </span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-medium text-[#85818A]">Status</span>
                        <span className={`text-xs font-semibold ${getOrderStatusClass(ord.status)}`}>
                          {ORDER_STATUS_LABELS[ord.status]}
                        </span>
                      </div>
                      <div className="pt-2">
                        <Link
                          to={`/payment/${ord.id}`}
                          className="inline-flex items-center justify-center w-full sm:w-auto px-5 py-2 text-xs font-semibold rounded-full bg-[#2B302C] text-white dark:bg-[#CFE7E0] dark:text-[#1D241F] hover:opacity-90 transition-opacity"
                        >
                          Lihat Detail Pesanan
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'projects' ? (
            <div className="space-y-4">
              <h1 className="font-display-playful text-2xl text-[#2B302C] dark:text-[#F2F6F4]">Project Jasa Desain</h1>
              {projects.length === 0 ? (
                <EmptyState
                  icon={<Briefcase className="w-6 h-6" />}
                  title="Belum ada project"
                  description="Pesan layanan jasa desain untuk mulai berkolaborasi dengan tim Sapalewa."
                  action={<Button onClick={() => navigate('/layanan')}>Lihat Layanan Desain</Button>}
                />
              ) : (
                projects.map((p) => (
                  <div key={p.id} className="soft-card p-6 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#5F6963] dark:text-[#B4C0B9]">{p.serviceCategory} · {p.packageName}</p>
                        <h2 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4] mt-0.5">{p.projectName}</h2>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#DCEEE8] dark:bg-[#1E2E28] text-xs font-semibold text-[#2F6A53] dark:text-[#9FD3C3]">{p.status}</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-[#5F6963] dark:text-[#B4C0B9]">
                        <span>Progres pengerjaan</span>
                        <span className="font-mono font-semibold tabular-nums">{p.progress}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#EBF2EF] dark:bg-[#222D29] overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#8FBCAE] to-[#2B302C] dark:from-[#6B9E8E] dark:to-[#CFE7E0] transition-all" style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }} />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#ECEEF4] dark:border-[#262A3A]">
                      <span className="text-xs text-[#6B7082] dark:text-[#9CA3B8]">
                        Revisi: {p.revisionsUsed || 0}/{p.revisionsAllowed || 3} · Deadline: {p.deadline || 'Fleksibel'}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {p.deliverableUrl && (
                          <Button
                            size="sm"
                            variant="accent"
                            onClick={() => handleRecordDownload('project', p.id, p.deliverableName || p.projectName, p.deliverableUrl!)}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh File Final</span>
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => openProjectTimeline(p)}>
                          Timeline &amp; Catatan
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : activeTab === 'products' ? (
            <div className="space-y-4">
              <h1 className="font-display-playful text-2xl text-[#2B302C] dark:text-[#F2F6F4]">Produk Digital Saya</h1>
              {entitlements.length === 0 ? (
                <EmptyState
                  icon={<Package className="w-6 h-6" />}
                  title="Belum ada produk digital dimiliki"
                  description="Produk digital otomatis tampil di sini setelah pembayaran terverifikasi."
                  action={<Button onClick={() => navigate('/produk')}>Belanja Produk Digital</Button>}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {entitlements.map((ent) => {
                    const asset = assetsMap[ent.productId];
                    return (
                      <div key={ent.id} className="soft-card p-5 space-y-3">
                        <p className="text-base font-semibold text-[#303034]">{ent.productName}</p>
                        <p className="text-xs text-[#85818A]">
                          Diperoleh {formatDateID(ent.grantedAt)} {asset?.fileSize ? `· ${asset.fileSize}` : ''}
                        </p>
                        {asset ? (
                          <Button
                            size="sm"
                            onClick={() => handleRecordDownload('product', ent.productId, asset.fileName, asset.downloadUrl)}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="truncate">Unduh {asset.fileName}</span>
                          </Button>
                        ) : (
                          <p className="text-xs text-[#85818A]">File sedang disiapkan oleh Admin.</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'payments' ? (
            <div className="soft-card overflow-hidden">
              <div className="px-6 py-4 bg-[#EAE1D5] dark:bg-[#26201A] border-b border-[#DDD1C0] dark:border-[#342C24]">
                <h1 className="font-display-playful text-xl text-[#2B302C] dark:text-[#F2F6F4]">Riwayat Pembayaran</h1>
              </div>
              {transactions.length === 0 ? (
                <div className="p-8 text-sm text-[#85818A]">Belum ada riwayat transaksi terverifikasi.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#FAF8FC] text-xs text-[#85818A] text-left border-b border-[#EAE7ED]">
                      <tr>
                        <th className="px-5 py-3 font-medium">Referensi</th>
                        <th className="px-5 py-3 font-medium">Provider</th>
                        <th className="px-5 py-3 font-medium">Tanggal</th>
                        <th className="px-5 py-3 font-medium text-right">Nominal</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE7ED]">
                      {transactions.map((tx) => (
                        <tr key={tx.id}>
                          <td className="px-5 py-3 font-mono text-xs">{tx.reference || tx.id}</td>
                          <td className="px-5 py-3 text-xs">{tx.provider}</td>
                          <td className="px-5 py-3 text-xs text-[#85818A]">{formatDateID(tx.createdAt)}</td>
                          <td className="px-5 py-3 text-right font-mono tabular-nums">{formatIDR(tx.amount)}</td>
                          <td className={`px-5 py-3 text-xs font-semibold ${getOrderStatusClass(tx.status)}`}>
                            {ORDER_STATUS_LABELS[tx.status]}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <h1 className="font-display-playful text-2xl text-[#2B302C] dark:text-[#F2F6F4]">Download Center</h1>
              {entitlements.length === 0 && completedProjects.filter((p) => p.deliverableUrl).length === 0 ? (
                <EmptyState
                  icon={<FolderOpen className="w-6 h-6" />}
                  title="Belum ada file siap diunduh"
                  description="Produk digital lunas dan hasil final project desain Anda akan terkumpul di sini."
                />
              ) : (
                <div className="soft-card divide-y divide-[#EAE7ED]">
                  {entitlements.map((ent) => {
                    const asset = assetsMap[ent.productId];
                    if (!asset) return null;
                    return (
                      <div key={ent.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-[#303034]">{asset.fileName}</p>
                          <p className="text-xs text-[#85818A]">
                            Produk Digital · {asset.fileType || 'File'} · {asset.fileSize || '-'} · {formatDateID(ent.grantedAt)}
                          </p>
                        </div>
                        <Button size="sm" onClick={() => handleRecordDownload('product', ent.productId, asset.fileName, asset.downloadUrl)}>
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </Button>
                      </div>
                    );
                  })}
                  {completedProjects
                    .filter((p) => Boolean(p.deliverableUrl))
                    .map((p) => (
                      <div key={p.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-[#303034]">{p.deliverableName || p.projectName}</p>
                          <p className="text-xs text-[#85818A]">
                            Hasil Final Project · {p.serviceCategory} · {formatDateID(p.completedAt || p.updatedAt)}
                          </p>
                        </div>
                        <Button size="sm" variant="accent" onClick={() => handleRecordDownload('project', p.id, p.deliverableName || p.projectName, p.deliverableUrl!)}>
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Download Final</span>
                        </Button>
                      </div>
                    ))}
                </div>
              )}

              {downloads.length > 0 && (
                <div className="soft-card p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-[#303034]">Riwayat Unduhan</h2>
                  <ul className="divide-y divide-[#EAE7ED] text-xs">
                    {downloads.slice(0, 10).map((d) => (
                      <li key={d.id} className="py-2 flex justify-between">
                        <span className="text-[#303034]">{d.fileName}</span>
                        <span className="text-[#85818A]">{formatDateID(d.downloadedAt)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Project Timeline Modal */}
      <Modal
        open={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        title={activeProject?.projectName || 'Timeline Project'}
        maxWidth="max-w-2xl"
      >
        {activeProject && (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#85818A]">Tahapan Project</p>
              <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                {PROJECT_STATUS_FLOW.map((st, idx) => {
                  const curIdx = PROJECT_STATUS_FLOW.indexOf(activeProject.status);
                  const reached = idx <= curIdx;
                  return (
                    <div
                      key={st}
                      className={`px-2 py-1.5 rounded-xl border text-center truncate ${
                        reached
                          ? 'bg-[#CFE7E0] dark:bg-[#1E2E28] border-[#9EC7BA] dark:border-[#3C5C50] text-[#2B302C] dark:text-[#E6F1EC] font-semibold'
                          : 'bg-[#F5F7F6] dark:bg-[#1C2421] border-[#E5ECE9] dark:border-[#2C3A34] text-[#5F6963] dark:text-[#9CB0A6]'
                      }`}
                    >
                      {st}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              <p className="text-xs font-semibold text-[#6B7082] dark:text-[#9CA3B8]">Catatan &amp; Update</p>
              {projectUpdates.length === 0 ? (
                <p className="text-xs text-[#6B7082] dark:text-[#9CA3B8] py-4">Belum ada catatan progress dari tim studio.</p>
              ) : (
                projectUpdates.map((upd) => (
                  <div key={upd.id} className="p-3.5 rounded-2xl bg-[#F5F6FA] dark:bg-[#1B1E2B] border border-[#ECEEF4] dark:border-[#262A3A] space-y-1">
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0E0F14] dark:text-white">
                        {upd.authorName} · {upd.authorRole}
                      </span>
                      <span className="text-[#6B7082] dark:text-[#9CA3B8]">{formatDateID(upd.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[#2B2E3A] dark:text-[#D5D9E6]">{upd.message}</p>
                    {upd.attachmentUrl && safeHref(upd.attachmentUrl) && (
                      <a
                        href={safeHref(upd.attachmentUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F6A53] dark:text-[#9FD3C3] hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Lampiran</span>
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendProjectNote} className="flex flex-wrap sm:flex-nowrap gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Tulis catatan atau feedback untuk desainer..."
                className="flex-1 min-w-0 px-4 py-2.5 text-sm border border-[#E5ECE9] dark:border-[#2C3A34] rounded-full bg-[#F5F7F6] dark:bg-[#1C2421] text-[#2B302C] dark:text-[#F2F6F4] focus:outline-none focus:border-[#2B302C] dark:focus:border-[#CFE7E0]"
              />
              <Button type="submit" size="sm" disabled={sendingMsg}>
                <Send className="w-4 h-4" />
                <span>Kirim</span>
              </Button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
