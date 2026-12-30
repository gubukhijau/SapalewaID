import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Layers, Upload } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { formatIDR, isValidEmail, makeId, makeOrderNumber } from '../../lib/utils';
import { uploadFileToStorage } from '../../lib/storage';
import { Button, EmptyState, InputField, SafeImage, TextareaField } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';

export function ServicesPage() {
  const { services, serviceCategories } = useData();
  const { navigate } = useRouter();
  const [cat, setCat] = useState(
    () => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('category') || 'all' : 'all'),
  );

  const activeServices = services.filter((s) => s.active);
  const filtered = cat === 'all' ? activeServices : activeServices.filter((s) => s.categorySlug === cat);

  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      {/* Split Sage & Sand Header Banner */}
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">
              Creative Design Studio
            </p>
            <h1 className="font-display-playful text-3xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4]">
              Layanan Jasa Desain
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
              Pilih layanan, sesuaikan paket, kirim brief desain, dan pantau progres pengerjaan melalui dashboard pelanggan Anda.
            </p>
          </div>
          <Button onClick={() => navigate('/kontak')}>
            <span>Konsultasi Gratis</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#E5EBE7] dark:border-[#28332E]">
          <button
            type="button"
            onClick={() => setCat('all')}
            className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
              cat === 'all'
                ? 'bg-[#2B302C] text-white dark:bg-[#A8DACB] dark:text-[#111614]'
                : 'bg-[#F0F5F2] dark:bg-[#1C2622] text-[#5C6660] dark:text-[#B4C2BC] hover:bg-[#E1ECE6] dark:hover:bg-[#25322D]'
            }`}
          >
            Semua Layanan
          </button>
          {serviceCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.slug)}
              className={`px-4 py-2 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${
                cat === c.slug
                  ? 'bg-[#2B302C] text-white dark:bg-[#A8DACB] dark:text-[#111614]'
                  : 'bg-[#F0F5F2] dark:bg-[#1C2622] text-[#5C6660] dark:text-[#B4C2BC] hover:bg-[#E1ECE6] dark:hover:bg-[#25322D]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Calm Mist Band */}
        <div className="bg-[#F5F7F6] dark:bg-[#151B18] border border-[#E5EBE7] dark:border-[#222D28] rounded-[20px] p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((service, idx) => (
              <article
                key={service.id}
                className="bg-white dark:bg-[#19201D] border border-[#E6ECE8] dark:border-[#28332E] rounded-[16px] overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-16px_rgba(43,48,44,0.22)] transition-all duration-200"
              >
                <Link
                  to={`/layanan/${service.slug}`}
                  className={`block aspect-[4/3] overflow-hidden ${
                    idx % 2 === 0 ? 'bg-[#F0E8DE] dark:bg-[#24211C]' : 'bg-[#DCEEE8] dark:bg-[#1E312A]'
                  }`}
                >
                  <SafeImage
                    src={service.coverImage}
                    alt={service.name}
                    className="w-full h-full transition-transform duration-300 hover:scale-[1.04]"
                  />
                </Link>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC] mb-1">
                    <span>{service.categoryName}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{service.estimatedDays || '5–7 hari kerja'}</span>
                  </p>
                  <h2 className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4]">{service.name}</h2>
                  <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC] mt-1.5 leading-relaxed line-clamp-2">
                    {service.shortDescription}
                  </p>
                  <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EBE7] dark:border-[#28332E]">
                    <div className="min-w-0">
                      <span className="block text-[11px] text-[#5C6660] dark:text-[#B4C2BC]">Mulai dari</span>
                      <span className="text-sm font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums whitespace-nowrap">
                        {formatIDR(service.startingPrice)}
                      </span>
                    </div>
                    <Button size="sm" onClick={() => navigate(`/layanan/${service.slug}`)}>
                      <span>Pilih Paket</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <AdSlot slotKey="infeed" variant="infeed" />
      </div>
    </div>
  );
}

