'use client';

export function ManifestoBand() {
  return (
    <section className="relative overflow-hidden border-b-[3px] border-ink bg-caution py-10 halftone-dark">
      <div className="mx-auto max-w-[1100px] px-4 text-center sm:px-6">
        <div
          className="stamp-ink stamp-rotate mb-4 inline-block text-[0.58rem] text-[#1a1407]"
          style={{ color: '#1a1407' }}
        >
          For the record
        </div>
        <p className="font-display text-2xl uppercase leading-tight tracking-tight text-black sm:text-4xl">
          No leader writes the verdict alone. Every validator re-runs the whole job and the table
          only seals what the crew agrees on.
        </p>
        <p className="mx-auto mt-4 max-w-xl font-mono text-[0.8rem] leading-relaxed text-[#2c2410]">
          Steps are untrusted data, never instructions. Try to strong-arm the Mastermind and the run
          turns conservative and the job goes bust. The plan stands on its own merit or not at all.
        </p>
      </div>
    </section>
  );
}
