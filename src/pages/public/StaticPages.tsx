import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useRouter } from '../../context/RouterContext';
import { useToast } from '../../context/ToastContext';
import { db } from '../../lib/firebase';
import { isValidEmail, makeId } from '../../lib/utils';
import { Button, InputField, SafeImage, TextareaField } from '../../components/ui/Primitives';
import { AdSlot } from '../../components/ads/AdSlot';

export function AboutPage() {
  const { siteSettings } = useData();
  const { navigate } = useRouter();

  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB]">Tentang Kami</p>
            <h1 className="font-display-playful text-3xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4]">
              {siteSettings.aboutHeadline}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
              {siteSettings.aboutBody}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" onClick={() => navigate('/layanan')}>
                <span>Lihat Layanan Desain</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="bg-white/90 dark:bg-[#19201D]"
                onClick={() => navigate('/kontak')}
              >
                Hubungi Studio
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] rounded-[18px] p-2.5 shadow-[0_14px_34px_-22px_rgba(43,48,44,0.22)]">
              <div className="aspect-[16/10] rounded-[12px] bg-[#F0E8DE] dark:bg-[#24211C] overflow-hidden">
                <SafeImage src={siteSettings.heroImage} alt="Tim kreatif Sapalewa" className="w-full h-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-7 rounded-[18px] bg-[#F0E8DE] dark:bg-[#23201B] border border-[#E5DDD2] dark:border-[#322E27] space-y-3">
            <span className="w-11 h-11 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </span>
            <p className="text-xs font-semibold text-[#5C6660] dark:text-[#A8DACB]">01. Strategi Visual</p>
            <h2 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4]">Desain berakar pada tujuan bisnis</h2>
            <p className="text-sm text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
              Setiap keputusan warna, tipografi, dan komposisi diarahkan agar mudah dipahami audiens Anda.
            </p>
          </div>
          <div className="p-7 rounded-[18px] bg-[#CFE7E0] dark:bg-[#1B2B25] border border-[#BEDCD3] dark:border-[#263C34] space-y-3">
            <span className="w-11 h-11 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </span>
            <p className="text-xs font-semibold text-[#3B5449] dark:text-[#A8DACB]">02. Proses Transparan</p>
            <h2 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4]">Progres terpantau real-time</h2>
            <p className="text-sm text-[#43564D] dark:text-[#C5D8D0] leading-relaxed">
              Melalui dashboard pelanggan, Anda dapat melihat tahapan revisi, catatan tim, dan file akhir dalam satu tempat.
            </p>
          </div>
          <div className="p-7 rounded-[18px] bg-[#F5F7F6] dark:bg-[#171E1B] border border-[#E5EBE7] dark:border-[#28332E] space-y-3">
            <span className="w-11 h-11 rounded-full bg-[#CFE7E0] dark:bg-[#243931] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </span>
            <p className="text-xs font-semibold text-[#5C6660] dark:text-[#A8DACB]">03. Aset Siap Pakai</p>
            <h2 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4]">Kualitas produksi terukur</h2>
            <p className="text-sm text-[#4C5A53] dark:text-[#C4D1CB] leading-relaxed">
              Produk digital dan deliverables diserahkan dalam format sumber rapi yang siap diedit maupun dicetak.
            </p>
          </div>
        </div>

        <div className="bg-[#EAE1D5] dark:bg-[#1E1C18] rounded-[20px] p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#5C6660] dark:text-[#A8DACB]">Siap berkolaborasi?</p>
            <h2 className="text-2xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">
              Mulai Proyek Bersama Kami
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={() => navigate('/produk')}>Lihat Produk</Button>
            <Button variant="outline" className="bg-white dark:bg-[#19201D]" onClick={() => navigate('/kontak')}>
              Hubungi Kami
            </Button>
          </div>
        </div>

        <AdSlot slotKey="detail" variant="compact" />
      </section>
    </div>
  );
}

