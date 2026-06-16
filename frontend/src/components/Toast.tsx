'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from 'react';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
}

interface ToastCtx {
  push: (t: Omit<ToastItem, 'id'>) => void;
}

const Ctx = createContext<ToastCtx | null>(null);

export function useToast(): ToastCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

const META: Record<ToastKind, { color: string; Icon: typeof Info }> = {
  success: { color: 'var(--success)', Icon: CheckCircle2 },
  error: { color: 'var(--alarm)', Icon: AlertTriangle },
  info: { color: 'var(--caution)', Icon: Info },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(1);

  const remove = useCallback((id: number) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (t: Omit<ToastItem, 'id'>) => {
      const id = seq.current++;
      setItems((xs) => [...xs, { ...t, id }].slice(-4));
      const ttl = t.kind === 'error' ? 8500 : 5500;
      setTimeout(() => remove(id), ttl);
    },
    [remove],
  );

  const value = useMemo(() => ({ push }), [push]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-[80] flex w-[min(92vw,360px)] flex-col gap-3"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence initial={false}>
          {items.map((t) => {
            const { color, Icon } = META[t.kind];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 40, y: 10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, x: 60 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                role="status"
                className="manila-grain raw hard relative overflow-hidden p-3 pl-4"
                style={{ borderLeft: `8px solid ${color}` }}
              >
                <button
                  onClick={() => remove(t.id)}
                  aria-label="Dismiss notice"
                  className="absolute right-2 top-2 text-[#5a4a22] hover:text-black"
                >
                  <X size={15} />
                </button>
                <div className="flex items-start gap-2.5">
                  <Icon size={18} style={{ color }} className="mt-0.5 shrink-0" />
                  <div className="min-w-0 pr-3">
                    <p className="font-display text-[0.7rem] uppercase tracking-wider text-black">
                      {t.title}
                    </p>
                    {t.body ? (
                      <p className="mt-0.5 break-words font-mono text-[0.72rem] leading-snug text-[#3a2f12]">
                        {t.body}
                      </p>
                    ) : null}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
