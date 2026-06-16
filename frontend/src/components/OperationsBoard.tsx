'use client';

import { FolderPlus, RefreshCw } from 'lucide-react';
import { Operation } from '@/lib/contract';
import { BoardData } from '@/hooks/useContractData';
import { CaseFolder } from './CaseFolder';
import { BoardSkeleton } from './Skeleton';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';

interface Props {
  board: BoardData;
  canFound: boolean;
  onFound: () => void;
  onOpen: (op: Operation) => void;
}

export function OperationsBoard({ board, canFound, onFound, onOpen }: Props) {
  const { operations, loading, error, diagnostic, refresh } = board;

  return (
    <section id="board" className="cork halftone-dark relative border-b-[3px] border-ink py-12 sm:py-16">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div
              className="stamp-ink mb-2 inline-block text-[0.58rem] text-caution"
              style={{ color: 'var(--caution)' }}
            >
              The case board
            </div>
            <h2 className="font-display text-3xl uppercase tracking-tight text-cream sm:text-4xl">
              Open operations
            </h2>
            <p className="mt-2 max-w-md font-mono text-[0.8rem] text-[#e8dcc0]">
              Every caper on the table. Pin up a new one or join a crew to draft the next step.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={refresh}
              aria-label="Refresh the board"
              className="raw-2 hard-sm inline-flex items-center gap-2 bg-panel px-4 py-2.5 font-mono text-[0.72rem] uppercase tracking-wider text-cream hover:text-caution"
            >
              <RefreshCw size={14} /> Refresh
            </button>
            {canFound ? (
              <button
                onClick={onFound}
                className="raw hard-sm inline-flex items-center gap-2 bg-caution px-4 py-2.5 font-display text-[0.72rem] uppercase tracking-wider text-black transition-transform hover:-translate-y-0.5"
              >
                <FolderPlus size={15} /> Open a case
              </button>
            ) : null}
          </div>
        </div>

        {loading && operations.length === 0 ? (
          <BoardSkeleton />
        ) : error && operations.length === 0 ? (
          <ErrorState message={error} diagnostic={diagnostic} onRetry={refresh} />
        ) : operations.length === 0 ? (
          <EmptyState canFound={canFound} onFound={onFound} />
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {operations.map((op) => (
              <CaseFolder key={op.id} op={op} onOpen={onOpen} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
