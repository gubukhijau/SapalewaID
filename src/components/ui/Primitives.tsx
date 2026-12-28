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
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#CFE7E0] to-[#F0E8DE] dark:from-[#1B2B25] dark:to-[#24211C] text-[#2B302C] dark:text-[#F2F6F4] ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-7 h-7 opacity-55 mb-2" />
        <span className="text-xs font-medium text-[#5C6660] dark:text-[#B4C2BC] px-4 text-center line-clamp-2">
          {alt}
        </span>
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
    'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-150 whitespace-nowrap shrink-0 max-w-full disabled:opacity-50 disabled:cursor-not-allowed [&>svg]:shrink-0 active:scale-[0.98]';
  const sizes = {
    sm: 'px-4 py-1.5 text-xs min-h-[34px]',
    md: 'px-5 py-2.5 text-sm min-h-[40px]',
    lg: 'px-6 py-3 text-sm min-h-[44px]',
  };
  const variants = {
    primary:
      'bg-[#2B302C] text-white hover:bg-[#1E221F] dark:bg-[#A8DACB] dark:text-[#111614] dark:hover:bg-[#BCE3D7]',
    accent:
      'bg-[#CFE7E0] text-[#2B302C] hover:bg-[#BBDCD2] dark:bg-[#243931] dark:text-[#E6F4EF] dark:hover:bg-[#2D473D]',
    secondary:
      'bg-[#F0E8DE] text-[#2B302C] hover:bg-[#E5DACB] dark:bg-[#27231E] dark:text-[#F2F6F4] dark:hover:bg-[#332D26]',
    outline:
      'bg-white text-[#2B302C] border border-[#DCE5DF] hover:bg-[#F4F7F5] dark:bg-transparent dark:text-[#F2F6F4] dark:border-[#32403A] dark:hover:bg-[#1E2823]',
    ghost:
      'bg-transparent text-[#2B302C] hover:bg-[#F4F7F5] dark:text-[#F2F6F4] dark:hover:bg-[#1E2823]',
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
      <div className="aspect-[4/3] rounded-[12px] bg-[#F0E8DE] dark:bg-[#24211C]" />
      <div className="pt-3 px-1 space-y-2.5">
        <div className="h-3 w-16 bg-[#E5EBE7] dark:bg-[#26322C] rounded-full" />
        <div className="h-4 w-3/4 bg-[#E5EBE7] dark:bg-[#2E3C35] rounded-full" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-4 w-20 bg-[#E5EBE7] dark:bg-[#26322C] rounded-full" />
          <div className="h-7 w-20 bg-[#E5EBE7] dark:bg-[#26322C] rounded-full" />
        </div>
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
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-[#F5F7F6] dark:bg-[#171E1B] border border-[#E5EBE7] dark:border-[#28332E] rounded-[20px]">
      <div className="w-14 h-14 rounded-full bg-[#CFE7E0] dark:bg-[#243931] text-[#2B302C] dark:text-[#A8DACB] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4]">{title}</h3>
      <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC] max-w-md mt-2 leading-relaxed">{description}</p>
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
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#19201D]/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] shadow-[0_24px_60px_-16px_rgba(25,32,29,0.3)] rounded-[20px] max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5EBE7] dark:border-[#28332E]">
          <h3 className="text-lg font-bold text-[#2B302C] dark:text-[#F2F6F4] truncate pr-3">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-2 rounded-full bg-[#F4F7F5] dark:bg-[#222C27] text-[#2B302C] dark:text-[#F2F6F4] hover:bg-[#E3EEE9] dark:hover:bg-[#2C3A33] transition-colors shrink-0"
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
  playful = false,
  centered = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  playful?: boolean;
  centered?: boolean;
}) {
  if (centered) {
    return (
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div className="hidden sm:block sm:w-28 shrink-0" aria-hidden="true" />
        <div className="text-center flex-1 min-w-0">
          {eyebrow && (
            <p className="text-xs font-semibold text-[#5C6660] dark:text-[#A8DACB] mb-1">
              {eyebrow}
            </p>
          )}
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#2B302C] dark:text-[#F2F6F4] leading-tight">
            {title}
          </h2>
          {description && (
            <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC] mt-1.5 max-w-xl mx-auto leading-relaxed">
              {description}
            </p>
          )}
        </div>
        <div className="sm:w-28 flex justify-center sm:justify-end shrink-0">
          {action}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-semibold text-[#5C6660] dark:text-[#A8DACB] mb-1">
            {eyebrow}
          </p>
        )}
        <h2
          className={
            playful
              ? 'font-display-playful text-2xl sm:text-3xl text-[#2B302C] dark:text-[#F2F6F4] leading-tight'
              : 'text-2xl sm:text-[28px] font-bold tracking-tight text-[#2B302C] dark:text-[#F2F6F4] leading-tight'
          }
        >
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-[15px] text-[#5C6660] dark:text-[#B4C2BC] mt-2 leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="min-w-0 max-w-full shrink-0">{action}</div>}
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
        <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-[#111614]">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white dark:bg-[#19201D] border border-[#E5EBE7] dark:border-[#28332E] rounded-[20px] shadow-xl">
            <h1 className="text-xl font-bold text-[#2B302C] dark:text-[#F2F6F4]">Halaman mengalami kendala</h1>
            <p className="text-sm text-[#5C6660] dark:text-[#B4C2BC]">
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
      <span className="text-xs font-semibold text-[#2B302C] dark:text-[#F2F6F4]">{label}</span>
      <input
        className={`w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#18201D] border rounded-xl text-[#2B302C] dark:text-[#F2F6F4] placeholder:text-[#7F8B84] focus:outline-none focus:border-[#2B302C] dark:focus:border-[#A8DACB] transition-colors ${
          error ? 'border-[#DC2626]' : 'border-[#DCE5DF] dark:border-[#2E3A34]'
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
      <span className="text-xs font-semibold text-[#2B302C] dark:text-[#F2F6F4]">{label}</span>
      <textarea
        className={`w-full px-3.5 py-2.5 text-sm bg-white dark:bg-[#18201D] border rounded-xl text-[#2B302C] dark:text-[#F2F6F4] placeholder:text-[#7F8B84] focus:outline-none focus:border-[#2B302C] dark:focus:border-[#A8DACB] transition-colors ${
          error ? 'border-[#DC2626]' : 'border-[#DCE5DF] dark:border-[#2E3A34]'
        } ${className}`}
        {...props}
      />
      {error && <span className="text-xs font-medium text-[#DC2626] dark:text-[#FCA5A5]">{error}</span>}
    </label>
  );
}
