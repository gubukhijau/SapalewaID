import type { OrderStatus, ProjectStatus } from '../types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'tutorial.cs4@gmail.com';

export const PROJECT_STATUS_FLOW: ProjectStatus[] = [
  'Menunggu Pembayaran',
  'Pembayaran Berhasil',
  'Project Diterima',
  'Brief Review',
  'Dalam Pengerjaan',
  'Revisi',
  'Finalisasi',
  'Selesai',
  'File Siap Diunduh',
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  UNPAID: 'Menunggu Pembayaran',
  PAID: 'Lunas',
  EXPIRED: 'Kedaluwarsa',
  FAILED: 'Gagal',
  REFUNDED: 'Refund',
};

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function makeId(prefix = 'id'): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'id';
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${cleanPrefix}_${Date.now().toString(36)}_${rand}`;
}

export function makeOrderNumber(): string {
  const d = new Date();
  const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
  const tail = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `SPL-${ym}-${tail}`;
}

export function safeHref(url: string | undefined | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/src/assets/images/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const CATEGORY_ICON_MAX_LEN = 100000;
const PNG_DATA_URI_REGEX = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;

export function safePngIconSrc(url: string | undefined | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > CATEGORY_ICON_MAX_LEN) return null;
  if (PNG_DATA_URI_REGEX.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  return safeHref(trimmed);
}

export const BRAND_IMAGE_MAX_LEN = 100000;
const BRAND_DATA_URI_REGEX =
  /^data:image\/(png|jpeg|webp|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/=]+$/;

export function safeBrandImageSrc(url: string | undefined | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > BRAND_IMAGE_MAX_LEN) return null;
  if (BRAND_DATA_URI_REGEX.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  return safeHref(trimmed);
}

export function formatDateID(value: unknown): string {
  if (!value) return '-';
  try {
    let date: Date | null = null;
    if (typeof value === 'string') {
      date = new Date(value);
    } else if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      date = (value as { toDate: () => Date }).toDate();
    } else if (typeof value === 'object' && value !== null && 'seconds' in value) {
      date = new Date(Number((value as { seconds: number }).seconds) * 1000);
    } else if (value instanceof Date) {
      date = value;
    }
    if (!date || Number.isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return '-';
  }
}

export function calculateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function getProgressForStatus(status: ProjectStatus): number {
  const map: Record<ProjectStatus, number> = {
    'Menunggu Pembayaran': 0,
    'Pembayaran Berhasil': 15,
    'Project Diterima': 25,
    'Brief Review': 35,
    'Dalam Pengerjaan': 55,
    Revisi: 70,
    Finalisasi: 85,
    Selesai: 100,
    'File Siap Diunduh': 100,
  };
  return map[status] ?? 0;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function getOrderStatusClass(status: OrderStatus): string {
  switch (status) {
    case 'PAID':
      return 'text-[#15803D]';
    case 'UNPAID':
      return 'text-[#B45309]';
    case 'REFUNDED':
      return 'text-[#6D28D9]';
    case 'EXPIRED':
    case 'FAILED':
      return 'text-[#B91C1C]';
    default:
      return 'text-[#85818A]';
  }
}
