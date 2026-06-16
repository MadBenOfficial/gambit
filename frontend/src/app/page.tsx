'use client';

import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

import { useWallet } from '@/hooks/useWallet';
import { useBoardData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import {
  addStep,
  foundOperation,
  Operation,
  runOperation,
  MIN_STEPS_TO_RUN,
} from '@/lib/contract';

import { ToastProvider, useToast } from '@/components/Toast';
import { FileTabHeader } from '@/components/FileTabHeader';
import { Hero } from '@/components/Hero';
import { OperationsBoard } from '@/components/OperationsBoard';
import { FieldManual } from '@/components/FieldManual';
import { SimulationTheater } from '@/components/SimulationTheater';
import { ManifestoBand } from '@/components/ManifestoBand';
import { Footer } from '@/components/Footer';
import { FoundOperationModal } from '@/components/FoundOperationModal';
import { OperationDrawer } from '@/components/OperationDrawer';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DataErrorBoundary } from '@/components/DataErrorBoundary';

const TX_NOTE =
  'This submits a transaction on Bradbury Testnet. Network fees apply. Continue?';

interface Pending {
  title: string;
  body: string;
  run: () => void;
}

function GambitApp() {
  const toast = useToast();
  const wallet = useWallet();
  const board = useBoardData();

  const writeTx = useTransaction();
  const runTx = useTransaction();

  const [foundOpen, setFoundOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [runTargetId, setRunTargetId] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const writeBusy =
    writeTx.state.phase === 'wallet' ||
    writeTx.state.phase === 'submitted' ||
    writeTx.state.phase === 'consensus';

  const canFound = !!wallet.address;

  const selectedOp = useMemo(
    () => board.operations.find((o) => o.id === selectedId) ?? null,
    [board.operations, selectedId],
  );
  const runTarget = useMemo(
    () => board.operations.find((o) => o.id === runTargetId) ?? null,
    [board.operations, runTargetId],
  );
  const runnable = useMemo(
    () => board.operations.filter((o) => o.status === 'OPEN' && o.steps.length >= MIN_STEPS_TO_RUN),
    [board.operations],
  );

  const requireWallet = useCallback((): `0x${string}` | null => {
    if (!wallet.address) {
      toast.push({ kind: 'info', title: 'Connect a wallet', body: 'Get clearance before sending a transaction.' });
      return null;
    }
    return wallet.address;
  }, [wallet.address, toast]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ---- found ----
  const submitFound = useCallback(
    (codename: string, brief: string) => {
      const acct = requireWallet();
      if (!acct) return;
      setPending({
        title: 'File this case',
        body: TX_NOTE,
        run: () => {
          setPending(null);
          writeTx.run({
            account: acct,
            send: (c) => foundOperation(c, codename, brief),
            onBusy: board.setBusy,
            onConfirmed: () => {
              toast.push({ kind: 'success', title: 'Case filed', body: `${codename} is on the board.` });
              setFoundOpen(false);
              board.refresh();
            },
          });
        },
      });
    },
    [requireWallet, writeTx, board, toast],
  );

  // ---- add step ----
  const submitStep = useCallback(
    (opId: string, text: string) => {
      const acct = requireWallet();
      if (!acct) return;
      setPending({
        title: 'Pin this step',
        body: TX_NOTE,
        run: () => {
          setPending(null);
          writeTx.run({
            account: acct,
            send: (c) => addStep(c, opId, text),
            onBusy: board.setBusy,
            onConfirmed: () => {
              toast.push({ kind: 'success', title: 'Step pinned', body: 'The plan just grew by one.' });
              board.refresh();
            },
          });
        },
      });
    },
    [requireWallet, writeTx, board, toast],
  );

  // ---- run ----
  const submitRun = useCallback(
    (op: Operation) => {
      const acct = requireWallet();
      if (!acct) return;
      setPending({
        title: `Run ${op.codename}`,
        body: `${TX_NOTE} The Mastermind will simulate the whole plan under consensus and lock the operation.`,
        run: () => {
          setPending(null);
          setSelectedId(null);
          setRunTargetId(op.id);
          runTx.reset();
          scrollTo('run');
          runTx.run({
            account: acct,
            send: (c) => runOperation(c, op.id),
            onBusy: board.setBusy,
            onConfirmed: (_s, draft) => {
              toast.push({
                kind: draft?.verdict === 'FAILURE' ? 'error' : 'success',
                title: 'Job run',
                body: draft?.verdict ? `Verdict: ${draft.verdict}` : 'The ruling is sealed.',
              });
              board.refresh();
            },
          });
        },
      });
    },
    [requireWallet, runTx, board, toast],
  );

  return (
    <main className="min-h-screen bg-ink">
      <FileTabHeader wallet={wallet} operationCount={board.stats.operations} />

      <Hero
        canFound={canFound}
        onFound={() => (canFound ? setFoundOpen(true) : wallet.connect())}
        onConnect={wallet.connect}
        stats={board.stats}
      />

      <DataErrorBoundary onRetry={board.refresh}>
        <OperationsBoard
          board={board}
          canFound={canFound}
          onFound={() => (canFound ? setFoundOpen(true) : wallet.connect())}
          onOpen={(op) => setSelectedId(op.id)}
        />
      </DataErrorBoundary>

      <FieldManual />

      <SimulationTheater
        runnable={runnable}
        target={runTarget}
        tx={runTx.state}
        onPick={(op) => setSelectedId(op.id)}
        onRun={submitRun}
        onReset={() => {
          runTx.reset();
          setRunTargetId(null);
        }}
      />

      <ManifestoBand />
      <Footer />

      <FoundOperationModal
        open={foundOpen}
        busy={writeBusy}
        onClose={() => setFoundOpen(false)}
        onSubmit={submitFound}
      />

      <OperationDrawer
        op={selectedOp}
        wallet={wallet.address}
        busyStep={writeBusy}
        onClose={() => setSelectedId(null)}
        onAddStep={submitStep}
        onRun={submitRun}
      />

      <ConfirmDialog
        open={!!pending}
        title={pending?.title ?? ''}
        body={pending?.body ?? ''}
        confirmLabel="Sign and send"
        onConfirm={() => pending?.run()}
        onCancel={() => setPending(null)}
      />

      {/* pending chip */}
      <AnimatePresence>
        {writeBusy ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="raw hard-sm fixed bottom-4 left-4 z-[75] inline-flex items-center gap-2 bg-caution px-4 py-2.5 font-mono text-[0.72rem] uppercase tracking-wider text-black"
          >
            <Loader2 size={15} className="animate-spin" />
            {writeTx.state.liveStatus || 'Submitting'}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <GambitApp />
    </ToastProvider>
  );
}
