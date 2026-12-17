import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BadgeCheck, CircleDashed } from 'lucide-react';
import { fecDataset } from '@/lib/fec-data';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Connection Map & Honest Architecture Boundaries',
  description:
    'Transparent matrix separating live FEC data connections, official government handoffs, local organizer tools, and unbuilt future integrations on PARTYUP.ORG.',
  alternates: {
    canonical: 'https://partyup.org/blueprint',
  },
};

export default function BlueprintPage() {
  const layers = [
    {
      num: '01',
      status: 'CONNECTED NOW',
      connected: true,
      title: '2026 FEC Bulk Party Master & Financials',
      desc: `All ${fecDataset.summary.totalCommittees} active 2025–2026 federal party committees (cm26.zip + webk26.zip) compiled with open CSV & JSON exports.`,
    },
    {
      num: '02',
      status: 'CONNECTED NOW',
      connected: true,
      title: 'Live OpenFEC Search & Filed PDF Reader',
      desc: 'Real-time server-side search across 3,713+ FEC party committees and direct clickable official filed PDFs via api.open.fec.gov.',
    },
    {
      num: '03',
      status: 'CONNECTED NOW',
      connected: true,
      title: '56-Jurisdiction Official Agency Directory',
      desc: 'All 50 states, DC, and 5 territories mapped to named disclosure offices (FEC Directory) and official election portals (EAC).',
    },
    {
      num: '04',
      status: 'CONNECTED NOW',
      connected: true,
      title: 'Statutory Tools & Local-First Workspace',
      desc: '2025–2026 FEC contribution screener, Form 1 / IRS 527 planner, ballot-access petition math, bylaws drafter, .ics deadlines, and local ledger.',
    },
    {
      num: '05',
      status: 'OFFICIAL HANDOFF',
      connected: true,
      title: 'Government Filing Portals',
      desc: 'Explicit handoff to FECFile+, IRS.gov (EIN / Form 8871), and state Secretary of State portals with authorized officer credentials.',
    },
    {
      num: '06',
      status: 'NOT CONNECTED',
      connected: false,
      title: 'Direct Government Transmission & State APIs',
      desc: 'No false promise: PartyUp does not transmit Form 1, Form 3X, IRS notices, or state ballot petitions directly, and does not yet ingest live state-level party accounts.',
    },
  ];

  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">CONNECTION MAP &amp; BOUNDARY AUDIT</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            REAL FIRST. EVERYTHING ELSE{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              EARNS ITS WAY IN.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            PartyUp explicitly separates a live government data connection, a local organizer draft,
            an official authority handoff, and an unbuilt integration. Those labels are never mixed.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="border border-[#0b1220] bg-white divide-y divide-slate-200">
          {layers.map((item) => (
            <article key={item.num} className="p-6 flex items-start gap-5">
              <span className="font-mono text-xs text-slate-400 pt-1">{item.num}</span>
              <div className="flex-1 space-y-1">
                <span
                  className={`inline-block px-2 py-0.5 text-[10px] font-mono font-bold uppercase border ${
                    item.connected
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-slate-100 text-slate-600 border-slate-300'
                  }`}
                >
                  {item.status}
                </span>
                <h2 className="text-lg font-bold text-[#0b1220]">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
              {item.connected ? (
                <BadgeCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-1" />
              ) : (
                <CircleDashed className="w-5 h-5 text-slate-400 shrink-0 mt-1" />
              )}
            </article>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/workspace"
            className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-5 py-3 text-xs font-mono font-bold uppercase"
          >
            <span>Open Party Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/sources"
            className="inline-flex items-center gap-2 border border-[#0b1220] bg-white px-5 py-3 text-xs font-mono font-bold uppercase"
          >
            <span>Inspect Official Sources</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
