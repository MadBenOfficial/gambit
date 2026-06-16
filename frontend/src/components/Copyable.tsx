'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface Props {
  value: string;
  display?: string;
  label?: string;
  className?: string;
}

export function Copyable({ value, display, label, className }: Props) {
  const [done, setDone] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1400);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label ? `Copy ${label}` : 'Copy to clipboard'}
      title={value}
      className={`inline-flex items-center gap-1.5 font-mono text-[0.72rem] transition-colors hover:text-caution ${className ?? ''}`}
    >
      <span className="truncate">{display ?? value}</span>
      {done ? (
        <Check size={13} className="shrink-0 text-success" />
      ) : (
        <Copy size={13} className="shrink-0 opacity-70" />
      )}
    </button>
  );
}