export function ContactPage() {
  const { siteSettings } = useData();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !isValidEmail(email) || message.trim().length < 5) {
      showToast('Lengkapi nama, email valid, dan pesan minimal 5 karakter.', 'error');
      return;
    }
    setSending(true);
    try {
      const id = makeId('inq');
      await setDoc(doc(db, 'inquiries', id), {
        id,
        name: name.trim().slice(0, 120),
        email: email.trim().slice(0, 200),
        whatsapp: whatsapp.trim().slice(0, 40),
        subject: subject.trim().slice(0, 160),
        message: message.trim().slice(0, 2500),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setName('');
      setEmail('');
      setWhatsapp('');
      setSubject('');
      setMessage('');
      showToast('Pesan konsultasi berhasil dikirim.', 'success');
    } catch {
      showToast('Gagal mengirim pesan. Silakan coba beberapa saat lagi.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <p className="text-xs font-semibold text-[#42574D] dark:text-[#A8DACB] mb-1.5">Hubungi Kami</p>
          <h1 className="font-display-playful text-3xl sm:text-4xl text-[#2B302C] dark:text-[#F2F6F4]">
            Mari Diskusikan Proyek Anda
          </h1>
          <p className="text-sm sm:text-[15px] text-[#4C5A53] dark:text-[#C4D1CB] mt-2">
            Ceritakan ide Anda, tim kami siap membantu pada jam kerja.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-[#CFE7E0] dark:bg-[#1B2B25] rounded-[20px] p-6 sm:p-8 space-y-6 h-fit">
          <p className="text-sm text-[#37483F] dark:text-[#D5E6DE] leading-relaxed">
            Kirimkan kebutuhan branding, desain website, atau pertanyaan seputar produk digital. Tim kami merespons cepat pada jam kerja.
          </p>
          <div className="space-y-4 text-sm font-medium text-[#2B302C] dark:text-[#F2F6F4]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </span>
              <span className="break-all">{siteSettings.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </span>
              <span>+{siteSettings.whatsapp}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-white dark:bg-[#19201D] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </span>
              <span>{siteSettings.address}</span>
            </div>
          </div>
          <div className="pt-4 border-t border-[#2B302C]/10 dark:border-[#A8DACB]/20 flex items-center gap-2 text-xs font-semibold text-[#2B302C] dark:text-[#A8DACB]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Konsultasi awal cepat &amp; ramah</span>
          </div>
        </div>

        <div className="lg:col-span-7 soft-card p-6 sm:p-8">
          {sent ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#CFE7E0] dark:bg-[#1E312A] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">Terima kasih telah menghubungi kami</h2>
              <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC] max-w-md mx-auto">
                Pesan konsultasi Anda sudah tercatat di sistem Sapalewa. Tim kami akan segera menindaklanjuti melalui email atau WhatsApp.
              </p>
              <Button variant="secondary" onClick={() => setSent(false)}>Kirim Pesan Lain</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField label="Nama Lengkap *" value={name} onChange={(e) => setName(e.target.value)} required />
                <InputField label="Email *" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField label="WhatsApp" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="0812xxxxxxxx" />
                <InputField label="Topik / Layanan" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Contoh: Branding Identity" />
              </div>
              <TextareaField
                label="Ceritakan Kebutuhan Anda *"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <Button type="submit" size="lg" className="w-full" disabled={sending}>
                {sending ? 'Mengirim Pesan...' : 'Kirim Permintaan Konsultasi'}
              </Button>
            </form>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <AdSlot slotKey="detail" variant="compact" />
      </div>
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="bg-white dark:bg-[#111614] pb-14 transition-colors">
      <section className="sunny-hero-gradient border-b border-[#E1EAE5] dark:border-[#24312B]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-1.5">
          <h1 className="font-display-playful text-3xl text-[#2B302C] dark:text-[#F2F6F4]">
            {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
          </h1>
          <p className="text-xs font-medium text-[#42574D] dark:text-[#A8DACB]">Terakhir diperbarui: Desember 2026</p>
        </div>
      </section>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8">
        <div className="soft-card p-6 sm:p-9 space-y-4 text-[15px] text-[#2B302C] dark:text-[#E5EFEA] leading-[1.8]">
          {isPrivacy ? (
            <>
              <p>
                SAPALEWA.ID mengumpulkan data akun dasar (nama, alamat email, nomor WhatsApp, dan informasi pengiriman file) semata-mata untuk memproses pesanan produk digital dan layanan jasa desain Anda.
              </p>
              <p>
                Autentikasi dikelola menggunakan Firebase Authentication. Informasi pembayaran sensitif diproses langsung melalui kanal pembayaran resmi Tripay dan tidak pernah disimpan di server kami.
              </p>
              <p>
                Setiap pelanggan hanya memiliki akses terhadap profil, transaksi, proyek, dan file unduhan miliknya sendiri.
              </p>
            </>
          ) : (
            <>
              <p>
                Seluruh produk digital di SAPALEWA.ID dikirimkan secara elektronik setelah pembayaran terverifikasi. File yang telah dibuka akses unduhannya tidak dapat didistribusikan ulang secara publik tanpa izin lisensi tertulis.
              </p>
              <p>
                Untuk layanan jasa desain, batas revisi dan estimasi pengerjaan mengacu pada paket yang dipilih saat pengajuan brief. File final akan tersedia di Download Center setelah seluruh tahapan selesai.
              </p>
            </>
          )}
        </div>
        <div className="mt-6">
          <AdSlot slotKey="detail" variant="compact" />
        </div>
      </div>
    </div>
  );
}
