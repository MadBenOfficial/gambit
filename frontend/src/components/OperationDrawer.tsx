'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Play, Plus, X, AlertCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LIMITS, MAX_STEPS, MIN_STEPS_TO_RUN, Operation } from '@/lib/contract';
import { shortAddress, oddsColor, sameAddress } from '@/lib/format';
import { Copyable } from './Copyable';
import { VerdictStamp } from './Stamp';

interface Props {
  op: Operation | null;
  wallet: `0x${string}` | null;
  busyStep: boolean;
  onClose: () => void;
  onAddStep: (opId: string, text: string) => void;
  onRun: (op: Operation) => void;
}

export function OperationDrawer({ op, wallet, busyStep, onClose, onAddStep, onRun }: Props) {
  const [text, setText] = useState('');

  useEffect(() => {
    setText('');
  }, [op?.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (op) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [op, onClose]);

  const open = !!op;
  const isOpen = op?.status === 'OPEN';
  const stepOk =
    text.trim().length >= LIMITS.step.min && text.trim().length <= LIMITS.step.max;
  const full = (op?.steps.length ?? 0) >= MAX_STEPS;
  const canRun = isOpen && (op?.steps.length ?? 0) >= MIN_STEPS_TO_RUN;
  const caseNo = op ? String(op.created + 1).padStart(3, '0') : '';

  return (
    <AnimatePresence>
      {open && op ? (
        <motion.div
          className="fixed inset-0 z-[70] flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Case ${caseNo}: ${op.codename}`}
        >
          <button className="absolute inset-0 bg-black/72 halftone-dark" aria-label="Close" onClick={onClose} />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            className="scroll-thin relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-l-[3px] border-ink bg-panel"
          >
            {/* header */}
            <div className="sticky top-0 z-10 border-b-[3px] border-ink bg-panel-2 px-5 py-4 halftone">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
                    Case {caseNo}
                  </span>
                  <h3 className="font-display text-2xl uppercase leading-tight text-cream">
                    {op.codename}
                  </h3>
                </div>
                <button onClick={onClose} aria-label="Close" className="text-muted hover:text-alarm">
                  <X size={20} />
                </button>
              </div>
              <div className="mt-2 flex items-center gap-3 font-mono text-[0.66rem] text-muted">
                <span>
                  founder{' '}
                  <Copyable value={op.founder} display={shortAddress(op.founder)} label="founder address" className="text-cream" />
                </span>
                {op.status === 'RUN' ? <VerdictStamp verdict={op.verdict} /> : null}
              </div>
            </div>

            <div className="px-5 py-5">
              <p className="manila-grain raw-2 hard-sm p-3 font-mono text-[0.8rem] leading-relaxed text-[#2c2410]">
                {op.brief}
              </p>

              {/* RUN verdict panel */}
              {op.status === 'RUN' ? (
                <div className="raw hard mt-5 bg-panel-2 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                      After-action
                    </span>
                    <VerdictStamp verdict={op.verdict} big />
                  </div>
                  <div className="mt-3 flex items-end gap-5">
                    <div>
                      <p className="tabular font-display text-4xl" style={{ color: oddsColor(op.odds) }}>
                        {op.odds}%
                      </p>
                      <p className="font-mono text-[0.6rem] uppercase tracking-wider text-muted">odds</p>
                    </div>
                    <div>
                      <p className="tabular font-display text-4xl text-cream">
                        {op.breakpoint < 0 ? '-' : op.breakpoint}
                      </p>
                      <p className="font-mono text-[0.6rem] uppercase tracking-wider text-muted">
                        {op.breakpoint < 0 ? 'no break' : 'breaks at step'}
                      </p>
                    </div>
                  </div>
                  {op.narrative ? (
                    <p className="mt-3 border-t border-line pt-3 font-mono text-[0.78rem] leading-relaxed text-[#ccc4af]">
                      {op.narrative}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {/* steps threaded on a vertical string */}
              <div className="mt-6">
                <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                  The plan ({op.steps.length}/{MAX_STEPS})
                </p>
                {op.steps.length === 0 ? (
                  <p className="raw-2 bg-panel-2 p-4 text-center font-mono text-[0.76rem] text-muted">
                    No steps drafted yet. Be the first to put one on the string.
                  </p>
                ) : (
                  <ol className="relative ml-3 border-l-2 border-dashed border-string pl-6">
                    {op.steps.map((s, i) => {
                      const broke = op.status === 'RUN' && op.breakpoint === i;
                      const mine = sameAddress(s.author_hex, wallet);
                      return (
                        <li key={i} className="relative mb-4 last:mb-0">
                          <span
                            className="absolute -left-[31px] top-3 h-3 w-3 rounded-full border-2 border-ink"
                            style={{ background: broke ? 'var(--alarm)' : 'var(--string)' }}
                          />
                          <div
                            className="manila-grain raw-2 hard-sm p-3"
                            style={{ transform: `rotate(${i % 2 ? 0.5 : -0.5}deg)` }}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-[#7c1813]">
                                Step {i}
                                {mine ? ' / you' : ''}
                              </span>
                              {broke ? (
                                <span className="inline-flex items-center gap-1 font-mono text-[0.58rem] uppercase text-[#b3261e]">
                                  <AlertCircle size={12} /> breaks here
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 font-mono text-[0.82rem] leading-snug text-black">{s.text}</p>
                            <p className="mt-1 font-mono text-[0.56rem] text-[#7c6a3a]">
                              {shortAddress(s.author_hex)}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>

              {/* add step */}
              {isOpen ? (
                <div className="mt-6">
                  {full ? (
                    <p className="raw-2 bg-panel-2 p-3 text-center font-mono text-[0.72rem] text-caution">
                      The plan is full at {MAX_STEPS} steps. Time to run the job.
                    </p>
                  ) : !wallet ? (
                    <p className="raw-2 bg-panel-2 p-3 text-center font-mono text-[0.72rem] text-muted">
                      Connect a wallet to draft a step.
                    </p>
                  ) : (
                    <div>
                      <label className="block">
                        <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                          Add the next step
                        </span>
                        <textarea
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                          maxLength={LIMITS.step.max + 20}
                          rows={3}
                          placeholder="Loop the vault camera feed for ninety seconds while the guard steps out."
                          className="raw-2 scroll-thin mt-1 w-full resize-none bg-[#f0e7d2] px-3 py-2.5 font-mono text-sm leading-snug text-black outline-none placeholder:text-[#a8945f]"
                        />
                      </label>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="font-mono text-[0.6rem] text-muted">
                          {text.trim().length}/{LIMITS.step.max}
                        </span>
                        <button
                          onClick={() => stepOk && onAddStep(op.id, text.trim())}
                          disabled={!stepOk || busyStep}
                          className="raw hard-sm inline-flex items-center gap-1.5 bg-cream px-4 py-2 font-display text-[0.7rem] uppercase tracking-wider text-black transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-50"
                        >
                          <Plus size={14} /> {busyStep ? 'Pinning...' : 'Pin step'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* run footer */}
            {isOpen ? (
              <div className="sticky bottom-0 mt-auto border-t-[3px] border-ink bg-panel-2 px-5 py-4">
                <button
                  onClick={() => canRun && onRun(op)}
                  disabled={!canRun}
                  className="raw hard inline-flex w-full items-center justify-center gap-2 bg-alarm px-5 py-3.5 font-display text-sm uppercase tracking-wider text-black transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-panel disabled:text-muted disabled:shadow-none"
                >
                  <Play size={18} />
                  {canRun ? 'Run the job' : `Need ${MIN_STEPS_TO_RUN} steps to run`}
                </button>
                <p className="mt-2 text-center font-mono text-[0.62rem] text-muted">
                  Running locks the plan and sends it to the Mastermind under consensus.
                </p>
              </div>
            ) : null}
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
