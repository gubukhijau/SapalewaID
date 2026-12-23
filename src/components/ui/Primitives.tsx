import React, { useState } from 'react';
import { ImageOff, X } from 'lucide-react';
import { safeHref } from '../../lib/utils';

export function SafeImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: {
  src?: string | null;
  alt: string;
  className?: string;
  aspectClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const valid = safeHref(src);

  if (!valid || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F4EFF8] text-[#806A99] ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 opacity-60 mb-2" />
        <span className="text-xs font-medium text-[#85818A] px-4 text-center line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={valid}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-150 whitespace-nowrap max-w-full disabled:opacity-50 disabled:cursor-not-allowed [&>svg]:shrink-0';
  const sizes = {
    sm: 'px-3 sm:px-3.5 py-2 text-xs min-h-[36px]',
    md: 'px-4 sm:px-5 py-2.5 text-sm min-h-[42px]',
    lg: 'px-5 sm:px-6 py-3 text-sm min-h-[46px]',
  };
  const variants = {
    primary: 'bg-[#806A99] text-white hover:bg-[#685380]',
    accent: 'bg-[#F7B85D] text-[#303034] hover:bg-[#E8A23E]',
    secondary: 'bg-[#F4EFF8] text-[#5C4A73] hover:bg-[#EAE1F2]',
    outline: 'bg-white text-[#303034] border border-[#EAE7ED] hover:border-[#B8A2CF] hover:text-[#806A99]',
    ghost: 'bg-transparent text-[#303034] hover:bg-[#F4EFF8] hover:text-[#806A99]',
    danger: 'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEE2E2]',
  };

  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function SkeletonCard() {
  return (
    <div className="soft-card overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-[#F4EFF8]" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-24 bg-[#EAE7ED] rounded" />
        <div className="h-5 w-3/4 bg-[#EAE7ED] rounded" />
        <div className="h-4 w-full bg-[#F4EFF8] rounded" />
        <div className="h-8 w-1/2 bg-[#EAE7ED] rounded mt-2" />
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-[#FAF8FC] border border-[#EAE7ED] rounded-2xl">
      <div className="w-12 h-12 rounded-2xl bg-[#F4EFF8] text-[#806A99] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-[#303034]">{title}</h3>
      <p className="text-sm text-[#85818A] max-w-md mt-2 leading-relaxed">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  maxWidth = 'max-w-2xl',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} bg-white rounded-2xl border border-[#EAE7ED] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE7ED]">
          <h3 className="text-lg font-semibold text-[#303034] truncate">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-2 -mr-2 rounded-lg text-[#85818A] hover:text-[#303034] hover:bg-[#F4EFF8] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-semibold tracking-wider uppercase text-[#806A99] mb-2">{eyebrow}</p>
        )}
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#303034]">{title}</h2>
        {description && <p className="text-[15px] text-[#85818A] mt-2.5 leading-relaxed">{description}</p>}
      </div>
      {action && <div className="min-w-0 max-w-full">{action}</div>}
    </div>
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Terjadi kesalahan pada tampilan.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-white">
          <div className="max-w-md w-full text-center space-y-4 p-8 border border-[#EAE7ED] rounded-2xl">
            <h1 className="text-xl font-semibold text-[#303034]">Halaman mengalami kendala</h1>
            <p className="text-sm text-[#85818A]">
              Silakan muat ulang halaman untuk mencoba kembali.
            </p>
            <Button onClick={() => window.location.reload()}>Muat Ulang</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function InputField({
  label,
  error,
  className = '',
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-[#303034]">{label}</span>
      <input
        className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl text-[#303034] placeholder:text-[#85818A]/70 focus:outline-none focus:border-[#806A99] focus:ring-2 focus:ring-[#F4EFF8] transition-colors ${
          error ? 'border-[#DC2626]' : 'border-[#EAE7ED]'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-[#B91C1C]">{error}</span>}
    </label>
  );
}

export function TextareaField({
  label,
  error,
  className = '',
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-[#303034]">{label}</span>
      <textarea
        className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl text-[#303034] placeholder:text-[#85818A]/70 focus:outline-none focus:border-[#806A99] focus:ring-2 focus:ring-[#F4EFF8] transition-colors ${
          error ? 'border-[#DC2626]' : 'border-[#EAE7ED]'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-[#B91C1C]">{error}</span>}
    </label>
  );
}
