'use client';

import { OpStatus, Verdict } from '@/lib/contract';
import { STATUS_META, verdictMeta } from '@/lib/format';

export function StatusStamp({ status, className }: { status: OpStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`stamp-ink inline-block text-[0.6rem] ${className ?? ''}`}
      style={{ color: meta.color }}
    >
      {meta.label}
    </span>
  );
}

export function VerdictStamp({
  verdict,
  className,
  big,
}: {
  verdict: Verdict;
  className?: string;
  big?: boolean;
}) {
  const meta = verdictMeta(verdict);
  return (
    <span
      className={`stamp-ink stamp-rotate inline-block ${big ? 'text-base' : 'text-[0.62rem]'} ${className ?? ''}`}
      style={{ color: meta.color }}
    >
      {meta.label}
    </span>
  );
}
