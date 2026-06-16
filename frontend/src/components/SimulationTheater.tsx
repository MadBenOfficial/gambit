'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Play, Send, Cpu, Users, Stamp as StampIcon, ExternalLink, RotateCcw } from 'lucide-react';
import { Operation } from '@/lib/contract';
import { TxState } from '@/hooks/useTransaction';
import { EXPLORER } from '@/lib/contract';
import { oddsColor, shortAddress, verdictMeta } from '@/lib/format';
import { VerdictStamp } from './Stamp';

interface Props {
  runnable: Operation[];
  target: Operation | null;
  tx: TxState;
  onPick: (op: Operation) => void;
  onRun: (op: Operation) => void;
  onReset: () => void;
}

type StageKey = 'submit' | 'draft' | 'validate' | 'seal';

const STAGES: { key: StageKey; label: string; Icon: typeof Send; blurb: string }[] = [
  { key: 'submit', label: 'Plan submitted', Icon: Send, blurb: 'The locked caper goes on the wire.' },
  { key: 'draft', label: 'Mastermind drafting', Icon: Cpu, blurb: 'The leader simulates the whole job.' },
  { key: 'validate', label: 'Validators re-running', Icon: Users, blurb: 'Each validator re-runs and compares.' },
  { key: 'seal', label: 'Sealed under consensus', Icon: StampIcon, blurb: 'The agreed ruling is written on chain.' },
];

function activeStage(tx: TxState): { idx: number; done: boolean } {
  if (tx.phase === 'confirmed') return { idx: 3, done: true };
  if (tx.phase === 'error') return { idx: 2, done: false };
  if (tx.phase === 'wallet' || tx.phase === 'submitted') return { idx: 0, done: false };
  if (tx.phase === 'consensus') {
    if (tx.draft) return { idx: 2, done: false }; // draft peeked -> validators re-running
    return { idx: 1, done: false };
  }
  return { idx: -1, done: false };
}

