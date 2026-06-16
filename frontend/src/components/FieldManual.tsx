'use client';

import { FolderPlus, PenLine, Cpu, ScrollText } from 'lucide-react';

const STEPS = [
  {
    Icon: FolderPlus,
    tag: 'Article I',
    title: 'Open the case',
    body: 'A founder names the score and pins a one-paragraph brief. The case lands on the board, open for the crew.',
  },
  {
    Icon: PenLine,
    tag: 'Article II',
    title: 'Co-author the plan',
    body: 'Operatives add ordered steps, up to twelve. Every step builds on the last. The order is the plan.',
  },
  {
    Icon: Cpu,
    tag: 'Article III',
    title: 'Run the whole job',
    body: 'The AI Mastermind simulates the entire caper end to end in one run, judging the composition as a whole under validator consensus.',
  },
  {
    Icon: ScrollText,
    tag: 'Article IV',
    title: 'Read the after-action',
    body: 'It seals a verdict, the odds, and the exact step where the plan breaks. The ruling is on chain for anyone to audit.',
  },
];

export function FieldManual() {
  return (
    <section id="manual" className="relative border-b-[3px] border-ink bg-panel py-14 halftone sm:py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <div
            className="stamp-ink stamp-rotate mb-3 inline-block text-[0.58rem] text-stamp"
            style={{ color: 'var(--stamp)' }}
          >
            Field manual
          </div>
          <h2 className="font-display text-3xl uppercase tracking-tight text-cream sm:text-5xl">
            How the job works
          </h2>
          <p className="mt-3 font-mono text-sm text-muted">
            Four articles, start to seal. No off-chain hand-waving. The plan is co-authored in the
            open and the ruling is settled by consensus.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ Icon, tag, title, body }, i) => (
            <div
              key={tag}
              className="raw hard relative bg-panel-2 p-5"
              style={{ transform: `rotate(${i % 2 === 0 ? -0.6 : 0.6}deg)` }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center bg-caution text-black">
                  <Icon size={20} />
                </span>
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-muted">
                  {tag}
                </span>
              </div>
              <h3 className="font-display text-lg uppercase leading-tight text-cream">{title}</h3>
              <p className="mt-2 font-mono text-[0.78rem] leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
