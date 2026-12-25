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
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FFE785] to-[#E4F2EA] dark:from-[#3D2F18] dark:to-[#1F342A] text-[#351F1A] dark:text-[#FFF8EC] ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 opacity-60 mb-2" />
        <span className="text-xs font-medium text-[#6D554B] dark:text-[#D2C0B4] px-4 text-center line-clamp-2">{alt}</span>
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
    'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-150 whitespace-nowrap max-w-full disabled:opacity-50 disabled:cursor-not-allowed [&>svg]:shrink-0 active:scale-[0.98]';
  const sizes = {
    sm: 'px-3.5 sm:px-4 py-1.5 text-xs min-h-[34px]',
    md: 'px-5 py-2.5 text-sm min-h-[42px]',
    lg: 'px-6 py-3 text-sm min-h-[46px]',
  };
  const variants = {
    primary:
      'bg-[#351F1A] text-white hover:bg-[#4A2D26] dark:bg-[#FFD84D] dark:text-[#351F1A] dark:hover:bg-[#FFE37A]',
    accent:
      'bg-[#FFD84D] text-[#351F1A] hover:bg-[#F5C932] dark:bg-[#351F1A] dark:text-[#FFD84D]',
    secondary:
      'bg-[#FAF4E6] text-[#351F1A] hover:bg-[#F2E6CE] dark:bg-[#352620] dark:text-[#FFF8EC] dark:hover:bg-[#443129]',
    outline:
      'bg-white text-[#351F1A] border border-[#E6DAC2] hover:bg-[#FAF4E6] dark:bg-transparent dark:text-[#FFF8EC] dark:border-[#4D3931] dark:hover:bg-[#2F221E]',
    ghost:
      'bg-transparent text-[#351F1A] hover:bg-[#FAF4E6] dark:text-[#FFF8EC] dark:hover:bg-[#2F221E]',
    danger:
      'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEE2E2] dark:bg-[#3A1B1F] dark:text-[#FCA5A5] dark:border-[#5E282F]',
  };

  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function SkeletonCard() {
  return (
    <div className="soft-card p-3 overflow-hidden animate-pulse">
      <div className="aspect-[4/3] rounded-[14px] bg-[#F4EBDA] dark:bg-[#352620]" />
      <div className="p-2.5 space-y-2.5">
        <div className="h-3 w-20 bg-[#F4EBDA] dark:bg-[#352620] rounded-full" />
        <div className="h-4 w-3/4 bg-[#EDE1C8] dark:bg-[#423028] rounded-full" />
        <div className="h-3 w-1/2 bg-[#F4EBDA] dark:bg-[#352620] rounded-full" />
        <div className="h-8 w-full bg-[#F4EBDA] dark:bg-[#352620] rounded-full mt-2" />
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
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-[#FAF4E6] dark:bg-[#241A17] border border-[#EFE6D5] dark:border-[#3D2C26] rounded-[24px]">
      <div className="w-14 h-14 rounded-full bg-[#351F1A] dark:bg-[#FFD84D] text-white dark:text-[#351F1A] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-[#351F1A] dark:text-[#FFF8EC]">{title}</h3>
      <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4] max-w-md mt-2 leading-relaxed">{description}</p>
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
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#351F1A]/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} bg-[#FFFDF7] dark:bg-[#261B18] border border-[#EFE6D5] dark:border-[#3D2C26] shadow-[0_24px_60px_-16px_rgba(53,31,26,0.3)] rounded-[24px] max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFE6D5] dark:border-[#3D2C26]">
          <h3 className="text-lg font-bold text-[#351F1A] dark:text-[#FFF8EC] truncate pr-3">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-2 rounded-full bg-[#FAF4E6] dark:bg-[#352620] text-[#351F1A] dark:text-[#FFF8EC] hover:bg-[#F2E6CE] dark:hover:bg-[#443129] transition-colors shrink-0"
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
  playful = true,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  playful?: boolean;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#351F1A]/75 dark:text-[#FFD84D] mb-1.5">
            {eyebrow}
          </p>
        )}
        <h2
          className={
            playful
              ? 'font-display-playful text-2xl sm:text-4xl uppercase text-[#351F1A] dark:text-[#FFF8EC] leading-[1.08] -rotate-1 origin-left inline-block'
              : 'text-2xl sm:text-3xl font-bold tracking-tight text-[#351F1A] dark:text-[#FFF8EC] leading-[1.15]'
          }
        >
          {title}
        </h2>
        {description && (
          <p className="text-[15px] text-[#6D554B] dark:text-[#D2C0B4] mt-2.5 leading-relaxed">{description}</p>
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
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFFDF7] dark:bg-[#1B1311]">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white dark:bg-[#261B18] border border-[#EFE6D5] dark:border-[#3D2C26] rounded-[24px] shadow-xl">
            <h1 className="text-xl font-bold text-[#351F1A] dark:text-[#FFF8EC]">Halaman mengalami kendala</h1>
            <p className="text-sm text-[#6D554B] dark:text-[#D2C0B4]">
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
      <span className="text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC]">{label}</span>
      <input
        className={`w-full px-3.5 py-2.5 text-sm bg-[#FFFBF2] dark:bg-[#241916] border-[1.5px] rounded-xl text-[#351F1A] dark:text-[#FFF8EC] placeholder:text-[#8E7569] focus:outline-none focus:border-[#351F1A] dark:focus:border-[#FFD84D] transition-colors ${
          error ? 'border-[#DC2626]' : 'border-[#E9DFC9] dark:border-[#46322B]'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">{error}</span>}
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
      <span className="text-xs font-bold text-[#351F1A] dark:text-[#FFF8EC]">{label}</span>
      <textarea
        className={`w-full px-3.5 py-2.5 text-sm bg-[#FFFBF2] dark:bg-[#241916] border-[1.5px] rounded-xl text-[#351F1A] dark:text-[#FFF8EC] placeholder:text-[#8E7569] focus:outline-none focus:border-[#351F1A] dark:focus:border-[#FFD84D] transition-colors ${
          error ? 'border-[#DC2626]' : 'border-[#E9DFC9] dark:border-[#46322B]'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">{error}</span>}
    </label>
  );
}
