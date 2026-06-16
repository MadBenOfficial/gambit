'use client';

import { motion } from 'framer-motion';
import { Layers, Percent } from 'lucide-react';
import { Operation } from '@/lib/contract';
import { tiltFor, oddsColor } from '@/lib/format';
import { StatusStamp, VerdictStamp } from './Stamp';

interface Props {
  op: Operation;
  onOpen: (op: Operation) => void;
}

export function CaseFolder({ op, onOpen }: Props) {
  const tilt = tiltFor(op.id, 3.2);
  const caseNo = String(op.created + 1).padStart(3, '0');

  return (
    <motion.button
      type="button"
      onClick={() => onOpen(op)}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -6, rotate: 0, transition: { duration: 0.18 } }}
      style={{ rotate: `${tilt}deg` }}
      aria-label={`Open case ${caseNo}: ${op.codename}`}
      className="manila-grain raw hard group relative block w-full overflow-hidden p-0 text-left"
    >
      {/* folder tab */}
      <div className="flex items-center justify-between border-b-[3px] border-ink bg-[#cdb677] px-4 py-2">
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-[#5a4a22]">
          Case {caseNo}
        </span>
        {op.status === 'RUN' ? (
          <VerdictStamp verdict={op.verdict} />
        ) : (
          <StatusStamp status={op.status} />
        )}
      </div>

      <div className="p-4">
        <h3 className="font-display text-xl uppercase leading-tight text-black line-clamp-2">
          {op.codename}
        </h3>
        <p className="mt-2 font-mono text-[0.78rem] leading-snug text-[#3a2f12] line-clamp-3">
          {op.brief}
        </p>

        <div className="mt-4 flex items-center justify-between border-t-2 border-dashed border-[#9a8048] pt-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.72rem] text-[#5a4a22]">
            <Layers size={14} />
            <span className="tabular">{op.steps.length}</span>
            {op.steps.length === 1 ? 'step' : 'steps'}
          </span>
          {op.status === 'RUN' ? (
            <span
              className="inline-flex items-center gap-1 font-mono text-[0.78rem] font-bold"
              style={{ color: oddsColor(op.odds) }}
            >
              <span className="tabular">{op.odds}</span>
              <Percent size={12} />
            </span>
          ) : (
            <span className="font-mono text-[0.66rem] uppercase tracking-wider text-[#7c1813]">
              Awaiting run
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}
