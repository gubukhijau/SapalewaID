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

export function AboutPage() {
  const { siteSettings } = useData();
  const { navigate } = useRouter();

  return (
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      {/* Sunny Yellow Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="sunny-hero-gradient rounded-[28px] p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/85 dark:text-[#FFD84D]">
              Tentang Kami
            </p>
            <h1 className="font-display-playful text-3xl sm:text-5xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.02] -rotate-1 origin-left">
              {siteSettings.aboutHeadline}
            </h1>
            <p className="font-script-accent text-2xl font-bold text-[#351F1A] dark:text-[#FFD84D]">
              Karya rapi, cerita hangat, hasil nyata
            </p>
            <p className="text-sm sm:text-[15px] text-[#351F1A]/85 dark:text-[#E5D5C8] leading-relaxed">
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
                className="bg-white/90 text-[#351F1A] border-[#351F1A]/15 hover:bg-white dark:bg-[#261B18]/80 dark:text-[#FFF8EC]"
                onClick={() => navigate('/kontak')}
              >
                Hubungi Studio
              </Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="bg-white dark:bg-[#261B18] rounded-[26px] p-2.5 shadow-[0_22px_46px_-18px_rgba(53,31,26,0.3)] rotate-1">
              <div className="aspect-[16/10] rounded-[18px] bg-[#84BD4F] p-3 overflow-hidden">
                <SafeImage src={siteSettings.heroImage} alt="Tim kreatif Sapalewa" className="w-full h-full rounded-[12px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Color Value Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-7 rounded-[24px] bg-[#FFE785] dark:bg-[#3D2F18] space-y-3">
            <span className="w-12 h-12 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </span>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#351F1A]/80 dark:text-[#FFD84D]">01. Strategi Visual</p>
            <h2 className="text-xl font-bold text-[#351F1A] dark:text-[#FFF8EC]">Desain berakar pada tujuan bisnis</h2>
            <p className="text-sm text-[#351F1A]/80 dark:text-[#E5D5C8] leading-relaxed">
              Setiap keputusan warna, tipografi, dan komposisi diarahkan agar mudah dipahami audiens Anda.
            </p>
          </div>
          <div className="p-7 rounded-[24px] bg-[#E4F2EA] dark:bg-[#1E3128] space-y-3">
            <span className="w-12 h-12 rounded-full bg-[#351F1A] dark:bg-[#86EFAC] text-white dark:text-[#1E3128] flex items-center justify-center">
              <Award className="w-5 h-5" />
            </span>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#285E45] dark:text-[#86EFAC]">02. Proses Transparan</p>
            <h2 className="text-xl font-bold text-[#351F1A] dark:text-[#FFF8EC]">Progres terpantau real-time</h2>
            <p className="text-sm text-[#351F1A]/80 dark:text-[#DCEFE4] leading-relaxed">
              Melalui dashboard pelanggan, Anda dapat melihat tahapan revisi, catatan tim, dan file akhir dalam satu tempat.
            </p>
          </div>
          <div className="p-7 rounded-[24px] bg-[#FCE1E4] dark:bg-[#3A2226] space-y-3">
            <span className="w-12 h-12 rounded-full bg-[#351F1A] dark:text-[#3A2226] dark:bg-[#F9A8B2] text-white flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </span>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8F2D3A] dark:text-[#F9A8B2]">03. Aset Siap Pakai</p>
            <h2 className="text-xl font-bold text-[#351F1A] dark:text-[#FFF8EC]">Kualitas produksi terukur</h2>
            <p className="text-sm text-[#351F1A]/80 dark:text-[#F4D9DC] leading-relaxed">
              Produk digital dan deliverables diserahkan dalam format sumber rapi yang siap diedit maupun dicetak.
            </p>
          </div>
        </div>

        {/* Mint CTA Band */}
        <div className="bg-[#DDF0FA] dark:bg-[#1C2D36] rounded-[28px] p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-script-accent text-2xl font-bold text-[#351F1A] dark:text-[#8CC5E3]">Siap berkolaborasi?</p>
            <h2 className="font-display-playful text-2xl sm:text-3xl uppercase text-[#351F1A] dark:text-[#FFF8EC]">
              Mulai Proyek Bersama Kami
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button onClick={() => navigate('/produk')}>Lihat Produk</Button>
            <Button variant="outline" onClick={() => navigate('/kontak')}>Hubungi Kami</Button>
          </div>
        </div>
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
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="sunny-hero-gradient rounded-[28px] p-7 sm:p-12">
          <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.12em] text-[#351F1A]/85 dark:text-[#FFD84D] mb-2">
            Hubungi Kami
          </p>
          <h1 className="font-display-playful text-3xl sm:text-5xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.02] -rotate-1 origin-left inline-block">
            Mari Diskusikan Proyek Anda
          </h1>
          <p className="font-script-accent text-2xl font-bold text-[#351F1A] dark:text-[#FFD84D] mt-2">
            Ceritakan ide Anda, tim kami siap membantu
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 bg-[#E4F2EA] dark:bg-[#1E3128] rounded-[28px] p-6 sm:p-8 space-y-6 h-fit">
          <p className="text-sm sm:text-[15px] text-[#351F1A]/85 dark:text-[#DCEFE4] leading-relaxed">
            Kirimkan kebutuhan branding, desain website, atau pertanyaan seputar produk digital. Tim kami merespons pada jam kerja.
          </p>
          <div className="space-y-4 text-sm font-semibold text-[#351F1A] dark:text-[#FFF8EC]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </span>
              <span className="break-all">{siteSettings.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </span>
              <span>+{siteSettings.whatsapp}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </span>
              <span>{siteSettings.address}</span>
            </div>
          </div>
          <div className="pt-4 border-t border-[#351F1A]/10 dark:border-[#86EFAC]/20 flex items-center gap-2 text-xs font-bold text-[#285E45] dark:text-[#86EFAC]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Konsultasi awal cepat &amp; ramah</span>
          </div>
        </div>

        <div className="lg:col-span-7 soft-card p-6 sm:p-8">
          {sent ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#E4F2EA] dark:bg-[#1E3128] text-[#285E45] dark:text-[#86EFAC] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#351F1A] dark:text-[#FFF8EC]">Terima kasih telah menghubungi kami</h2>
              <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4] max-w-md mx-auto">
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
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="bg-[#FFFDF7] dark:bg-[#1B1311] pb-14 transition-colors">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <header className="sunny-hero-gradient rounded-[28px] p-7 sm:p-10 space-y-2">
          <h1 className="font-display-playful text-3xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] -rotate-1 origin-left inline-block">
            {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
          </h1>
          <p className="text-xs font-bold text-[#351F1A]/80 dark:text-[#FFD84D]">Terakhir diperbarui: Desember 2026</p>
        </header>
        <div className="soft-card p-6 sm:p-9 space-y-4 text-[15px] text-[#351F1A] dark:text-[#F3E5D5] leading-[1.8]">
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
      </div>
    </div>
  );
}
