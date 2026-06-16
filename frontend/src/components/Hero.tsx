'use client';

import { motion } from 'framer-motion';
import { ArrowDown, FolderPlus, Network } from 'lucide-react';
import { CorkboardCanvas } from './CorkboardCanvas';

interface Props {
  canFound: boolean;
  onFound: () => void;
  onConnect: () => void;
  stats: { operations: number; steps: number; runs: number };
}

const PINNED = [
  { tag: 'STEP 01', note: 'Slip in as the night cleaner', rot: -6, x: '4%', y: '12%' },
  { tag: 'STEP 02', note: 'Loop the vault camera feed', rot: 5, x: '58%', y: '6%' },
  { tag: 'STEP 03', note: 'Crack the deposit drawer', rot: -3, x: '30%', y: '46%' },
  { tag: 'VERDICT', note: 'Mastermind runs it whole', rot: 7, x: '70%', y: '52%' },
];

export function Hero({ canFound, onFound, onConnect, stats }: Props) {
  return (
    <section className="relative overflow-hidden border-b-[3px] border-ink bg-ink" aria-label="GAMBIT briefing">
      <CorkboardCanvas />
      <div className="halftone-dark pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
        {/* left: rubber-stamped headline + inline brief + CTA */}
        <div className="relative">
          <div
            className="stamp-ink mb-5 inline-block text-[0.62rem] text-caution"
            style={{ color: 'var(--caution)' }}
          >
            Collaborative heist-planning table
          </div>

          <h2 className="relative font-display text-[2.7rem] uppercase leading-[0.92] tracking-tight text-cream sm:text-6xl lg:text-[4.4rem]">
            Plan the
            <br />
            <span className="relative inline-block">
              <span className="relative z-10">perfect</span>
            </span>{' '}
            caper
            <br />
            <span className="text-caution">together.</span>
            <span
              className="stamp-ink stamp-rotate absolute -right-2 top-2 hidden text-base text-alarm sm:inline-block lg:-right-6 lg:top-6 lg:text-xl"
              style={{ color: 'var(--alarm)' }}
            >
              One run, no edits
            </span>
          </h2>

          <p className="mt-6 max-w-lg font-mono text-sm leading-relaxed text-muted sm:text-[0.95rem]">
            Many operatives co-author <span className="text-cream">one ordered multi-step plan</span>.
            Then an on-chain AI <span className="text-caution">Mastermind</span> simulates the whole
            job end to end in a single run and rules whether it pulls off, the odds, and the exact
            step where it falls apart. It judges the composition as a whole, not each step alone.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {canFound ? (
              <button
                onClick={onFound}
                className="raw hard inline-flex items-center gap-2 bg-caution px-6 py-3 font-display text-sm uppercase tracking-wider text-black transition-transform hover:-translate-y-0.5"
              >
                <FolderPlus size={18} /> Open a case
              </button>
            ) : (
              <button
                onClick={onConnect}
                className="raw hard inline-flex items-center gap-2 bg-caution px-6 py-3 font-display text-sm uppercase tracking-wider text-black transition-transform hover:-translate-y-0.5"
              >
                <Network size={18} /> Get clearance to play
              </button>
            )}
            <a
              href="#board"
              className="raw-cream inline-flex items-center gap-2 px-5 py-3 font-mono text-xs uppercase tracking-wider text-cream transition-colors hover:text-caution"
            >
              <ArrowDown size={15} /> The board
            </a>
          </div>

          <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-3">
            {[
              { k: 'Operations', v: stats.operations },
              { k: 'Steps drafted', v: stats.steps },
              { k: 'Jobs run', v: stats.runs },
            ].map((s) => (
              <div key={s.k}>
                <dd className="tabular font-display text-3xl text-cream">{s.v}</dd>
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                  {s.k}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        {/* right: tilted corkboard collage of pinned index cards + red string */}
        <div className="relative min-h-[300px]" aria-hidden="true">
          <div className="cork raw hard-lg absolute inset-0 rotate-[1.4deg] overflow-hidden">
            <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
              <line x1="14%" y1="26%" x2="64%" y2="20%" stroke="var(--string)" strokeWidth="2" opacity="0.7" />
              <line x1="64%" y1="20%" x2="40%" y2="58%" stroke="var(--string)" strokeWidth="2" opacity="0.7" />
              <line x1="40%" y1="58%" x2="78%" y2="64%" stroke="var(--string)" strokeWidth="2" opacity="0.7" />
            </svg>
            {PINNED.map((c, i) => (
              <motion.div
                key={c.tag}
                initial={{ opacity: 0, y: 18, rotate: 0 }}
                animate={{ opacity: 1, y: 0, rotate: c.rot }}
                transition={{ delay: 0.15 + i * 0.12, type: 'spring', stiffness: 220, damping: 18 }}
                className="manila-grain pin raw-2 hard-sm absolute w-[44%] max-w-[180px] px-3 pb-3 pt-5"
                style={{ left: c.x, top: c.y }}
              >
                <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-[#7c1813]">
                  {c.tag}
                </p>
                <p className="mt-1 font-display text-[0.82rem] uppercase leading-tight text-black">
                  {c.note}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
