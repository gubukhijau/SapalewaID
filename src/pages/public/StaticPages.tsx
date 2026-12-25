import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Mail, MapPin, Phone, CheckCircle2 } from 'lucide-react';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#806A99]">Tentang Kami</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#303034]">
            {siteSettings.aboutHeadline}
          </h1>
          <p className="text-[15px] text-[#85818A] leading-relaxed">{siteSettings.aboutBody}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => navigate('/layanan')}>Lihat Layanan Desain</Button>
            <Button variant="outline" onClick={() => navigate('/kontak')}>Hubungi Studio</Button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[16/10] overflow-hidden bg-[#C4B5FD] border-[3px] border-[#121212] shadow-[8px_8px_0px_#121212]">
            <SafeImage src={siteSettings.heroImage} alt="Tim kreatif Sapalewa" className="w-full h-full" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t-[3px] border-[#121212]">
        <div className="p-6 bg-[#EAE0F8] border-2 border-[#121212] shadow-[4px_4px_0px_#121212]">
          <p className="text-xs font-extrabold text-[#6B4C9A] mb-2">01. Strategi Visual</p>
          <h2 className="text-lg font-extrabold text-[#121212]">Desain berakar pada tujuan bisnis</h2>
          <p className="text-sm font-medium text-[#121212]/80 mt-2 leading-relaxed">
            Setiap keputusan warna, tipografi, dan komposisi diarahkan agar mudah dipahami audiens Anda.
          </p>
        </div>
        <div className="p-6 bg-[#FEF3C7] border-2 border-[#121212] shadow-[4px_4px_0px_#121212]">
          <p className="text-xs font-extrabold text-[#6B4C9A] mb-2">02. Proses Transparan</p>
          <h2 className="text-lg font-extrabold text-[#121212]">Progres terpantau real-time</h2>
          <p className="text-sm font-medium text-[#121212]/80 mt-2 leading-relaxed">
            Melalui dashboard pelanggan, Anda dapat melihat tahapan revisi, catatan tim, dan file akhir dalam satu tempat.
          </p>
        </div>
        <div className="p-6 bg-[#A7F3D0] border-2 border-[#121212] shadow-[4px_4px_0px_#121212]">
          <p className="text-xs font-extrabold text-[#6B4C9A] mb-2">03. Aset Siap Pakai</p>
          <h2 className="text-lg font-extrabold text-[#121212]">Kualitas produksi terukur</h2>
          <p className="text-sm font-medium text-[#121212]/80 mt-2 leading-relaxed">
            Produk digital dan deliverables diserahkan dalam format sumber rapi yang siap diedit maupun dicetak.
          </p>
        </div>
      </div>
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#806A99]">Hubungi Kami</p>
          <h1 className="text-3xl font-bold tracking-tight text-[#303034]">
            Mari diskusikan proyek Anda
          </h1>
          <p className="text-[15px] text-[#85818A] leading-relaxed">
            Kirimkan kebutuhan branding, desain website, atau pertanyaan seputar produk digital. Tim kami merespons pada jam kerja.
          </p>
          <div className="space-y-4 pt-4 border-t border-[#EAE7ED] text-sm text-[#303034]">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#806A99]" />
              <span>{siteSettings.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#806A99]" />
              <span>+{siteSettings.whatsapp}</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-[#806A99]" />
              <span>{siteSettings.address}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 soft-card p-6 sm:p-8">
          {sent ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-14 h-14 bg-[#A7F3D0] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] text-[#121212] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-semibold text-[#303034]">Terima kasih telah menghubungi kami</h2>
              <p className="text-sm text-[#85818A] max-w-md mx-auto">
                Pesan konsultasi Anda sudah tercatat di sistem Sapalewa. Tim kami akan segera menindaklanjuti melalui email atau WhatsApp.
              </p>
              <Button variant="outline" onClick={() => setSent(false)}>Kirim Pesan Lain</Button>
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-6">
      <h1 className="text-3xl font-bold text-[#303034]">
        {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
      </h1>
      <p className="text-sm text-[#85818A]">Terakhir diperbarui: Desember 2026</p>
      <div className="space-y-4 text-[15px] text-[#303034] leading-relaxed">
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
  );
}
