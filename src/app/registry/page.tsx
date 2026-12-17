import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fecDataset, formatDate, formatUsd } from '@/lib/fec-data';
import { RegistryExplorer } from '@/components/RegistryExplorer';

export const revalidate = false;

export const metadata: Metadata = {
  title: '2026 U.S. Political Party Committee Registry (Official FEC Data)',
  description: `Search, filter, and download all ${fecDataset.summary.totalCommittees} active 2026 FEC-registered political party committees (Democratic, Republican, Libertarian, Working Families, Green, Reform, Forward, Independent) with real receipts, disbursements, cash on hand, and live OpenFEC PDF lookups.`,
  alternates: {
    canonical: 'https://partyup.org/registry',
  },
};

export default function RegistryPage() {
  const s = fecDataset.summary;
  const states = [...new Set(fecDataset.committees.map((c) => c.state).filter(Boolean) as string[])].sort();

  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">OFFICIAL PUBLIC RECORD · 2025–2026 ELECTION CYCLE</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            U.S. Political Party <span className="font-editorial italic font-semibold text-blue-400">Committee Registry</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Every federal political party committee (FEC types <strong>X</strong>, <strong>Y</strong>, and{' '}
            <strong>Z</strong>) active in the 2026 bulk master ({s.totalCommittees} committees,{' '}
            {formatUsd(s.totalReceipts, true)} total receipts through{' '}
            {formatDate(fecDataset.metadata.latestCoverageDate)}), paired with live queries against{' '}
            <code className="text-xs text-blue-200">api.open.fec.gov</code> across all 3,713+ historical and newly filed party committees.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Suspense fallback={<div className="p-8 border border-slate-200 bg-white font-mono text-xs">Loading registry…</div>}>
          <RegistryExplorer
            committees={fecDataset.committees}
            partyBreakdown={fecDataset.partyBreakdown}
            states={states}
          />
        </Suspense>
      </div>
    </main>
  );
}
