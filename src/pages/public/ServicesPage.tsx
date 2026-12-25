import React, { useState } from 'react';
import { ArrowLeft, Check, Layers, Upload } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Link, useRouter } from '../../context/RouterContext';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { formatIDR, isValidEmail, makeId, makeOrderNumber } from '../../lib/utils';
import { uploadFileToStorage } from '../../lib/storage';
import { Button, EmptyState, InputField, SafeImage, TextareaField } from '../../components/ui/Primitives';

export function ServicesPage() {
  const { services, serviceCategories } = useData();
  const { navigate } = useRouter();
  const [cat, setCat] = useState('all');

  const activeServices = services.filter((s) => s.active);
  const filtered = cat === 'all' ? activeServices : activeServices.filter((s) => s.categorySlug === cat);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#806A99] mb-2">
          Creative Design Agency
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#303034]">
          Layanan jasa desain profesional
        </h1>
        <p className="text-[15px] text-[#85818A] mt-3 leading-relaxed">
          Pilih layanan, sesuaikan paket, kirim brief desain, dan pantau progres pengerjaan secara real-time melalui dashboard pelanggan Anda.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 pb-6 mb-8 border-b-[3px] border-[#121212]">
        <button
          type="button"
          onClick={() => setCat('all')}
          className={`px-3.5 py-2 text-xs font-bold border-2 border-[#121212] transition-all whitespace-nowrap shrink-0 ${
            cat === 'all'
              ? 'bg-[#121212] text-[#F7B85D] shadow-[3px_3px_0px_#6B4C9A]'
              : 'bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#EAE0F8]'
          }`}
        >
          Semua Layanan
        </button>
        {serviceCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.slug)}
            className={`px-3.5 py-2 text-xs font-bold border-2 border-[#121212] transition-all whitespace-nowrap shrink-0 ${
              cat === c.slug
                ? 'bg-[#121212] text-[#F7B85D] shadow-[3px_3px_0px_#6B4C9A]'
                : 'bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#EAE0F8]'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((service) => (
          <article key={service.id} className="soft-card soft-card-hover flex flex-col overflow-hidden">
            <Link to={`/layanan/${service.slug}`} className="block aspect-[4/3] bg-[#EAE0F8] border-b-2 border-[#121212] overflow-hidden">
              <SafeImage src={service.coverImage} alt={service.name} className="w-full h-full" />
            </Link>
            <div className="p-6 flex-1 flex flex-col">
              <p className="text-xs text-[#85818A] mb-1.5">
                <span>{service.categoryName}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{service.estimatedDays || '5–7 hari kerja'}</span>
              </p>
              <h2 className="text-lg font-semibold text-[#303034]">{service.name}</h2>
              <p className="text-sm text-[#85818A] mt-2 leading-relaxed">{service.shortDescription}</p>
              <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE7ED]">
                <div className="min-w-0">
                  <span className="block text-xs text-[#85818A]">Mulai dari</span>
                  <span className="text-base font-semibold text-[#303034] font-mono tabular-nums whitespace-nowrap">
                    {formatIDR(service.startingPrice)}
                  </span>
                </div>
                <Button size="sm" className="shrink-0" onClick={() => navigate(`/layanan/${service.slug}`)}>
                  Pilih Paket
                </Button>
              </div>
            </div>
          </article>
        ))}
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

      // Step 1: Create UNPAID order document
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

      // Step 2: Create linked design project (validated against owner's order in security rules)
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/layanan" className="inline-flex items-center gap-1.5 text-sm text-[#85818A] hover:text-[#806A99] mb-8">
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Layanan Desain</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Service info & packages */}
        <div className="lg:col-span-6 space-y-8">
          <div className="aspect-[16/10] overflow-hidden bg-[#EAE0F8] border-[3px] border-[#121212] shadow-[6px_6px_0px_#121212]">
            <SafeImage src={service.coverImage} alt={service.name} className="w-full h-full" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#52525B]">
              <span>{service.categoryName}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>Estimasi {service.estimatedDays || '5–7 hari kerja'}</span>
            </p>
            <h1 className="text-3xl font-extrabold text-[#121212] mt-1.5">{service.name}</h1>
            <p className="text-[15px] font-medium text-[#52525B] mt-3 leading-relaxed">
              {service.description || service.shortDescription}
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#121212]">Pilih Paket Layanan</h2>
            <div className="space-y-3">
              {packages.map((pkg, idx) => {
                const selected = idx === selectedPkgIndex;
                return (
                  <button
                    key={pkg.name}
                    type="button"
                    onClick={() => setSelectedPkgIndex(idx)}
                    className={`w-full text-left p-5 border-2 border-[#121212] transition-all ${
                      selected
                        ? 'bg-[#EAE0F8] shadow-[4px_4px_0px_#121212]'
                        : 'bg-white shadow-[2px_2px_0px_#121212] hover:bg-[#FEF3C7]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-base font-semibold text-[#303034]">{pkg.name}</p>
                        <p className="text-xs text-[#85818A] mt-0.5">
                          {pkg.estimatedDays} · {pkg.revisions}x revisi
                        </p>
                      </div>
                      <span className="text-lg font-bold text-[#303034] font-mono tabular-nums">
                        {formatIDR(pkg.price)}
                      </span>
                    </div>
                    <ul className="mt-4 space-y-1.5">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-[#303034]">
                          <Check className="w-3.5 h-3.5 text-[#806A99] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Order Brief Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-6 soft-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-semibold text-[#303034]">Formulir Brief Desain</h2>
            <p className="text-xs text-[#85818A] mt-1">
              Paket terpilih: <span className="font-semibold text-[#303034]">{activePkg.name}</span> ·{' '}
              <span className="font-mono font-semibold text-[#806A99] tabular-nums">{formatIDR(activePkg.price)}</span>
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
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#806A99] hover:text-[#685380] cursor-pointer">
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

          <div className="pt-4 border-t border-[#EAE7ED] space-y-3">
            {!user && (
              <p className="text-xs text-[#85818A]">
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
