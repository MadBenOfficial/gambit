'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ShieldAlert, X } from 'lucide-react';
import { FAUCET } from '@/lib/contract';

interface Props {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, body, confirmLabel = 'Continue', onConfirm, onCancel }: Props) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <button
            className="absolute inset-0 bg-black/72 halftone-dark"
            aria-label="Cancel"
            onClick={onCancel}
          />
          <motion.div
            initial={{ scale: 0.92, y: 16, rotate: -1 }}
            animate={{ scale: 1, y: 0, rotate: 0 }}
            exit={{ scale: 0.92, y: 16, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="manila-grain raw hard-lg relative w-full max-w-md p-6"
          >
            <button
              onClick={onCancel}
              aria-label="Close"
              className="absolute right-3 top-3 text-[#5a4a22] hover:text-black"
            >
              <X size={18} />
            </button>
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="text-[#7c1813]" size={22} />
              <h3 className="font-display text-lg uppercase tracking-wide text-black">{title}</h3>
            </div>
            <p className="mt-3 font-mono text-[0.82rem] leading-relaxed text-[#2c2410]">{body}</p>
            <p className="mt-3 font-mono text-[0.72rem] text-[#5a4a22]">
              Short on test GEN?{' '}
              <a
                href={FAUCET}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[#7c1813] underline underline-offset-2"
              >
                Hit the faucet
              </a>
              .
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={onCancel}
                className="raw-2 flex-1 bg-transparent px-4 py-2.5 font-display text-xs uppercase tracking-wider text-black transition-colors hover:bg-black/10"
              >
                Call it off
              </button>
              <button
                onClick={onConfirm}
                className="raw hard-sm flex-1 bg-caution px-4 py-2.5 font-display text-xs uppercase tracking-wider text-black transition-transform hover:-translate-y-0.5"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
