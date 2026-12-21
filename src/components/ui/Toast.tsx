import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismiss = useAppStore((s) => s.dismissToast);

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 border shadow-brutal text-sm ${
              toast.type === 'error'
                ? 'bg-[#2a1515] border-danger text-[#ffd4d4]'
                : toast.type === 'info'
                ? 'bg-card border-line text-ink'
                : 'bg-card border-accent text-ink'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-danger shrink-0" />
            ) : toast.type === 'info' ? (
              <Info className="w-4 h-4 text-muted shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
            )}
            <span className="flex-1 text-xs font-medium">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="text-muted hover:text-ink transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
