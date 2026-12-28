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
    return <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-[#5F6963] dark:text-[#B4C0B9]">Memuat sesi akun...</div>;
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
    <div className="bg-[#F5F7F6] dark:bg-[#111614] pb-14 transition-colors">
      <section className="sunny-hero-gradient border-b border-[#DCE7E2] dark:border-[#24322C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-4">
          <Link
            to="/produk"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/85 dark:bg-[#1A2420] text-xs font-semibold text-[#2B302C] dark:text-[#F2F6F4] hover:bg-white dark:hover:bg-[#22302A] transition-colors border border-[#DCE7E2] dark:border-[#2D3E37]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali Belanja</span>
          </Link>
          <div>
            <p className="text-xs font-semibold text-[#4F6B60] dark:text-[#9FD3C3]">
              Langkah Terakhir
            </p>
            <h1 className="font-display-playful text-3xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4] mt-1">
              Checkout Pesanan
            </h1>
          </div>
        </div>
      </section>

      <form onSubmit={handleCheckout} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="soft-card p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4]">Data Pelanggan</h2>
            {!user && (
              <div className="p-4 rounded-2xl bg-[#CFE7E0]/60 dark:bg-[#1E2E28] border border-[#B8D7CE] dark:border-[#2F463D] text-xs text-[#2B302C] dark:text-[#E6F1EC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="font-medium">Anda perlu masuk dengan akun Google sebelum membuat order.</span>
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
              <h2 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4]">Metode Pembayaran (Tripay)</h2>
              <span className="px-3 py-1 rounded-full bg-[#DCEEE8] dark:bg-[#1E2E28] text-[11px] font-semibold text-[#2F6A53] dark:text-[#9FD3C3] capitalize">
                Mode: {tripayMode}
              </span>
            </div>

            {tripayConfigured === false && (
              <div className="p-4 rounded-2xl bg-[#F0E8DE] dark:bg-[#2A231C] border border-[#E0D3C2] dark:border-[#3E3328] text-xs font-medium text-[#5A4B3C] dark:text-[#E5D7C6] flex items-start gap-2.5 leading-relaxed">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#9A6B2F] dark:text-[#E8C088]" />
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
                  className={`p-3 rounded-2xl border text-left text-xs font-semibold transition-all ${
                    selectedChannel === ch.code
                      ? 'bg-[#CFE7E0] dark:bg-[#243B33] border-[#2B302C] dark:border-[#CFE7E0] text-[#2B302C] dark:text-[#F2F6F4] shadow-xs'
                      : 'bg-[#F5F7F6] dark:bg-[#1C2421] border-[#E5ECE9] dark:border-[#2C3A34] text-[#2B302C] dark:text-[#DCE6E1] hover:bg-[#EBF2EF] dark:hover:bg-[#222D29]'
                  }`}
                >
                  <span className="block">{ch.code}</span>
                  {ch.name !== ch.code && (
                    <span className="block text-[11px] font-medium text-[#5F6963] dark:text-[#9CB0A6] truncate mt-0.5">{ch.name}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 bg-[#EAE1D5] dark:bg-[#211C17] border border-[#DDD1C0] dark:border-[#342C24] rounded-[24px] p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display-playful text-xl text-[#2B302C] dark:text-[#F2F6F4]">
            Ringkasan Pesanan
          </h2>
          <ul className="divide-y divide-[#2B302C]/10 dark:divide-[#F2F6F4]/10">
            {items.map((item) => (
              <li key={item.productId} className="py-3 flex gap-3 items-center">
                <div className="w-16 h-12 rounded-xl overflow-hidden bg-white dark:bg-[#171E1B] p-1 shrink-0 border border-[#E5ECE9] dark:border-[#2D3A34]">
                  <SafeImage src={item.thumbnail} alt={item.name} className="w-full h-full rounded-[8px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#2B302C] dark:text-[#F2F6F4] truncate">{item.name}</p>
                  <p className="text-xs text-[#5F6963] dark:text-[#C8BCB0] tabular-nums">
                    {item.quantity} x {formatIDR(item.price)}
                  </p>
                </div>
                <span className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums whitespace-nowrap">
                  {formatIDR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[#2B302C]/12 dark:border-[#F2F6F4]/12 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#4A4E4B] dark:text-[#D5CCC1]">Total Pembayaran</span>
            <span className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums">
              {formatIDR(subtotal)}
            </span>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Membuat Transaksi...' : 'Buat Pesanan & Bayar'}
          </Button>
          <p className="text-[11px] text-[#5A5248] dark:text-[#C4B8AA] text-center leading-relaxed">
            Akses unduhan produk digital hanya terbuka setelah status pembayaran terverifikasi <strong>PAID</strong>.
          </p>
        </aside>
      </form>
    </div>
  );
}

export function PaymentPage({ orderId }: { orderId: string }) {
  const { user, authReady, getIdToken } = useAuth();
  const { paymentSettings } = useData();
  const { query, navigate } = useRouter();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [continuing, setContinuing] = useState(false);
  const [channels, setChannels] = useState<TripayChannel[]>([]);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [generatedPayUrl, setGeneratedPayUrl] = useState('');
  const [generatedRef, setGeneratedRef] = useState('');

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
        if (snap.exists()) {
          const data = snap.data() as Order;
          setOrder(data);
          setSelectedMethod((prev) => prev || data.paymentMethod || paymentSettings.enabledChannels[0] || 'QRIS');
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authReady, user, orderId, paymentSettings.enabledChannels]);

  useEffect(() => {
    fetch('/api/payment/channels')
      .then((r) => r.json())
      .then((data: { channels?: TripayChannel[] }) => {
        if (Array.isArray(data.channels) && data.channels.length > 0) {
          setChannels(data.channels);
        }
      })
      .catch(() => {});
  }, []);

  const handleCheckStatus = async () => {
    setChecking(true);
    try {
      const snap = await getDoc(doc(db, 'orders', orderId));
      if (snap.exists()) setOrder(snap.data() as Order);

      const refToCheck = order?.paymentReference || generatedRef || queryRef;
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

  const handleContinuePayment = async () => {
    if (!order || !user) return;
    setContinuing(true);
    try {
      const token = await getIdToken();
      if (!token) {
        showToast('Sesi login tidak ditemukan. Silakan masuk ulang.', 'error');
        navigate(`/login?redirect=${encodeURIComponent(`/payment/${orderId}`)}`);
        return;
      }
      const methodToUse = (selectedMethod || order.paymentMethod || paymentSettings.enabledChannels[0] || 'QRIS').trim();
      const orderItems = order.items.map((item) => ({
        sku: (item.id || order.id).slice(0, 64),
        name: (item.name || 'Produk').slice(0, 160),
        price: Math.max(0, Math.round(item.price)),
        quantity: Math.max(1, Math.min(50, Math.round(item.quantity))),
      }));

      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          orderNumber: order.orderNumber,
          method: methodToUse,
          amount: Math.max(1, Math.round(order.totalAmount)),
          customerName: order.customerName || user.displayName || 'Pelanggan',
          customerEmail: order.customerEmail || user.email || '',
          customerPhone: order.customerWhatsapp || '081234567890',
          orderItems,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        reference?: string;
        checkoutUrl?: string;
        message?: string;
      };
      const safeNextUrl = safeHref(data.checkoutUrl);
      if (res.ok && data.success && safeNextUrl) {
        const nextRef = data.reference || '';
        setGeneratedPayUrl(safeNextUrl);
        setGeneratedRef(nextRef);
        navigate(
          `/payment/${order.id}?url=${encodeURIComponent(safeNextUrl)}&ref=${encodeURIComponent(nextRef)}`,
          true,
        );
        showToast('Link pembayaran Tripay siap. Klik tombol Lanjut Pembayaran untuk membayar.', 'success');
        return;
      }
      if (res.status === 503) {
        showToast(
          'Gateway pembayaran Tripay belum dikonfigurasi di server. Silakan hubungi Admin untuk verifikasi pembayaran.',
          'info',
        );
        return;
      }
      showToast(data.message || 'Gagal menyiapkan link pembayaran Tripay. Silakan coba lagi.', 'error');
    } catch {
      showToast('Tidak dapat menghubungi server pembayaran. Periksa koneksi Anda.', 'error');
    } finally {
      setContinuing(false);
    }
  };

  if (loading) {
    return <div className="max-w-2xl mx-auto px-4 py-16 text-sm text-[#5F6963] dark:text-[#B4C0B9]">Memuat informasi pembayaran...</div>;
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

  const payUrl = safeHref(generatedPayUrl) || safeHref(order.checkoutUrl) || queryCheckoutUrl;
  const displayRef = generatedRef || order.paymentReference || queryRef;
  const methodOptions: TripayChannel[] =
    channels.length > 0
      ? channels
      : paymentSettings.enabledChannels.map((code) => ({ code, name: code }));

  return (
    <div className="bg-[#F5F7F6] dark:bg-[#111614] py-10 sm:py-14 px-4 transition-colors">
      <div className="max-w-2xl mx-auto sunny-hero-gradient rounded-[28px] p-3 shadow-[0_20px_44px_-22px_rgba(30,45,38,0.16)]">
        <div className="bg-white dark:bg-[#171E1B] border border-[#E5ECE9] dark:border-[#26322D] rounded-[22px] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-semibold text-[#4F6B60] dark:text-[#9FD3C3]">{order.orderNumber}</p>
              <h1 className="font-display-playful text-2xl sm:text-3xl text-[#2B302C] dark:text-[#F2F6F4] mt-1">
                Status Pembayaran
              </h1>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-[#F5F7F6] dark:bg-[#1F2925] border border-[#E5ECE9] dark:border-[#2D3C36] ${getOrderStatusClass(order.status)}`}>
              {ORDER_STATUS_LABELS[order.status]}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-[#F5F7F6] dark:bg-[#1C2421] border border-[#E5ECE9] dark:border-[#2A3732] space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-[#5F6963] dark:text-[#B4C0B9]">Tanggal</span>
              <span className="font-semibold text-[#2B302C] dark:text-[#F2F6F4]">{formatDateID(order.createdAt)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5F6963] dark:text-[#B4C0B9]">Metode</span>
              <span className="font-semibold text-[#2B302C] dark:text-[#F2F6F4]">{selectedMethod || order.paymentMethod || 'Tripay'}</span>
            </div>
            {displayRef && (
              <div className="flex justify-between gap-2">
                <span className="text-[#5F6963] dark:text-[#B4C0B9]">Referensi Tripay</span>
                <span className="font-mono font-semibold text-xs text-[#2B302C] dark:text-[#F2F6F4] break-all">{displayRef}</span>
              </div>
            )}
            <div className="flex justify-between gap-2 pt-3 border-t border-[#E5ECE9] dark:border-[#2C3A34]">
              <span className="font-semibold text-[#2B302C] dark:text-[#F2F6F4]">Total Tagihan</span>
              <span className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums">
                {formatIDR(order.totalAmount)}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#5F6963] dark:text-[#B4C0B9]">Rincian Item</p>
            <ul className="divide-y divide-[#E5ECE9] dark:divide-[#26322D] border-y border-[#E5ECE9] dark:border-[#26322D] text-sm">
              {order.items.map((item, idx) => (
                <li key={idx} className="py-2.5 flex justify-between gap-4">
                  <span className="font-semibold text-[#2B302C] dark:text-[#F2F6F4]">{item.name} ({item.quantity}x)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#2B302C] dark:text-[#F2F6F4] whitespace-nowrap">{formatIDR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>

          {order.status === 'PAID' ? (
            <div className="p-4 rounded-2xl bg-[#DCEEE8] dark:bg-[#1E2E28] text-sm text-[#2F6A53] dark:text-[#9FD3C3] flex items-start gap-3">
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
            <div className="space-y-3">
              <a
                href={payUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 text-sm font-semibold rounded-full bg-[#2B302C] text-white hover:bg-[#3A413C] dark:bg-[#CFE7E0] dark:text-[#1D241F] dark:hover:bg-[#DCEEE8] shadow-xs transition-colors"
              >
                <CreditCard className="w-4 h-4" />
                <span>Lanjut Pembayaran</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <p className="text-[11px] text-center text-[#5F6963] dark:text-[#9CB0A6]">
                Anda akan diarahkan ke halaman pembayaran resmi Tripay.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {methodOptions.length > 0 && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="continue-payment-method"
                    className="block text-xs font-semibold text-[#5F6963] dark:text-[#B4C0B9]"
                  >
                    Pilih Metode Pembayaran
                  </label>
                  <select
                    id="continue-payment-method"
                    value={selectedMethod || order.paymentMethod || methodOptions[0].code}
                    onChange={(e) => setSelectedMethod(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#F5F7F6] dark:bg-[#1C2421] border border-[#DCE5E0] dark:border-[#2C3A34] text-[#2B302C] dark:text-[#F2F6F4] focus:outline-none focus:ring-2 focus:ring-[#2B302C]/20 dark:focus:ring-[#CFE7E0]/30"
                  >
                    {methodOptions.map((ch) => (
                      <option key={ch.code} value={ch.code}>
                        {ch.name !== ch.code ? `${ch.code} — ${ch.name}` : ch.code}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Button
                type="button"
                size="lg"
                className="w-full"
                onClick={handleContinuePayment}
                disabled={continuing || order.status === 'REFUNDED'}
              >
                <CreditCard className="w-4 h-4" />
                <span>{continuing ? 'Menyiapkan Pembayaran...' : 'Lanjut Pembayaran'}</span>
              </Button>

              <div className="p-4 rounded-2xl bg-[#F0E8DE] dark:bg-[#2A231C] border border-[#E0D3C2] dark:border-[#3E3328] text-xs font-medium text-[#5A4B3C] dark:text-[#E5D7C6] leading-relaxed">
                Pesanan tersimpan dengan status <strong>{ORDER_STATUS_LABELS[order.status]}</strong>. Klik <strong>Lanjut Pembayaran</strong> untuk membuka transaksi Tripay, atau tunggu verifikasi transfer manual oleh Admin hingga status menjadi <strong>PAID</strong>.
              </div>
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
