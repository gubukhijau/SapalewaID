import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastKind = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#171E1B]/95 backdrop-blur-md border border-[#DCE7E2] dark:border-[#2C3A34] shadow-[0_14px_34px_-12px_rgba(30,45,38,0.18)] text-sm font-medium text-[#2B302C] dark:text-[#F2F6F4]"
          >
            {toast.kind === 'success' && <CheckCircle2 className="w-4 h-4 text-[#2F6A53] dark:text-[#86EFAC] shrink-0 mt-0.5" />}
            {toast.kind === 'error' && <AlertCircle className="w-4 h-4 text-[#C2412E] dark:text-[#F88A78] shrink-0 mt-0.5" />}
            {toast.kind === 'info' && <Info className="w-4 h-4 text-[#4F6B60] dark:text-[#9FD3C3] shrink-0 mt-0.5" />}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="text-[#5F6963] hover:text-[#2B302C] dark:hover:text-white p-0.5 shrink-0 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