export function SimulationTheater({ runnable, target, tx, onPick, onRun, onReset }: Props) {
  const live = tx.phase !== 'idle';
  const { idx } = activeStage(tx);
  const draft = tx.draft;

  return (
    <section
      id="run"
      className="relative overflow-hidden border-b-[3px] border-ink bg-ink py-14 halftone-dark sm:py-20"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="mb-9 max-w-2xl">
          <div className="stamp-ink stamp-rotate mb-3 inline-block text-[0.58rem] text-alarm" style={{ color: 'var(--alarm)' }}>
            The simulation theater
          </div>
          <h2 className="font-display text-3xl uppercase tracking-tight text-cream sm:text-5xl">
            Run the job
          </h2>
          <p className="mt-3 font-mono text-sm text-muted">
            This is the table where the whole caper goes live. Submit the plan and watch the
            Mastermind draft, the validators re-run, and the ruling seal under consensus.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* left: stage pipeline */}
          <div className="raw hard-lg bg-panel p-5 sm:p-6">
            <ol className="space-y-3">
              {STAGES.map((s, i) => {
                const state = !live ? 'idle' : i < idx ? 'done' : i === idx ? 'active' : 'wait';
                return (
                  <li
                    key={s.key}
                    className="raw-2 flex items-start gap-3 p-3"
                    style={{
                      background: state === 'active' ? 'var(--panel-2)' : 'transparent',
                      borderColor: state === 'active' ? 'var(--caution)' : 'var(--ink)',
                      opacity: state === 'wait' ? 0.5 : 1,
                    }}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center"
                      style={{
                        background:
                          state === 'done'
                            ? 'var(--success)'
                            : state === 'active'
                              ? 'var(--caution)'
                              : 'var(--panel-2)',
                        color: state === 'done' || state === 'active' ? '#000' : 'var(--muted)',
                      }}
                    >
                      <s.Icon size={17} className={state === 'active' ? 'blink' : ''} />
                    </span>
                    <div>
                      <p className="font-display text-[0.82rem] uppercase tracking-wide text-cream">
                        {s.label}
                      </p>
                      <p className="font-mono text-[0.68rem] text-muted">{s.blurb}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {live ? (
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <span className="font-mono text-[0.66rem] uppercase tracking-wider text-muted">
                  Live status
                </span>
                <span className="tabular font-mono text-[0.72rem] font-bold text-caution">
                  {tx.liveStatus || tx.phase}
                </span>
              </div>
            ) : null}
          </div>

          {/* right: stage / draft / verdict */}
          <div className="raw hard-lg relative bg-panel-2 p-5 sm:p-6">
            <AnimatePresence mode="wait">
              {/* idle: pick an operation to run */}
              {!live ? (
                <motion.div
                  key="picker"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                    Ready to run ({runnable.length})
                  </p>
                  {runnable.length === 0 ? (
                    <div className="raw-2 mt-3 bg-panel p-6 text-center">
                      <Play className="mx-auto mb-3 text-muted" size={30} />
                      <p className="font-display text-sm uppercase tracking-wide text-cream">
                        No caper is ready yet
                      </p>
                      <p className="mx-auto mt-2 max-w-xs font-mono text-[0.74rem] text-muted">
                        An operation needs at least two drafted steps before the Mastermind will run
                        it. Open a case and rally the crew.
                      </p>
                    </div>
                  ) : (
                    <ul className="scroll-thin mt-3 max-h-[320px] space-y-2 overflow-y-auto pr-1">
                      {runnable.map((op) => (
                        <li key={op.id}>
                          <div className="raw-2 flex items-center justify-between gap-3 bg-panel p-3">
                            <button
                              onClick={() => onPick(op)}
                              className="min-w-0 flex-1 text-left"
                              aria-label={`Inspect ${op.codename}`}
                            >
                              <p className="truncate font-display text-sm uppercase text-cream">
                                {op.codename}
                              </p>
                              <p className="font-mono text-[0.64rem] text-muted">
                                {op.steps.length} steps
                              </p>
                            </button>
                            <button
                              onClick={() => onRun(op)}
                              className="raw hard-sm inline-flex shrink-0 items-center gap-1.5 bg-alarm px-3 py-2 font-display text-[0.66rem] uppercase tracking-wider text-black transition-transform hover:-translate-y-0.5"
                            >
                              <Play size={13} /> Run
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="run"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted">
                        Running
                      </p>
                      <p className="font-display text-lg uppercase text-cream">
                        {target?.codename ?? 'Operation'}
                      </p>
                    </div>
                    {tx.phase === 'confirmed' || tx.phase === 'error' ? (
                      <button
                        onClick={onReset}
                        className="raw-2 inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[0.64rem] uppercase tracking-wider text-cream hover:text-caution"
                      >
                        <RotateCcw size={13} /> Clear
                      </button>
                    ) : null}
                  </div>

                  {/* leader draft peek */}
                  {draft && tx.phase !== 'confirmed' ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="manila-grain raw-2 hard-sm mt-4 p-4"
                    >
                      <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-[#7c1813]">
                        Mastermind draft, sealing under consensus
                      </p>
                      <div className="mt-2 flex items-end gap-4">
                        <VerdictStamp verdict={draft.verdict} big />
                        {typeof draft.odds === 'number' ? (
                          <span className="tabular font-display text-2xl" style={{ color: oddsColor(draft.odds) }}>
                            {draft.odds}%
                          </span>
                        ) : null}
                      </div>
                      {draft.narrative ? (
                        <p className="mt-2 font-mono text-[0.74rem] leading-snug text-[#2c2410]">
                          {draft.narrative}
                        </p>
                      ) : null}
                      <p className="mt-2 font-mono text-[0.58rem] text-[#7c6a3a]">
                        Provisional. Validators are re-running the whole job to confirm.
                      </p>
                    </motion.div>
                  ) : null}

                  {/* confirmed verdict */}
                  {tx.phase === 'confirmed' ? (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="raw hard mt-4 bg-panel p-5 text-center flash-confirm"
                      style={{ borderColor: verdictMeta(draft?.verdict ?? '').color }}
                    >
                      <VerdictStamp verdict={draft?.verdict ?? ''} big />
                      {typeof draft?.odds === 'number' ? (
                        <p className="tabular mt-3 font-display text-5xl" style={{ color: oddsColor(draft.odds) }}>
                          {draft.odds}%
                        </p>
                      ) : null}
                      <p className="font-mono text-[0.6rem] uppercase tracking-wider text-muted">
                        sealed under consensus
                      </p>
                      {draft?.narrative ? (
                        <p className="mx-auto mt-3 max-w-sm font-mono text-[0.78rem] leading-relaxed text-[#ccc4af]">
                          {draft.narrative}
                        </p>
                      ) : null}
                      {tx.hash ? (
                        <a
                          href={`${EXPLORER}/tx/${tx.hash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.66rem] uppercase tracking-wider text-caution hover:underline"
                        >
                          View on explorer <ExternalLink size={12} />
                        </a>
                      ) : null}
                    </motion.div>
                  ) : null}

                  {/* error */}
                  {tx.phase === 'error' ? (
                    <div className="raw hard mt-4 bg-panel p-4" style={{ borderColor: 'var(--alarm)' }}>
                      <p className="font-display text-sm uppercase tracking-wide text-alarm">
                        Run stalled
                      </p>
                      <p className="mt-2 font-mono text-[0.76rem] leading-relaxed text-muted">
                        {tx.error}
                      </p>
                      {target ? (
                        <button
                          onClick={() => onRun(target)}
                          className="raw hard-sm mt-3 bg-caution px-4 py-2 font-display text-[0.68rem] uppercase tracking-wider text-black"
                        >
                          Try the run again
                        </button>
                      ) : null}
                    </div>
                  ) : null}

                  {/* waiting state with no draft yet */}
                  {tx.phase !== 'confirmed' && tx.phase !== 'error' && !draft ? (
                    <div className="relative mt-4 overflow-hidden">
                      <div className="raw-2 bg-panel p-5 text-center">
                        <Cpu className="mx-auto mb-3 text-caution blink" size={30} />
                        <p className="font-display text-sm uppercase tracking-wide text-cream">
                          {tx.phase === 'wallet' ? 'Awaiting your signature' : 'Mastermind at the table'}
                        </p>
                        <p className="mx-auto mt-2 max-w-xs font-mono text-[0.74rem] text-muted">
                          {tx.phase === 'wallet'
                            ? 'Confirm the transaction in your wallet to send the plan.'
                            : 'Simulating the whole caper end to end. This can take a minute under consensus.'}
                        </p>
                        <div className="relative mt-4 h-1.5 w-full overflow-hidden bg-panel-2">
                          <div className="sweep absolute inset-y-0 w-1/3 bg-caution" />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {target ? (
                    <p className="mt-3 text-center font-mono text-[0.6rem] text-muted">
                      crew of record below the brief / founder {shortAddress(target.founder)}
                    </p>
                  ) : null}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
