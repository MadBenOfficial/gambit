'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CONTRACT_LIVE,
  fetchOperation,
  fetchOperations,
  fetchStats,
  Operation,
  Stats,
} from '@/lib/contract';

const POLL_MS = 90_000;

interface Classified {
  message: string;
  diagnostic: boolean;
}

function classifyError(e: unknown): Classified {
  const msg = String(e);
  if (/contract not found|execution reverted|no contract/i.test(msg)) {
    return {
      message: 'No contract is wired at the configured address on Bradbury yet.',
      diagnostic: true,
    };
  }
  if (/rate limit|429|too many/i.test(msg)) {
    return { message: 'The wire is throttling reads. Retrying shortly.', diagnostic: false };
  }
  return {
    message: 'The case board is unreachable. Check your connection and retry.',
    diagnostic: false,
  };
}

// ---- board data ----------------------------------------------------------

export interface BoardData {
  operations: Operation[];
  stats: Stats;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

function deriveStats(ops: Operation[], fallback: Stats | null): Stats {
  // Prefer the on-chain counters; otherwise derive client-side from the page.
  if (fallback) return fallback;
  let steps = 0;
  let runs = 0;
  for (const op of ops) {
    steps += op.steps.length;
    if (op.status === 'RUN') runs += 1;
  }
  return { operations: ops.length, steps, runs };
}

export function useBoardData(): BoardData {
  const [operations, setOperations] = useState<Operation[]>([]);
  const [rawStats, setRawStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (!CONTRACT_LIVE) {
      if (!alive.current) return;
      setOperations([]);
      setRawStats({ operations: 0, steps: 0, runs: 0 });
      setError(null);
      setDiagnostic(false);
      setLoading(false);
      return;
    }
    try {
      const [ops, st] = await Promise.all([fetchOperations(0), fetchStats()]);
      if (!alive.current) return;
      setOperations(ops);
      setRawStats(st);
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    load();
    const id = setInterval(() => {
      if (busy.current) return; // pause polling entirely while a tx is in flight
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(id);
    };
  }, [load]);

  const stats = useMemo(() => deriveStats(operations, rawStats), [operations, rawStats]);

  return { operations, stats, loading, error, diagnostic, refresh, setBusy };
}

// ---- selected operation data ---------------------------------------------

export interface OpData {
  operation: Operation | null;
  loading: boolean;
  error: string | null;
  diagnostic: boolean;
  refresh: () => Promise<void>;
  setBusy: (busy: boolean) => void;
}

export function useOperationData(id: string | null, seed?: Operation | null): OpData {
  const [operation, setOperation] = useState<Operation | null>(seed ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diagnostic, setDiagnostic] = useState(false);

  const alive = useRef(true);
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (!id || !CONTRACT_LIVE) {
      if (alive.current) setLoading(false);
      return;
    }
    try {
      const op = await fetchOperation(id);
      if (!alive.current) return;
      setOperation(op);
      setError(null);
      setDiagnostic(false);
    } catch (e) {
      if (!alive.current) return;
      const c = classifyError(e);
      setError(c.message);
      setDiagnostic(c.diagnostic);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [id]);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const setBusy = useCallback((b: boolean) => {
    busy.current = b;
  }, []);

  useEffect(() => {
    alive.current = true;
    setLoading(true);
    load();
    const intervalId = setInterval(() => {
      if (busy.current) return;
      load();
    }, POLL_MS);
    return () => {
      alive.current = false;
      clearInterval(intervalId);
    };
  }, [load]);

  return { operation, loading, error, diagnostic, refresh, setBusy };
}
