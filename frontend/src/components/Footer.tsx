'use client';

import { ExternalLink } from 'lucide-react';
import { CONTRACT_ADDRESS, CONTRACT_LIVE, EXPLORER, FAUCET } from '@/lib/contract';
import { Copyable } from './Copyable';
import { shortAddress } from '@/lib/format';

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink">
      {/* oversized brutalist wordmark end-cap */}
      <div className="relative border-b-[3px] border-ink px-2">
        <h2
          aria-hidden="true"
          className="select-none text-center font-display uppercase leading-[0.8] tracking-tighter text-panel-2"
          style={{ fontSize: 'clamp(4rem, 22vw, 17rem)' }}
        >
          GAMBIT
        </h2>
      </div>

      {/* contract coordinates as ONE inline rubber-stamp line */}
      <div className="halftone-dark px-4 py-6 sm:px-6">
        <p className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center font-mono text-[0.72rem] uppercase tracking-wider text-muted">
          <span className="text-caution">GAMBIT</span>
          <span aria-hidden="true">/</span>
          <span>GenLayer Bradbury Testnet</span>
          <span aria-hidden="true">/</span>
          {CONTRACT_LIVE ? (
            <>
              <span className="inline-flex items-center gap-1">
                contract
                <Copyable
                  value={CONTRACT_ADDRESS}
                  display={shortAddress(CONTRACT_ADDRESS, 5)}
                  label="contract address"
                  className="text-cream"
                />
              </span>
              <span aria-hidden="true">/</span>
              <a
                href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-caution"
              >
                explorer <ExternalLink size={12} />
              </a>
            </>
          ) : (
            <span className="text-alarm">contract pending deployment</span>
          )}
          <span aria-hidden="true">/</span>
          <a
            href={FAUCET}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-caution"
          >
            faucet <ExternalLink size={12} />
          </a>
        </p>
      </div>
    </footer>
  );
}
