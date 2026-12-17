import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fecDataset } from '@/lib/fec-data';
import { CompareCommitteesClient } from '@/components/CompareCommitteesClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Compare 2026 U.S. Political Party Committees Side-by-Side (FEC Data)',
  description:
    'Compare up to 4 active 2026 FEC-registered political party committees side-by-side: total receipts, individual contributions, affiliate transfers, disbursements, cash on hand, debts, and coordinated expenditures.',
  alternates: {
    canonical: 'https://partyup.org/compare',
  },
};

export default function ComparePage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">EMPIRICAL BENCHMARKING · 2026 FEC BULK DATA</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Compare Party Committees{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              Side-by-Side
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Benchmark any 2 to 4 active federal political party committees across all {fecDataset.summary.totalCommittees} official
            2026 FEC filings — see real receipts, cash reserves, debts, and spending structures with
            shareable comparison URLs.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Suspense fallback={<div className="p-8 border bg-white font-mono text-xs">Loading comparator…</div>}>
          <CompareCommitteesClient committees={fecDataset.committees} />
        </Suspense>
      </div>
    </main>
  );
}
