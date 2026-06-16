'use client';

import { Component, ReactNode } from 'react';
import { AlertOctagon, RefreshCw, ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

interface Props {
  children: ReactNode;
  onRetry?: () => void;
}
interface State {
  hasError: boolean;
}

// Hard boundary so a thrown render in the data sections never takes down the
// hero or the header; the board swaps to a recoverable error card instead.
export class DataErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  reset = () => {
    this.setState({ hasError: false });
    this.props.onRetry?.();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="raw hard-lg mx-auto max-w-xl bg-panel-2 p-8 text-center halftone">
        <AlertOctagon className="mx-auto mb-4 text-alarm" size={40} />
        <h3 className="font-display text-xl uppercase tracking-wide text-cream">
          The case board jammed
        </h3>
        <p className="mx-auto mt-3 max-w-sm font-mono text-sm text-muted">
          Something tripped while reading the wire. Pull the board again, or check the contract on
          the explorer.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={this.reset}
            className="raw hard-sm inline-flex items-center gap-2 bg-caution px-5 py-2.5 font-display text-xs uppercase tracking-wider text-black"
          >
            <RefreshCw size={14} /> Retry
          </button>
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            className="raw-2 inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-cream hover:text-caution"
          >
            <ExternalLink size={14} /> Explorer
          </a>
        </div>
      </div>
    );
  }
}
