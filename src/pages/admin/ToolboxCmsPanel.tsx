import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { makeId, safeHref, slugify } from '../../lib/utils';
import { STARTER_TOOLBOX_ITEMS } from '../../data/starterData';
import { Button, InputField, Modal, TextareaField } from '../../components/ui/Primitives';
import { renderToolboxIcon, TOOLBOX_STATUS_META } from '../public/ToolBoxPage';
import type { ToolboxIconKey, ToolboxItem, ToolboxStatus } from '../../types';

const ICON_OPTIONS: { key: ToolboxIconKey; label: string }[] = [
  { key: 'calculator', label: 'Kalkulator (RAB)' },
  { key: 'receipt', label: 'Struk / Invoice' },
  { key: 'file', label: 'Dokumen / Surat' },
  { key: 'wrench', label: 'Kunci / Utility' },
  { key: 'layers', label: 'Layer / Modul' },
  { key: 'globe', label: 'Web / Subdomain' },
  { key: 'chart', label: 'Grafik / Laporan' },
  { key: 'shield', label: 'Keamanan' },
  { key: 'clock', label: 'Waktu / Penjadwal' },
  { key: 'sparkles', label: 'Otomatisasi' },
];

export function ToolboxCmsPanel() {
  const { toolboxItems, refreshPublicData } = useData();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ToolboxItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);

  const [name, setName] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [iconKey, setIconKey] = useState<ToolboxIconKey>('wrench');
  const [status, setStatus] = useState<ToolboxStatus>('active');
  const [order, setOrder] = useState<number>(1);
  const [featured, setFeatured] = useState(false);

  const ensureStarterPersistedIfEmpty = async () => {
    const snap = await getDocs(query(collection(db, 'toolboxItems'), limit(1)));
    if (snap.empty) {
      const batch = writeBatch(db);
      const ts = serverTimestamp();
      STARTER_TOOLBOX_ITEMS.forEach((item) => {
        batch.set(doc(db, 'toolboxItems', item.id), {
          ...item,
          createdAt: ts,
          updatedAt: ts,
        });
      });
      await batch.commit();
    }
  };

  const openModal = (item?: ToolboxItem) => {
    if (item) {
      setEditing(item);
      setName(item.name);
      setSubdomain(item.subdomain);
      setUrl(item.url || '');
      setCategory(item.category);
      setShortDescription(item.shortDescription || '');
      setIconKey(item.iconKey || 'wrench');
      setStatus(item.status || 'active');
      setOrder(item.order ?? 1);
      setFeatured(Boolean(item.featured));
    } else {
      setEditing(null);
      setName('');
      setSubdomain('');
      setUrl('');
      setCategory('Bisnis & Dokumen');
      setShortDescription('');
      setIconKey('wrench');
      setStatus('active');
      setOrder(toolboxItems.length + 1);
      setFeatured(false);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanSub = subdomain.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
    let cleanUrl = url.trim();
    const cleanCat = category.trim() || 'Utility';
    const cleanDesc = shortDescription.trim();

    if (cleanName.length < 2 || cleanName.length > 120) {
      showToast('Nama tool wajib 2–120 karakter.', 'error');
      return;
    }
    if (cleanSub.length < 3 || cleanSub.length > 160) {
      showToast('Subdomain wajib 3–160 karakter (contoh: rab.sapalewa.id).', 'error');
      return;
    }
    if (cleanUrl && !cleanUrl.startsWith('https://') && !cleanUrl.startsWith('http://')) {
      showToast('URL lengkap harus kosong atau diawali https:// / http://.', 'error');
      return;
    }
    if (!cleanUrl && status !== 'coming_soon') {
      cleanUrl = `https://${cleanSub}`;
    }
    if (cleanUrl.length > 500) {
      showToast('URL maksimal 500 karakter.', 'error');
      return;
    }
    if (cleanDesc.length > 360) {
      showToast('Deskripsi singkat maksimal 360 karakter.', 'error');
      return;
    }

    setSaving(true);
    try {
      await ensureStarterPersistedIfEmpty();

      const id = editing ? editing.id : makeId('tb');
      const slug = slugify(cleanName) || id;
      const numericOrder = Math.max(0, Math.min(10000, Math.round(Number(order) || 1)));
      const payload = {
        id,
        name: cleanName,
        slug: slug.slice(0, 140),
        subdomain: cleanSub,
        url: cleanUrl,
        category: cleanCat.slice(0, 80),
        shortDescription: cleanDesc,
        iconKey,
        status,
        order: numericOrder,
        featured,
        createdAt: editing?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'toolboxItems', id), payload);
      setModalOpen(false);
      await refreshPublicData();
      showToast(
        editing ? 'Tool berhasil diperbarui.' : 'Tool baru berhasil ditambahkan ke Tool Box.',
        'success',
      );
    } catch {
      showToast('Gagal menyimpan tool. Pastikan Anda masuk sebagai Admin.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ToolboxItem) => {
    setReordering(true);
    try {
      await ensureStarterPersistedIfEmpty();
      await deleteDoc(doc(db, 'toolboxItems', item.id));
      await refreshPublicData();
      showToast(`${item.name} dihapus dari Tool Box.`, 'info');
    } catch {
      showToast('Gagal menghapus tool.', 'error');
    } finally {
      setReordering(false);
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= toolboxItems.length) return;
    setReordering(true);
    try {
      await ensureStarterPersistedIfEmpty();
      const nextList = [...toolboxItems];
      const [moved] = nextList.splice(index, 1);
      nextList.splice(target, 0, moved);

      const batch = writeBatch(db);
      const ts = serverTimestamp();
      nextList.forEach((item, idx) => {
        batch.update(doc(db, 'toolboxItems', item.id), {
          order: idx + 1,
          updatedAt: ts,
        });
      });
      await batch.commit();
      await refreshPublicData();
      showToast('Urutan Tool Box diperbarui.', 'success');
    } catch {
      showToast('Gagal mengubah urutan tool.', 'error');
    } finally {
      setReordering(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#303034] dark:text-[#F2F6F4]">
            Kelola Tool Box (Subdomain)
          </h2>
          <p className="text-xs text-[#85818A] dark:text-[#B4C2BC] mt-0.5">
            Tambah, ubah, dan atur urutan subdomain yang tampil di halaman publik <strong>/tool-box</strong>.
          </p>
        </div>
        <Button size="sm" onClick={() => openModal()}>
          <Plus className="w-4 h-4" />
          <span>Tambah Tool</span>
        </Button>
      </div>

      <div className="soft-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#FAF8FC] dark:bg-[#1A221F] text-xs text-[#85818A] dark:text-[#9CB0A7] text-left border-b border-[#EAE7ED] dark:border-[#28332E]">
            <tr>
              <th className="px-4 py-3 font-medium">Urutan</th>
              <th className="px-4 py-3 font-medium">Tool</th>
              <th className="px-4 py-3 font-medium">Subdomain</th>
              <th className="px-4 py-3 font-medium">Kategori</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE7ED] dark:divide-[#26322D]">
            {toolboxItems.map((item, idx) => {
              const validUrl = safeHref(item.url);
              const meta = TOOLBOX_STATUS_META[item.status] || TOOLBOX_STATUS_META.active;
              return (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-1">
                      <span className="font-mono text-xs tabular-nums text-[#5C6660] dark:text-[#9CB0A7] w-5">
                        {idx + 1}
                      </span>
                      <button
                        type="button"
                        disabled={reordering || idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        aria-label={`Geser naik ${item.name}`}
                        className="p-1 rounded hover:bg-[#F1F6F3] dark:hover:bg-[#222D28] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={reordering || idx === toolboxItems.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        aria-label={`Geser turun ${item.name}`}
                        className="p-1 rounded hover:bg-[#F1F6F3] dark:hover:bg-[#222D28] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#CFE7E0] dark:bg-[#243931] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center shrink-0">
                        {renderToolboxIcon(item.iconKey, 'w-4 h-4')}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#303034] dark:text-[#F2F6F4] truncate">
                          {item.name}
                        </p>
                        {item.featured && (
                          <p className="text-[11px] text-[#2F6A53] dark:text-[#9FD3C3]">Unggulan</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#3B5449] dark:text-[#A8DACB]">
                    {validUrl ? (
                      <a
                        href={validUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <span>{item.subdomain}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ) : (
                      <span>{item.subdomain}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5C6660] dark:text-[#B4C2BC]">
                    {item.category}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold ${meta.className}`}>
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openModal(item)}
                        aria-label={`Edit ${item.name}`}
                        className="p-2 rounded-lg text-[#5C6660] hover:text-[#2B302C] dark:text-[#B4C2BC] dark:hover:text-white hover:bg-[#F1F6F3] dark:hover:bg-[#222D28] cursor-pointer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={reordering}
                        onClick={() => handleDelete(item)}
                        aria-label={`Hapus ${item.name}`}
                        className="p-2 rounded-lg text-[#C2412E] hover:bg-[#FEE8E4] dark:text-[#F88A78] dark:hover:bg-[#3A1E1A] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Tool Subdomain' : 'Tambah Tool Subdomain Baru'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <InputField
            label="Nama Tool *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: RAB Online"
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Subdomain *"
              value={subdomain}
              onChange={(e) => {
                const v = e.target.value;
                setSubdomain(v);
                if (!editing && !url && v.includes('.')) {
                  setUrl(`https://${v.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`);
                }
              }}
              placeholder="rab.sapalewa.id"
              required
            />
            <InputField
              label="Kategori *"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Konstruksi & RAB"
              required
            />
          </div>
          <InputField
            label="URL Lengkap"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://rab.sapalewa.id"
          />
          <TextareaField
            label="Deskripsi Singkat"
            rows={3}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Jelaskan manfaat tool ini bagi pelanggan..."
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#303034] dark:text-[#F2F6F4]">Ikon</span>
              <select
                value={iconKey}
                onChange={(e) => setIconKey(e.target.value as ToolboxIconKey)}
                className="w-full px-3 py-2.5 text-sm border border-[#EAE7ED] dark:border-[#2C3A34] rounded-xl bg-white dark:bg-[#19201D] text-[#303034] dark:text-[#F2F6F4]"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#303034] dark:text-[#F2F6F4]">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ToolboxStatus)}
                className="w-full px-3 py-2.5 text-sm border border-[#EAE7ED] dark:border-[#2C3A34] rounded-xl bg-white dark:bg-[#19201D] text-[#303034] dark:text-[#F2F6F4]"
              >
                <option value="active">Tersedia</option>
                <option value="beta">Beta</option>
                <option value="coming_soon">Segera Hadir</option>
              </select>
            </label>
            <InputField
              label="Urutan Tampil"
              type="number"
              min={0}
              max={10000}
              value={String(order)}
              onChange={(e) => setOrder(Number(e.target.value))}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#303034] dark:text-[#F2F6F4]">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <span>Tandai sebagai tool unggulan</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Tool'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
