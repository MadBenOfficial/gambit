'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { FolderPlus, X } from 'lucide-react';
import { useState } from 'react';
import { LIMITS } from '@/lib/contract';

interface Props {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (codename: string, brief: string) => void;
}

export function FoundOperationModal({ open, busy, onClose, onSubmit }: Props) {
  const [codename, setCodename] = useState('');
  const [brief, setBrief] = useState('');

  const codeOk = codename.trim().length >= LIMITS.codename.min && codename.trim().length <= LIMITS.codename.max;
  const briefOk = brief.trim().length >= LIMITS.brief.min && brief.trim().length <= LIMITS.brief.max;
  const ready = codeOk && briefOk && !busy;

  const submit = () => {
    if (!ready) return;
    onSubmit(codename.trim(), brief.trim());
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Open a new case"
        >
          <button className="absolute inset-0 bg-black/72 halftone-dark" aria-label="Close" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.93, y: 18, rotate: -1.2 }}
            animate={{ scale: 1, y: 0, rotate: 0 }}
            exit={{ scale: 0.93, y: 18, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            className="manila-grain raw hard-lg relative w-full max-w-lg p-6"
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 text-[#5a4a22] hover:text-black">
              <X size={18} />
            </button>

            <div className="mb-1 flex items-center gap-2.5">
              <FolderPlus className="text-[#7c1813]" size={22} />
              <h3 className="font-display text-xl uppercase tracking-wide text-black">Open a case</h3>
            </div>
            <p className="mb-5 font-mono text-[0.74rem] text-[#5a4a22]">
              Name the score and brief the crew. You can draft the first step right after.
            </p>

            <label className="block">
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-[#5a4a22]">
                Codename
              </span>
              <input
                value={codename}
                onChange={(e) => setCodename(e.target.value)}
                maxLength={LIMITS.codename.max + 10}
                placeholder="Velvet Ledger"
                className="raw-2 mt-1 w-full bg-[#f0e7d2] px-3 py-2.5 font-display text-lg uppercase tracking-wide text-black outline-none placeholder:text-[#a8945f]"
              />
            </label>
            <p className="mt-1 text-right font-mono text-[0.6rem] text-[#7c6a3a]">
              {codename.trim().length}/{LIMITS.codename.max}
            </p>

            <label className="mt-3 block">
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-[#5a4a22]">
                The brief
              </span>
              <textarea
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                maxLength={LIMITS.brief.max + 20}
                rows={4}
                placeholder="Lift the uncut diamond from the night-deposit vault before the Monday audit."
                className="raw-2 scroll-thin mt-1 w-full resize-none bg-[#f0e7d2] px-3 py-2.5 font-mono text-sm leading-relaxed text-black outline-none placeholder:text-[#a8945f]"
              />
            </label>
            <p className="mt-1 text-right font-mono text-[0.6rem] text-[#7c6a3a]">
              {brief.trim().length}/{LIMITS.brief.max}
            </p>

            <button
              onClick={submit}
              disabled={!ready}
              className="raw hard-sm mt-5 w-full bg-caution px-4 py-3 font-display text-sm uppercase tracking-wider text-black transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? 'Filing the case...' : 'File the case'}
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
