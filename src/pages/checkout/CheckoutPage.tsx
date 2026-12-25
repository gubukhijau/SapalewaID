import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, ExternalLink, RefreshCw, ShieldAlert } from 'lucide-react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Link, useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { db } from '../../lib/firebase';
import {
  formatDateID,
  formatIDR,
  getOrderStatusClass,
  isValidEmail,
  makeId,
  makeOrderNumber,
  ORDER_STATUS_LABELS,
  safeHref,
} from '../../lib/utils';
import { Button, EmptyState, InputField, SafeImage, TextareaField } from '../../components/ui/Primitives';
import type { Order } from '../../types';

interface TripayChannel {
  code: string;
  name: string;
  group?: string;
}

export function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user, profile, authReady, getIdToken } = useAuth();
  const { paymentSettings } = useData();
  const { showToast } = useToast();
  const { navigate } = useRouter();

  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || '');
  const [notes, setNotes] = useState('');
  const [selectedChannel, setSelectedChannel] = useState('QRIS');
  const [channels, setChannels] = useState<TripayChannel[]>([]);
  const [tripayConfigured, setTripayConfigured] = useState<boolean | null>(null);
  const [tripayMode, setTripayMode] = useState<'sandbox' | 'production'>('sandbox');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      if (!name) setName(profile.name || '');
      if (!email) setEmail(profile.email || '');
      if (!whatsapp) setWhatsapp(profile.whatsapp || '');
    }
  }, [profile, name, email, whatsapp]);

  useEffect(() => {
    fetch('/api/payment/channels')
      .then((r) => r.json())
      .then((data: { configured?: boolean; mode?: 'sandbox' | 'production'; channels?: TripayChannel[] }) => {
        setTripayConfigured(Boolean(data.configured));
        if (data.mode) setTripayMode(data.mode);
        if (Array.isArray(data.channels) && data.channels.length > 0) {
          setChannels(data.channels);
          setSelectedChannel(data.channels[0].code);
        }
      })
      .catch(() => setTripayConfigured(false));
  }, []);

  if (!authReady) {
    return <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-[#6D554B] dark:text-[#D2C0B4]">Memuat sesi akun...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<CreditCard className="w-6 h-6" />}
          title="Keranjang belanja masih kosong"
          description="Tambahkan produk digital terlebih dahulu sebelum melanjutkan checkout."
          action={<Button onClick={() => navigate('/produk')}>Jelajahi Produk Digital</Button>}
        />
      </div>
    );
  }

  const channelOptions: TripayChannel[] =
    channels.length > 0
      ? channels
      : paymentSettings.enabledChannels.map((code) => ({ code, name: code }));

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Silakan login menggunakan Firebase untuk menyelesaikan checkout.', 'info');
      navigate('/login?redirect=/checkout');
      return;
    }
    if (!name.trim() || !isValidEmail(email)) {
      showToast('Lengkapi nama lengkap dan alamat email yang valid.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const orderId = makeId('ord');
      const orderNumber = makeOrderNumber();

      await setDoc(doc(db, 'orders', orderId), {
        id: orderId,
        orderNumber,
        userId: user.uid,
        customerName: name.trim().slice(0, 120),
        customerEmail: email.trim().slice(0, 200),
        customerWhatsapp: whatsapp.trim().slice(0, 32),
        orderType: 'product',
        items: items.map((i) => ({
          id: i.productId,
          type: 'product',
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          thumbnail: i.thumbnail,
        })),
        totalAmount: Math.round(subtotal),
        paymentMethod: selectedChannel,
        status: 'UNPAID',
        notes: notes.trim().slice(0, 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const token = await getIdToken();
      if (token) {
        const res = await fetch('/api/payment/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            orderId,
            orderNumber,
            method: selectedChannel,
            amount: Math.round(subtotal),
            customerName: name.trim(),
            customerEmail: email.trim(),
            customerPhone: whatsapp.trim() || '081234567890',
            orderItems: items.map((i) => ({
              sku: i.productId.slice(0, 64),
              name: i.name.slice(0, 160),
              price: Math.round(i.price),
              quantity: i.quantity,
            })),
          }),
        });
        const data = (await res.json()) as {
          success?: boolean;
          reference?: string;
          checkoutUrl?: string;
          message?: string;
        };
        clearCart();
        if (res.ok && data.success && data.checkoutUrl) {
          showToast('Transaksi Tripay berhasil dibuat.', 'success');
          navigate(`/payment/${orderId}?url=${encodeURIComponent(data.checkoutUrl)}&ref=${encodeURIComponent(data.reference || '')}`);
          return;
        }
        if (res.status === 503) {
          showToast('Order tersimpan (UNPAID). Konfigurasikan kredensial Tripay di server atau tunggu verifikasi Admin.', 'info');
          navigate(`/payment/${orderId}`);
          return;
        }
        showToast(data.message || 'Order tersimpan sebagai UNPAID.', 'info');
        navigate(`/payment/${orderId}`);
        return;
      }

      clearCart();
      navigate(`/payment/${orderId}`);
    } catch {
      showToast('Gagal membuat pesanan. Silakan periksa koneksi dan coba lagi.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <Link
          to="/produk"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF4E6] dark:bg-[#2E211D] text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#F2E6CE] dark:hover:bg-[#3B2B25] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali Belanja</span>
        </Link>
      </div>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="sunny-hero-gradient rounded-[28px] p-6 sm:p-9">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/85 dark:text-[#FFD84D]">
            Langkah Terakhir
          </p>
          <h1 className="font-display-playful text-3xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block mt-1">
            Checkout Pesanan
          </h1>
        </div>
      </section>

      <form onSubmit={handleCheckout} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="soft-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#351F1A] dark:text-[#FFF8EC]">Data Pelanggan</h2>
            {!user && (
              <div className="p-4 rounded-2xl bg-[#FFE785]/70 dark:bg-[#3D2F18] text-xs text-[#351F1A] dark:text-[#FFF8EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="font-medium">Anda perlu masuk dengan Firebase Authentication sebelum membuat order.</span>
                <Button size="sm" type="button" onClick={() => navigate('/login?redirect=/checkout')}>
                  Masuk Sekarang
                </Button>
              </div>
            )}
            <InputField label="Nama Lengkap *" value={name} onChange={(e) => setName(e.target.value)} required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Email Pengiriman *" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <InputField label="Nomor WhatsApp" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="0812xxxxxxxx" />
            </div>
            <TextareaField label="Catatan Pesanan (opsional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="soft-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#351F1A] dark:text-[#FFF8EC]">Metode Pembayaran (Tripay)</h2>
              <span className="px-3 py-1 rounded-full bg-[#E4F2EA] dark:bg-[#1F342A] text-[11px] font-bold text-[#285E45] dark:text-[#86EFAC] capitalize">
                Mode: {tripayMode}
              </span>
            </div>

            {tripayConfigured === false && (
              <div className="p-4 rounded-2xl bg-[#FFF4C2] dark:bg-[#3B2E14] border border-[#F3DF93] dark:border-[#523F1F] text-xs font-medium text-[#6B4A0E] dark:text-[#FDE68A] flex items-start gap-2.5 leading-relaxed">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Server belum mendeteksi environment variable <strong>TRIPAY_API_KEY</strong>, <strong>TRIPAY_PRIVATE_KEY</strong>, dan <strong>TRIPAY_MERCHANT_CODE</strong>. Pesanan tetap dapat disimpan dengan status <strong>UNPAID</strong> untuk verifikasi resmi oleh Admin setelah pembayaran.
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {channelOptions.map((ch) => (
                <button
                  key={ch.code}
                  type="button"
                  onClick={() => setSelectedChannel(ch.code)}
                  className={`p-3 rounded-2xl border-2 text-left text-xs font-bold transition-all ${
                    selectedChannel === ch.code
                      ? 'bg-[#FFE785] dark:bg-[#3D2F18] border-[#351F1A] dark:border-[#FFD84D] text-[#351F1A] dark:text-[#FFD84D] shadow-sm'
                      : 'bg-[#FAF4E6] dark:bg-[#241A17] border-[#EFE6D5] dark:border-[#3D2C26] text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#F2E8D5] dark:hover:bg-[#332520]'
                  }`}
                >
                  <span className="block">{ch.code}</span>
                  {ch.name !== ch.code && (
                    <span className="block text-[11px] font-medium text-[#6D554B] dark:text-[#D2C0B4] truncate mt-0.5">{ch.name}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-[#E4F2EA] dark:bg-[#1E3128] rounded-[28px] p-6 space-y-5 lg:sticky lg:top-24 shadow-[0_14px_34px_-18px_rgba(53,31,26,0.2)]">
          <h2 className="font-display-playful text-2xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block">
            Ringkasan Pesanan
          </h2>
          <ul className="divide-y divide-[#351F1A]/10 dark:divide-[#86EFAC]/20">
            {items.map((item) => (
              <li key={item.productId} className="py-3 flex gap-3 items-center">
                <div className="w-16 h-12 rounded-xl overflow-hidden bg-white dark:bg-[#261B18] p-1 shrink-0 shadow-xs">
                  <SafeImage src={item.thumbnail} alt={item.name} className="w-full h-full rounded-[8px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] truncate">{item.name}</p>
                  <p className="text-xs text-[#351F1A]/75 dark:text-[#DCEFE4] tabular-nums">
                    {item.quantity} x {formatIDR(item.price)}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#351F1A] dark:text-[#FFF8EC] font-mono tabular-nums whitespace-nowrap">
                  {formatIDR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#351F1A]/15 dark:border-[#86EFAC]/25 flex items-center justify-between">
            <span className="text-sm font-bold text-[#351F1A]/85 dark:text-[#DCEFE4]">Total Pembayaran</span>
            <span className="text-xl font-extrabold text-[#351F1A] dark:text-[#FFF8EC] font-mono tabular-nums">
              {formatIDR(subtotal)}
            </span>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Membuat Transaksi...' : 'Buat Pesanan & Bayar'}
          </Button>
          <p className="text-[11px] text-[#351F1A]/75 dark:text-[#DCEFE4] text-center leading-relaxed">
            Akses unduhan produk digital hanya terbuka setelah status pembayaran terverifikasi <strong>PAID</strong>.
          </p>
        </aside>
      </form>
    </div>
  );
}

export function PaymentPage({ orderId }: { orderId: string }) {
  const { user, authReady, getIdToken } = useAuth();
  const { query, navigate } = useRouter();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const queryCheckoutUrl = safeHref(query.get('url'));
  const queryRef = query.get('ref') || '';

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setLoading(false);
      return;
    }
    getDoc(doc(db, 'orders', orderId))
      .then((snap) => {
        if (snap.exists()) setOrder(snap.data() as Order);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authReady, user, orderId]);

  const handleCheckStatus = async () => {
    setChecking(true);
    try {
      const snap = await getDoc(doc(db, 'orders', orderId));
      if (snap.exists()) setOrder(snap.data() as Order);

      const refToCheck = order?.paymentReference || queryRef;
      if (refToCheck) {
        const token = await getIdToken();
        if (token) {
          const res = await fetch(`/api/payment/status?reference=${encodeURIComponent(refToCheck)}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const statusData = (await res.json()) as { status?: string };
            showToast(`Status dari Tripay: ${statusData.status || 'UNPAID'}`, 'info');
            return;
          }
        }
      }
      showToast('Status pesanan diperbarui dari database.', 'info');
    } catch {
      showToast('Gagal memeriksa status pembayaran.', 'error');
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return <div className="max-w-2xl mx-auto px-4 py-16 text-sm text-[#6D554B] dark:text-[#D2C0B4]">Memuat informasi pembayaran...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <EmptyState
          icon={<CreditCard className="w-6 h-6" />}
          title="Silakan masuk untuk melihat detail pesanan"
          description="Detail transaksi dilindungi dan hanya dapat diakses oleh pemilik pesanan."
          action={<Button onClick={() => navigate(`/login?redirect=${encodeURIComponent(`/payment/${orderId}`)}`)}>Masuk</Button>}
        />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <EmptyState
          icon={<CreditCard className="w-6 h-6" />}
          title="Pesanan tidak ditemukan"
          description="Pastikan Anda masuk dengan akun yang sama saat membuat pesanan."
          action={<Button onClick={() => navigate('/dashboard')}>Ke Dashboard</Button>}
        />
      </div>
    );
  }

  const payUrl = safeHref(order.checkoutUrl) || queryCheckoutUrl;
  const displayRef = order.paymentReference || queryRef;

  return (
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] py-10 sm:py-14 px-4 transition-colors">
      <div className="max-w-2xl mx-auto sunny-hero-gradient rounded-[28px] p-3 shadow-[0_20px_44px_-22px_rgba(53,31,26,0.28)]">
        <div className="bg-white dark:bg-[#261B18] rounded-[22px] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-bold text-[#6D554B] dark:text-[#FFD84D]">{order.orderNumber}</p>
              <h1 className="font-display-playful text-2xl sm:text-3xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block mt-1">
                Status Pembayaran
              </h1>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold bg-[#FAF4E6] dark:bg-[#332520] ${getOrderStatusClass(order.status)}`}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF4E6] dark:bg-[#241A17] space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-[#6D554B] dark:text-[#D2C0B4]">Tanggal</span>
              <span className="font-bold text-[#351F1A] dark:text-[#FFF8EC]">{formatDateID(order.createdAt)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#6D554B] dark:text-[#D2C0B4]">Metode</span>
              <span className="font-bold text-[#351F1A] dark:text-[#FFF8EC]">{order.paymentMethod || 'Tripay'}</span>
            </div>
            {displayRef && (
              <div className="flex justify-between gap-2">
                <span className="text-[#6D554B] dark:text-[#D2C0B4]">Referensi Tripay</span>
                <span className="font-mono font-bold text-xs text-[#351F1A] dark:text-[#FFF8EC] break-all">{displayRef}</span>
              </div>
            )}
            <div className="flex justify-between gap-2 pt-3 border-t border-[#EFE6D5] dark:border-[#3D2C26]">
              <span className="font-bold text-[#351F1A] dark:text-[#FFF8EC]">Total Tagihan</span>
              <span className="text-lg font-extrabold text-[#351F1A] dark:text-[#FFF8EC] font-mono tabular-nums">
                {formatIDR(order.totalAmount)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#6D554B] dark:text-[#D2C0B4]">Rincian Item</p>
            <ul className="divide-y divide-[#EFE6D5] dark:divide-[#3D2C26] border-y border-[#EFE6D5] dark:border-[#3D2C26] text-sm">
              {order.items.map((item, idx) => (
                <li key={idx} className="py-2.5 flex justify-between gap-4">
                  <span className="font-bold text-[#351F1A] dark:text-[#FFF8EC]">{item.name} ({item.quantity}x)</span>
                  <span className="font-mono font-bold tabular-nums text-[#351F1A] dark:text-[#FFF8EC] whitespace-nowrap">{formatIDR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>

          {order.status === 'PAID' ? (
            <div className="p-4 rounded-2xl bg-[#E4F2EA] dark:bg-[#1E3128] text-sm text-[#285E45] dark:text-[#86EFAC] flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Pembayaran telah terverifikasi</p>
                <p className="text-xs mt-1">
                  {order.orderType === 'product'
                    ? 'Produk digital Anda sudah tersedia di Download Center.'
                    : 'Project jasa desain Anda telah masuk ke antrean studio dan dapat dipantau di menu Project Saya.'}
                </p>
              </div>
            </div>
          ) : payUrl ? (
            <a
              href={payUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 text-sm font-semibold rounded-full bg-[#351F1A] text-white hover:bg-[#4A2D26] dark:bg-[#FFD84D] dark:text-[#351F1A] dark:hover:bg-[#FFE470] shadow-sm transition-colors"
            >
              <span>Buka Halaman Pembayaran Tripay</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <div className="p-4 rounded-2xl bg-[#FFF4C2] dark:bg-[#3B2E14] text-xs font-medium text-[#6B4A0E] dark:text-[#FDE68A] leading-relaxed">
              Pesanan tersimpan dengan status <strong>UNPAID</strong>. Setelah kredensial server Tripay diaktifkan atau Admin memverifikasi transfer secara manual, status pesanan akan berubah menjadi <strong>PAID</strong> dan akses file otomatis terbuka.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button variant="secondary" size="sm" onClick={handleCheckStatus} disabled={checking}>
              <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>Periksa Status</span>
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate('/dashboard/orders')}>
                Pesanan Saya
              </Button>
              {order.status === 'PAID' && (
                <Button size="sm" onClick={() => navigate(order.orderType === 'product' ? '/dashboard/downloads' : '/dashboard/projects')}>
                  {order.orderType === 'product' ? 'Download Center' : 'Pantau Project'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
