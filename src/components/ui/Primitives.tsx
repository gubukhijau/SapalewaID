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
        className={`flex flex-col items-center justify-center bg-[#EAE0F8] text-[#121212] ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 mb-2" />
        <span className="text-xs font-bold text-[#121212] px-4 text-center line-clamp-2">{alt}</span>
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
    'inline-flex items-center justify-center gap-2 font-bold rounded-none transition-all duration-150 whitespace-nowrap max-w-full disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0 [&>svg]:shrink-0';
  const sizes = {
    sm: 'px-3 sm:px-3.5 py-2 text-xs min-h-[38px]',
    md: 'px-4 sm:px-5 py-2.5 text-sm min-h-[42px]',
    lg: 'px-5 sm:px-6 py-3 text-sm min-h-[48px]',
  };
  const variants = {
    primary:
      'bg-[#6B4C9A] text-white border-2 border-[#121212] shadow-[3px_3px_0px_#121212] hover:bg-[#543A7A] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
    accent:
      'bg-[#F7B85D] text-[#121212] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] hover:bg-[#F5A83A] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
    secondary:
      'bg-[#EAE0F8] text-[#121212] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] hover:bg-[#D8C7F2] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
    outline:
      'bg-white text-[#121212] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] hover:bg-[#FDE047] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
    ghost:
      'bg-transparent text-[#121212] border-2 border-transparent hover:bg-[#EAE0F8] hover:border-[#121212]',
    danger:
      'bg-[#FECACA] text-[#7F1D1D] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] hover:bg-[#FCA5A5] hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-[4px_4px_0px_#121212] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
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
      <div className="aspect-[4/3] bg-[#EAE0F8] border-b-2 border-[#121212]" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-24 bg-[#121212]/15" />
        <div className="h-5 w-3/4 bg-[#121212]/20" />
        <div className="h-4 w-full bg-[#EAE0F8]" />
        <div className="h-9 w-1/2 bg-[#121212]/15 mt-2" />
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
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-[#FFF7E6] border-2 border-[#121212] shadow-[4px_4px_0px_#121212] rounded-none">
      <div className="w-14 h-14 bg-[#C4B5FD] border-2 border-[#121212] shadow-[3px_3px_0px_#121212] text-[#121212] flex items-center justify-center mb-5">
        {icon}
      </div>
      <h3 className="text-lg font-extrabold text-[#121212]">{title}</h3>
      <p className="text-sm font-medium text-[#52525B] max-w-md mt-2 leading-relaxed">{description}</p>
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
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#121212]/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} bg-[#FFFDF7] border-[3px] border-[#121212] shadow-[8px_8px_0px_#121212] rounded-none max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#EAE0F8] border-b-2 border-[#121212]">
          <h3 className="text-lg font-extrabold text-[#121212] truncate pr-3">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-1.5 border-2 border-[#121212] bg-white text-[#121212] shadow-[2px_2px_0px_#121212] hover:bg-[#F7B85D] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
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
          <p className="text-xs font-extrabold tracking-wide uppercase text-[#6B4C9A] mb-2">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#121212] leading-[1.1]">
          {title}
        </h2>
        {description && (
          <p className="text-[15px] font-medium text-[#52525B] mt-3 leading-relaxed">{description}</p>
        )}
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
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFFDF7]">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border-[3px] border-[#121212] shadow-[6px_6px_0px_#121212]">
            <h1 className="text-xl font-extrabold text-[#121212]">Halaman mengalami kendala</h1>
            <p className="text-sm font-medium text-[#52525B]">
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
      <span className="text-xs font-bold text-[#121212]">{label}</span>
      <input
        className={`w-full px-3.5 py-2.5 text-sm font-medium bg-white border-2 rounded-none text-[#121212] placeholder:text-[#52525B]/70 focus:outline-none focus:shadow-[3px_3px_0px_#121212] transition-shadow ${
          error ? 'border-[#DC2626]' : 'border-[#121212]'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs font-bold text-[#B91C1C]">{error}</span>}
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
      <span className="text-xs font-bold text-[#121212]">{label}</span>
      <textarea
        className={`w-full px-3.5 py-2.5 text-sm font-medium bg-white border-2 rounded-none text-[#121212] placeholder:text-[#52525B]/70 focus:outline-none focus:shadow-[3px_3px_0px_#121212] transition-shadow ${
          error ? 'border-[#DC2626]' : 'border-[#121212]'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs font-bold text-[#B91C1C]">{error}</span>}
    </label>
  );
}
