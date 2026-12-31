import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

const ICONS = {
  success: { Icon: CheckCircle2, color: 'text-emerald-400 border-emerald-500/30' },
  warning: { Icon: AlertTriangle, color: 'text-amber-400 border-amber-500/30' },
  info: { Icon: Info, color: 'text-sky-400 border-sky-500/30' },
};

export function ToastViewport() {
  const { toasts, dismissToast } = useAppState();

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => {
          const cfg = ICONS[toast.type] || ICONS.info;
          const Icon = cfg.Icon;
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto surface-glass rounded-xl px-4 py-3 flex items-center gap-3 shadow-xl border ${cfg.color}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-xs text-slate-100 flex-1 leading-relaxed">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