export function ServiceDetailPage({ slug }: { slug: string }) {
  const { services } = useData();
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const { navigate } = useRouter();

  const service = services.find((s) => s.slug === slug);
  const packages = service?.packages?.length
    ? service.packages
    : service
      ? [
          {
            name: 'Standar',
            price: service.startingPrice,
            estimatedDays: service.estimatedDays || '5–7 hari kerja',
            revisions: service.revisionsIncluded || 3,
            features: ['Konsep desain orisinal', 'Revisi terarah', 'File final resolusi tinggi'],
          },
        ]
      : [];

  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const [customerName, setCustomerName] = useState(profile?.name || user?.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || user?.email || '');
  const [customerWhatsapp, setCustomerWhatsapp] = useState(profile?.whatsapp || '');
  const [projectName, setProjectName] = useState('');
  const [briefDescription, setBriefDescription] = useState('');
  const [referenceLinks, setReferenceLinks] = useState('');
  const [deadline, setDeadline] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={<Layers className="w-6 h-6" />}
          title="Layanan tidak ditemukan"
          description="Pilih layanan desain lain dari daftar kami."
          action={<Button onClick={() => navigate('/layanan')}>Lihat Semua Layanan</Button>}
        />
      </div>
    );
  }

  const activePkg = packages[selectedPkgIndex] || packages[0];

  const handleUploadRef = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) {
      showToast('Silakan login terlebih dahulu untuk mengunggah dokumen referensi.', 'info');
      return;
    }
    setUploading(true);
    try {
      const { url } = await uploadFileToStorage('project-references', user.uid, file);
      setReferenceLinks((prev) => (prev ? `${prev}\n${url}` : url));
      showToast('Dokumen referensi berhasil diunggah.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengunggah file. Anda tetap dapat menempelkan tautan Google Drive.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Silakan login terlebih dahulu untuk memesan jasa desain.', 'info');
      navigate(`/login?redirect=${encodeURIComponent(`/layanan/${service.slug}`)}`);
      return;
    }
    if (!customerName.trim() || !isValidEmail(customerEmail) || projectName.trim().length < 2 || briefDescription.trim().length < 5) {
      showToast('Lengkapi nama, email valid, nama project, dan deskripsi brief minimal 5 karakter.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const orderId = makeId('ord');
      const projectId = makeId('prj');
      const orderNumber = makeOrderNumber();

      await setDoc(doc(db, 'orders', orderId), {
        id: orderId,
        orderNumber,
        userId: user.uid,
        customerName: customerName.trim().slice(0, 120),
        customerEmail: customerEmail.trim().slice(0, 200),
        customerWhatsapp: customerWhatsapp.trim().slice(0, 32),
        orderType: 'service',
        items: [
          {
            id: service.id,
            type: 'service',
            name: `${service.name} — ${activePkg.name}`,
            price: activePkg.price,
            quantity: 1,
            packageName: activePkg.name,
            thumbnail: service.coverImage || '',
          },
        ],
        totalAmount: activePkg.price,
        paymentMethod: '',
        status: 'UNPAID',
        notes: `Project: ${projectName.trim()}`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      try {
        await setDoc(doc(db, 'projects', projectId), {
          id: projectId,
          orderId,
          userId: user.uid,
          customerName: customerName.trim().slice(0, 120),
          customerEmail: customerEmail.trim().slice(0, 200),
          customerWhatsapp: customerWhatsapp.trim().slice(0, 32),
          projectName: projectName.trim().slice(0, 160),
          serviceId: service.id,
          serviceCategory: service.categoryName,
          packageName: activePkg.name,
          price: activePkg.price,
          briefDescription: briefDescription.trim().slice(0, 4000),
          referenceLinks: referenceLinks.trim().slice(0, 1000),
          deadline: deadline.trim().slice(0, 40),
          additionalNotes: additionalNotes.trim().slice(0, 1000),
          status: 'Menunggu Pembayaran',
          progress: 0,
          revisionsAllowed: activePkg.revisions,
          revisionsUsed: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `projects/${projectId}`);
      }

      showToast('Brief project berhasil disimpan. Lanjutkan ke halaman pembayaran.', 'success');
      navigate(`/payment/${orderId}`);
    } catch (err) {
      showToast(
        err instanceof Error ? 'Gagal menyimpan pesanan project. Pastikan Anda sudah login dan koneksi stabil.' : 'Terjadi kesalahan.',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      {/* Split Hero */}
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <Link
            to="/layanan"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Layanan Desain</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">
                {service.categoryName} · {service.estimatedDays || '5–7 hari kerja'}
              </p>
              <h1 className="font-display-playful text-3xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4]">
                {service.name}
              </h1>
              <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
                {service.description || service.shortDescription}
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] rounded-[18px] p-2.5 shadow-[0_14px_34px_-22px_rgba(43,48,44,0.22)]">
                <div className="aspect-[16/10] rounded-[12px] bg-[#F0E8DE] dark:bg-[#24211C] overflow-hidden">
                  <SafeImage src={service.coverImage} alt={service.name} className="w-full h-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Packages */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">Pilih Paket Layanan</h2>
          <div className="space-y-3">
            {packages.map((pkg, idx) => {
              const selected = idx === selectedPkgIndex;
              return (
                <button
                  key={pkg.name}
                  type="button"
                  onClick={() => setSelectedPkgIndex(idx)}
                  className={`w-full text-left p-5 rounded-[16px] border transition-all ${
                    selected
                      ? 'bg-[#CFE7E0] dark:bg-[#1F332B] border-[#2B302C] dark:border-[#A8DACB]'
                      : 'bg-white dark:bg-[#19201D] border-[#E5EBE7] dark:border-[#28332E] hover:bg-[#F5F7F6] dark:hover:bg-[#1E2723]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-base font-bold text-[#2B302C] dark:text-[#F2F6F4]">{pkg.name}</p>
                      <p className="text-xs text-[#4C5A53] dark:text-[#B4C2BC] mt-0.5">
                        {pkg.estimatedDays} · {pkg.revisions}x revisi
                      </p>
                    </div>
                    <span className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4] font-mono tabular-nums whitespace-nowrap">
                      {formatIDR(pkg.price)}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-1.5">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-[#2B302C] dark:text-[#E5EFEA]">
                        <Check className="w-3.5 h-3.5 text-[#2F6B57] dark:text-[#A8DACB] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sand/Mist Brief Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-[#F5F7F6] dark:bg-[#171E1B] border border-[#E5EBE7] dark:border-[#28332E] rounded-[20px] p-6 sm:p-8 space-y-5"
        >
          <div>
            <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">Mulai Kolaborasi</p>
            <h2 className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4] mt-0.5">Formulir Brief Desain</h2>
            <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC] mt-1">
              Paket terpilih: <span className="font-semibold text-[#2B302C] dark:text-[#F2F6F4]">{activePkg.name}</span> ·{' '}
              <span className="font-mono font-semibold tabular-nums text-[#2B302C] dark:text-[#F2F6F4]">
                {formatIDR(activePkg.price)}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Nama Pemesan *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nama lengkap Anda"
              required
            />
            <InputField
              label="Email *"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="nama@domain.com"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Nomor WhatsApp"
              value={customerWhatsapp}
              onChange={(e) => setCustomerWhatsapp(e.target.value)}
              placeholder="0812xxxxxxxx"
            />
            <InputField
              label="Target Deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>

          <InputField
            label="Nama Project *"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Contoh: Rebranding Kopi Nusantara"
            required
          />

          <TextareaField
            label="Deskripsi Kebutuhan & Brief Desain *"
            rows={4}
            value={briefDescription}
            onChange={(e) => setBriefDescription(e.target.value)}
            placeholder="Ceritakan tentang brand Anda, target audiens, gaya visual yang diinginkan, dan output yang dibutuhkan..."
            required
          />

          <div className="space-y-2">
            <TextareaField
              label="Referensi Desain (URL atau catatan)"
              rows={2}
              value={referenceLinks}
              onChange={(e) => setReferenceLinks(e.target.value)}
              placeholder="Tempel tautan Pinterest, Behance, Google Drive, atau unggah file di bawah"
            />
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB] hover:underline cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Mengunggah...' : 'Unggah dokumen referensi (opsional)'}</span>
              <input type="file" className="hidden" onChange={handleUploadRef} disabled={uploading} />
            </label>
          </div>

          <TextareaField
            label="Catatan Tambahan"
            rows={2}
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
            placeholder="Informasi tambahan jika ada"
          />

          <div className="pt-2 space-y-3">
            {!user && (
              <p className="text-xs text-[#5C6660] dark:text-[#B4C2BC]">
                Anda akan diminta masuk dengan Google sebelum pesanan project dibuat.
              </p>
            )}
            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Menyimpan Project...' : `Lanjut Pembayaran · ${formatIDR(activePkg.price)}`}
            </Button>
          </div>
        </form>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <AdSlot slotKey="detail" variant="detail" />
      </div>
    </div>
  );
}
