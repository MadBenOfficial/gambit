import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// Live GAMBIT contract on GenLayer Bradbury Testnet.
// The parent wires the real address after deployment.
export const CONTRACT_ADDRESS =
  '0xf58Cec687FFA0332016daFdfA545936A0FF5AcD4' as const;
export const DEPLOY_TX = '0xc9497c6c87201ecaf5e0756409aa5d930bfcf1c3357982e7648e6212801ef412' as const;
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

const ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

export const CONTRACT_LIVE =
  CONTRACT_ADDRESS !== '0x0000000000000000000000000000000000000000';

// ---- char limits mirrored from the contract -----------------------------

export const LIMITS = {
  codename: { min: 3, max: 60 },
  brief: { min: 10, max: 400 },
  step: { min: 5, max: 300 },
} as const;

export const MAX_STEPS = 12;
export const MIN_STEPS_TO_RUN = 2;

// ---- shapes returned by the contract views -------------------------------

export type Verdict = 'SUCCESS' | 'PARTIAL' | 'FAILURE' | '';
export type OpStatus = 'OPEN' | 'RUN';

export interface Step {
  author_hex: string;
  text: string;
}

export interface Operation {
  id: string;
  codename: string;
  brief: string;
  founder: string;
  status: OpStatus;
  steps: Step[];
  verdict: Verdict;
  odds: number;
  breakpoint: number;
  narrative: string;
  created: number;
}

export interface Stats {
  operations: number;
  steps: number;
  runs: number;
}

// ---- resilient reads -----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      // backoff: 2.5s, 5s, 10s, 20s
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

function num(v: unknown): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'bigint') return Number(v);
  const n = Number(String(v ?? '0'));
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown): string {
  return String(v ?? '');
}

function asStatus(v: unknown): OpStatus {
  return str(v).toUpperCase() === 'RUN' ? 'RUN' : 'OPEN';
}

function asVerdict(v: unknown): Verdict {
  const s = str(v).toUpperCase();
  return s === 'SUCCESS' || s === 'PARTIAL' || s === 'FAILURE' ? s : '';
}

function asStep(raw: unknown): Step {
  const r = toRecord<Record<string, unknown>>(raw);
  return { author_hex: str(r.author_hex), text: str(r.text) };
}

function asOperation(raw: unknown): Operation {
  const r = toRecord<Record<string, unknown>>(raw);
  const stepsRaw = normalize(r.steps);
  const steps = Array.isArray(stepsRaw) ? stepsRaw.map(asStep) : [];
  return {
    id: str(r.id),
    codename: str(r.codename),
    brief: str(r.brief),
    founder: str(r.founder),
    status: asStatus(r.status),
    steps,
    verdict: asVerdict(r.verdict),
    odds: num(r.odds),
    breakpoint: r.breakpoint === undefined ? -1 : num(r.breakpoint),
    narrative: str(r.narrative),
    created: num(r.created),
  };
}

export async function fetchOperations(start = 0): Promise<Operation[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_operations', args: [start] }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map(asOperation);
}

export async function fetchOperation(id: string): Promise<Operation> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_operation', args: [id] }),
  );
  return asOperation(normalize(raw));
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({ address: ADDRESS, functionName: 'get_stats', args: [] }),
  );
  const r = toRecord<Record<string, unknown>>(normalize(raw));
  return {
    operations: num(r.operations),
    steps: num(r.steps),
    runs: num(r.runs),
  };
}

// ---- writes --------------------------------------------------------------

export function foundOperation(client: WalletClient, codename: string, brief: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'found_operation',
    args: [codename, brief],
    value: 0n,
  });
}

export function addStep(client: WalletClient, opId: string, text: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'add_step',
    args: [opId, text],
    value: 0n,
  });
}

export function runOperation(client: WalletClient, opId: string) {
  return client.writeContract({
    address: ADDRESS,
    functionName: 'run',
    args: [opId],
    value: 0n,
  });
}

// ---- transaction polling -------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  verdict: Verdict;
  odds?: number;
  breakpoint?: number;
  narrative?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i)) as Record<string, unknown>;
        if (obj && typeof obj === 'object' && 'verdict' in obj) {
          return {
            verdict: asVerdict(obj.verdict),
            odds: obj.odds !== undefined ? num(obj.odds) : undefined,
            breakpoint: obj.breakpoint !== undefined ? num(obj.breakpoint) : undefined,
            narrative: obj.narrative !== undefined ? str(obj.narrative) : undefined,
          };
        }
      } catch {
        /* keep scanning toward the start for a parseable object */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
