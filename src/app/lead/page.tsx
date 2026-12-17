import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Landmark, ShieldCheck, Wrench } from 'lucide-react';
import { fecDataset, jurisdictionDataset } from '@/lib/fec-data';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Lead & Steward PARTYUP.ORG — Civic Infrastructure Ownership',
  description:
    'Step in as the dedicated engineering or civic-operations leader for PARTYUP.ORG — live domain, 2026 FEC party registry, 56-jurisdiction authority network, and nonpartisan public tooling.',
  alternates: {
    canonical: 'https://partyup.org/lead',
  },
};

export default function LeadPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-5">
          <p className="eyebrow text-emerald-300">CIVIC INFRASTRUCTURE STEWARDSHIP · OPEN LEADERSHIP</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Steward{' '}
            <span className="font-editorial italic font-semibold text-blue-400">PARTYUP.ORG</span>
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            American political party infrastructure has a 240-to-1 resource gap between incumbent
            duopoly committees and emerging civic movements. PartyUp.org is live public
            infrastructure built to close the compliance, filing, and operational gap — and it is
            open for a dedicated builder-steward to own and scale.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="https://rsio.org/vision#join"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.1em]"
            >
              <span>Apply to Lead via RSIO</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <a
              href="https://persist.org/apply-to-cofoundathon"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 text-white px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.1em]"
            >
              <span>Apply via Persist Cofoundathon</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="border border-[#0b1220] bg-white p-5 space-y-2">
            <Landmark className="w-5 h-5 text-[#1d4ed8]" />
            <h2 className="text-base font-bold text-[#0b1220]">Live Verified Foundation</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Live production domain (<strong>partyup.org</strong>), {fecDataset.summary.totalCommittees}{' '}
              indexed 2026 FEC party committees, live OpenFEC PDF lookups, and all{' '}
              {jurisdictionDataset.jurisdictions.length} U.S. election authorities already shipped.
            </p>
          </article>

          <article className="border border-[#0b1220] bg-white p-5 space-y-2">
            <Wrench className="w-5 h-5 text-[#1d4ed8]" />
            <h2 className="text-base font-bold text-[#0b1220]">High-Leverage Next Milestones</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Build state-by-state campaign finance transaction adapters, official FECFile+ export
              formatters, real ballot-access statute trackers, and verified party-coalition compacts.
            </p>
          </article>

          <article className="border border-[#0b1220] bg-white p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            <h2 className="text-base font-bold text-[#0b1220]">Nonpartisan Civic Standard</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Strict adherence to verifiable public records, zero fake completion, zero ideology
              capture, and zero dark-pattern monetization.
            </p>
          </article>
        </section>

        <section className="border border-[#0b1220] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="eyebrow text-[#1d4ed8]">WHO SHOULD APPLY</p>
            <p className="text-sm text-slate-700 mt-1 max-w-2xl">
              Civic-tech engineers, election-law practitioners, open-data builders, or campaign
              operations veterans who want a live domain, existing federal/state data pipeline, and
              full operational ownership.
            </p>
          </div>
          <Link
            href="/blueprint"
            className="inline-flex items-center gap-1.5 border border-[#0b1220] px-4 py-2.5 text-xs font-mono font-bold uppercase shrink-0"
          >
            <span>Inspect Blueprint</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      </div>
    </main>
  );
}
