'use client';

import { Wallet, Power, Plug, AlertTriangle } from 'lucide-react';
import { WalletState } from '@/hooks/useWallet';
import { shortAddress, formatFigure } from '@/lib/format';
import { Copyable } from './Copyable';

interface Props {
  wallet: WalletState;
  operationCount: number;
}

export function FileTabHeader({ wallet, operationCount }: Props) {
  const { address, balance, onChain, connecting, hasProvider } = wallet;

  return (
    <header className="relative z-30 w-full">
      {/* manila file-tab top strip */}
      <div className="cork halftone-dark border-b-[3px] border-ink px-3 pt-3 sm:px-5">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-end gap-2 sm:gap-3">
          {/* left tab: classified case header */}
          <div className="manila-grain raw-2 hard-sm relative -mb-[3px] flex items-center gap-3 rounded-t-[4px] px-4 py-2.5">
            <div
              className="stamp-ink hidden text-[0.55rem] text-[#7c1813] sm:inline-block"
              style={{ color: '#7c1813' }}
            >
              Classified
            </div>
            <div className="leading-none">
              <p className="font-mono text-[0.55rem] uppercase tracking-[0.3em] text-[#5a4a22]">
                Case File
              </p>
              <h1 className="font-display text-2xl uppercase tracking-tight text-black sm:text-[1.7rem]">
                GAMBIT
              </h1>
            </div>
          </div>

          {/* center stamp: operations counter */}
          <div className="order-3 mb-1 hidden flex-1 items-center justify-center md:order-2 md:flex">
            <div className="stamp-ink stamp-rotate text-caution" style={{ color: 'var(--caution)' }}>
              <span className="tabular text-sm">
                {formatFigure(operationCount)} {operationCount === 1 ? 'Operation' : 'Operations'} on file
              </span>
            </div>
          </div>

          {/* right tab: clearance badge / wallet */}
          <div className="order-2 ml-auto -mb-[3px] md:order-3">
            {address ? (
              <div className="raw-2 hard-sm relative flex items-center gap-3 rounded-t-[4px] bg-panel-2 px-3 py-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-caution text-black">
                  <Wallet size={16} />
                </div>
                <div className="leading-tight">
                  <Copyable
                    value={address}
                    display={shortAddress(address)}
                    label="wallet address"
                    className="text-cream"
                  />
                  <p className="tabular font-mono text-[0.62rem] text-muted">
                    {balance ?? '...'} GEN
                  </p>
                </div>
                {!onChain ? (
                  <span
                    className="ml-1 inline-flex items-center gap-1 font-mono text-[0.58rem] uppercase text-alarm"
                    title="Wrong network"
                  >
                    <AlertTriangle size={12} /> off-net
                  </span>
                ) : (
                  <span className="ml-1 h-2 w-2 rounded-full bg-success" title="On Bradbury" />
                )}
                <button
                  onClick={wallet.disconnect}
                  aria-label="Disconnect wallet"
                  className="ml-1 text-muted hover:text-alarm"
                >
                  <Power size={16} />
                </button>
              </div>
            ) : (
              <button
                onClick={wallet.connect}
                disabled={connecting}
                className="raw-2 hard-sm flex items-center gap-2 rounded-t-[4px] bg-caution px-4 py-2.5 font-display text-xs uppercase tracking-wider text-black transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                <Plug size={15} />
                {connecting ? 'Clearing...' : hasProvider ? 'Get clearance' : 'Install wallet'}
              </button>
            )}
          </div>
        </div>
      </div>
      {wallet.error ? (
        <div className="bg-alarm px-4 py-1.5 text-center font-mono text-[0.72rem] text-black">
          {wallet.error}
        </div>
      ) : null}
    </header>
  );
}
