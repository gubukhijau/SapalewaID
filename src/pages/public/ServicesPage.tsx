import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Layers, Sparkles, Upload } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { formatIDR, isValidEmail, makeId, makeOrderNumber } from '../../lib/utils';
import { uploadFileToStorage } from '../../lib/storage';
import { Button, EmptyState, InputField, SafeImage, TextareaField } from '../../components/ui/Primitives';

const CARD_SWATCHES = [
  'bg-[#FDBB4D]',
  'bg-[#84BD4F]',
  'bg-[#F18991]',
  'bg-[#8CC5E3]',
];

export function ServicesPage() {
  const { services, serviceCategories } = useData();
  const { navigate } = useRouter();
  const [cat, setCat] = useState('all');

  const activeServices = services.filter((s) => s.active);
  const filtered = cat === 'all' ? activeServices : activeServices.filter((s) => s.categorySlug === cat);

  return (
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      {/* Sunny Yellow Header Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-6">
        <div className="sunny-hero-gradient rounded-[28px] p-7 sm:p-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/85 dark:text-[#FFD84D]">
              Creative Design Agency
            </p>
            <h1 className="font-display-playful text-3xl sm:text-5xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.02] -rotate-1 origin-left inline-block">
              Layanan Jasa Desain
            </h1>
            <p className="font-script-accent text-2xl font-bold text-[#351F1A] dark:text-[#FFD84D]">
              Rapi, segar, dan siap membangun karakter brand Anda
            </p>
            <p className="text-sm sm:text-[15px] text-[#351F1A]/80 dark:text-[#E5D5C8] leading-relaxed pt-1">
              Pilih layanan, sesuaikan paket, kirim brief desain, dan pantau progres pengerjaan secara real-time melalui dashboard pelanggan Anda.
            </p>
          </div>
          <Button onClick={() => navigate('/kontak')}>
            <span>Konsultasi Gratis</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Pill Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCat('all')}
            className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
              cat === 'all'
                ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A] shadow-sm'
                : 'bg-[#FAF4E6] dark:bg-[#241A17] text-[#6D554B] dark:text-[#D2C0B4] hover:bg-[#F2E8D5] dark:hover:bg-[#332520]'
            }`}
          >
            Semua Layanan
          </button>
          {serviceCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.slug)}
              className={`px-4 py-2 text-xs font-bold rounded-full transition-colors whitespace-nowrap ${
                cat === c.slug
                  ? 'bg-[#351F1A] text-white dark:bg-[#FFD84D] dark:text-[#351F1A] shadow-sm'
                  : 'bg-[#FAF4E6] dark:bg-[#241A17] text-[#6D554B] dark:text-[#D2C0B4] hover:bg-[#F2E8D5] dark:hover:bg-[#332520]'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Sunny Pastel Yellow Card Band */}
        <div className="bg-[#FFE785] dark:bg-[#3A2B14] rounded-[28px] p-4 sm:p-7">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((service, idx) => {
              const swatch = CARD_SWATCHES[idx % CARD_SWATCHES.length];
              return (
                <article
                  key={service.id}
                  className="bg-white dark:bg-[#261B18] rounded-[20px] p-2.5 flex flex-col shadow-[0_10px_24px_-16px_rgba(53,31,26,0.22)] hover:-translate-y-1 transition-transform duration-200"
                >
                  <Link
                    to={`/layanan/${service.slug}`}
                    className={`relative block aspect-[4/3] rounded-[14px] overflow-hidden ${swatch} p-3`}
                  >
                    <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-white text-[#351F1A] text-[11px] font-bold shadow-xs">
                      {service.categoryName}
                    </span>
                    <div className="w-full h-full rounded-[10px] overflow-hidden shadow-[0_8px_18px_-8px_rgba(53,31,26,0.35)]">
                      <SafeImage
                        src={service.coverImage}
                        alt={service.name}
                        className="w-full h-full transition-transform duration-300 hover:scale-[1.04]"
                      />
                    </div>
                  </Link>
                  <div className="px-2 pt-3.5 pb-1.5 flex-1 flex flex-col">
                    <p className="text-[11px] font-bold text-[#6D554B] dark:text-[#FFD84D] mb-1">
                      Estimasi {service.estimatedDays || '5–7 hari kerja'}
                    </p>
                    <h2 className="text-lg font-bold text-[#351F1A] dark:text-[#FFF8EC]">{service.name}</h2>
                    <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4] mt-1.5 leading-relaxed">
                      {service.shortDescription}
                    </p>
                    <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE6D5] dark:border-[#3D2C26]">
                      <div className="min-w-0">
                        <span className="block text-[11px] font-medium text-[#8E7569]">Mulai dari</span>
                        <span className="text-base font-bold text-[#351F1A] dark:text-[#FFF8EC] font-mono tabular-nums whitespace-nowrap">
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
              );
            })}
          </div>
        </div>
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
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <Link
          to="/layanan"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF4E6] dark:bg-[#2E211D] text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#F2E6CE] dark:hover:bg-[#3B2B25] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Layanan Desain</span>
        </Link>
      </div>

      {/* Sunny Hero Card for Service Detail */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="sunny-hero-gradient rounded-[28px] p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#351F1A] text-xs font-bold shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{service.categoryName} · {service.estimatedDays || '5–7 hari kerja'}</span>
            </span>
            <h1 className="font-display-playful text-3xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.04] -rotate-1 origin-left">
              {service.name}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#351F1A]/85 dark:text-[#E5D5C8] leading-relaxed">
              {service.description || service.shortDescription}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#261B18] rounded-[24px] p-2.5 shadow-[0_20px_44px_-20px_rgba(53,31,26,0.3)] rotate-1">
              <div className="aspect-[16/10] rounded-[16px] bg-[#8CC5E3] p-3 overflow-hidden">
                <SafeImage src={service.coverImage} alt={service.name} className="w-full h-full rounded-[12px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Packages */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display-playful text-2xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block">
            Pilih Paket Layanan
          </h2>
          <div className="space-y-3">
            {packages.map((pkg, idx) => {
              const selected = idx === selectedPkgIndex;
              return (
                <button
                  key={pkg.name}
                  type="button"
                  onClick={() => setSelectedPkgIndex(idx)}
                  className={`w-full text-left p-5 rounded-[22px] border-2 transition-all ${
                    selected
                      ? 'bg-[#FFE785] dark:bg-[#3D2F18] border-[#351F1A] dark:border-[#FFD84D] shadow-[0_12px_28px_-14px_rgba(53,31,26,0.28)]'
                      : 'bg-white dark:bg-[#261B18] border-[#EFE6D5] dark:border-[#3D2C26] hover:bg-[#FAF4E6] dark:hover:bg-[#332520]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-base font-bold text-[#351F1A] dark:text-[#FFF8EC]">{pkg.name}</p>
                      <p className="text-xs font-semibold text-[#6D554B] dark:text-[#D2C0B4] mt-0.5">
                        {pkg.estimatedDays} · {pkg.revisions}x revisi
                      </p>
                    </div>
                    <span className="text-lg font-extrabold text-[#351F1A] dark:text-[#FFF8EC] font-mono tabular-nums whitespace-nowrap">
                      {formatIDR(pkg.price)}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-1.5">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs font-medium text-[#351F1A] dark:text-[#FFF8EC]">
                        <Check className="w-3.5 h-3.5 text-[#351F1A] dark:text-[#FFD84D] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mint Brief Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-[#E4F2EA] dark:bg-[#1E3128] rounded-[28px] p-6 sm:p-8 space-y-5 shadow-[0_14px_34px_-18px_rgba(53,31,26,0.2)]"
        >
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#285E45] dark:text-[#86EFAC]">
              Mulai Kolaborasi
            </p>
            <h2 className="font-display-playful text-2xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block mt-1">
              Formulir Brief Desain
            </h2>
            <p className="text-xs text-[#351F1A]/80 dark:text-[#DCEFE4] mt-1.5">
              Paket terpilih: <span className="font-bold">{activePkg.name}</span> ·{' '}
              <span className="font-mono font-bold tabular-nums">{formatIDR(activePkg.price)}</span>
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
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#351F1A] dark:text-[#FFD84D] hover:underline cursor-pointer">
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

          <div className="pt-3 space-y-3">
            {!user && (
              <p className="text-xs font-medium text-[#351F1A]/80 dark:text-[#DCEFE4]">
                Anda akan diminta masuk menggunakan akun Firebase sebelum pesanan project dibuat.
              </p>
            )}
            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Menyimpan Project...' : `Lanjut Pembayaran · ${formatIDR(activePkg.price)}`}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
