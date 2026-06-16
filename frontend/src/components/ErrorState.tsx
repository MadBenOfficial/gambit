'use client';

import { AlertTriangle, RefreshCw, ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

interface Props {
  message: string;
  diagnostic?: boolean;
  onRetry: () => void;
}

export function ErrorState({ message, diagnostic, onRetry }: Props) {
  return (
    <div className="raw hard-lg mx-auto max-w-xl bg-panel-2 p-8 text-center halftone">
      <AlertTriangle className="mx-auto mb-4 text-alarm" size={38} />
      <h3 className="font-display text-xl uppercase tracking-wide text-cream">Wire down</h3>
      <p className="mx-auto mt-3 max-w-sm font-mono text-sm text-muted">{message}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={onRetry}
          className="raw hard-sm inline-flex items-center gap-2 bg-caution px-5 py-2.5 font-display text-xs uppercase tracking-wider text-black"
        >
          <RefreshCw size={14} /> Retry
        </button>
        {diagnostic ? (
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            className="raw-2 inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-cream hover:text-caution"
          >
            <ExternalLink size={14} /> Explorer
          </a>
        ) : null}
      </div>
    </div>
  );
}
