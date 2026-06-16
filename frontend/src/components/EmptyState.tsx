'use client';

import { FolderOpen } from 'lucide-react';

interface Props {
  onFound?: () => void;
  canFound: boolean;
}

export function EmptyState({ onFound, canFound }: Props) {
  return (
    <div className="raw hard-lg relative mx-auto max-w-xl bg-panel-2 p-8 text-center halftone">
      <div
        className="stamp-ink stamp-rotate mx-auto mb-5 inline-block text-alarm"
        style={{ color: 'var(--alarm)' }}
      >
        <span className="text-sm">No Open Files</span>
      </div>
      <FolderOpen className="mx-auto mb-4 text-muted" size={40} />
      <h3 className="font-display text-2xl uppercase tracking-wide text-cream">
        The board is bare
      </h3>
      <p className="mx-auto mt-3 max-w-sm font-mono text-sm leading-relaxed text-muted">
        No capers pinned up yet. Crack open the first case file, name the score, and rally a crew to
        co-author the plan. The Mastermind is waiting to run it.
      </p>
      {canFound ? (
        <button
          onClick={onFound}
          className="raw hard-sm mt-6 bg-caution px-6 py-3 font-display text-xs uppercase tracking-wider text-black transition-transform hover:-translate-y-0.5"
        >
          Open the first case
        </button>
      ) : (
        <p className="mt-6 font-mono text-xs uppercase tracking-wider text-caution">
          Connect a wallet to open a case
        </p>
      )}
    </div>
  );
}
