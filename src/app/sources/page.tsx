import type { Metadata } from 'next';
import { ArrowUpRight, Database, Landmark, ShieldAlert } from 'lucide-react';
import { OFFICIAL_SOURCES } from '@/data/fec-rules';
import { fecDataset, formatDate } from '@/lib/fec-data';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Official Source Registry, Methodology & Open Data Downloads',
  description:
    'Every authoritative federal and state source cited on PARTYUP.ORG (FEC, IRS, EAC, CISA, W3C) with exact verification dates and downloadable 2026 FEC party committee CSV & JSON files.',
  alternates: {
    canonical: 'https://partyup.org/sources',
  },
};

export default function SourcesPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">OFFICIAL SOURCE REGISTRY &amp; OPEN DATA</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            VERIFY AT THE{' '}
            <span className="font-editorial italic font-semibold text-blue-400">SOURCE.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Rules vary by jurisdiction and change after every election cycle. Every number and rule
            on PartyUp traces directly to an official government agency URL and verification date.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Open Machine-Readable Downloads */}
        <section className="border border-[#0b1220] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#1d4ed8]">
            <Database className="w-5 h-5" />
            <p className="eyebrow">OPEN COMPILED DATASETS (CC0 PUBLIC DOMAIN)</p>
          </div>
          <h2 className="text-xl font-bold text-[#0b1220]">Download Verified Snapshots</h2>
          <p className="text-xs text-slate-600">
            Compiled {formatDate(fecDataset.metadata.generatedAt)} · Coverage through{' '}
            {formatDate(fecDataset.metadata.latestCoverageDate)} · Street addresses excluded for
            privacy hygiene.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <a
              href="/data/fec-party-committees-2026.csv"
              className="p-4 border border-[#0b1220] hover:bg-[#0b1220] hover:text-white transition-colors block"
            >
              <span className="font-mono text-xs font-bold block">fec-party-committees-2026.csv</span>
              <span className="text-xs opacity-80 mt-1 block">
                All {fecDataset.summary.totalCommittees} active 2026 FEC party committees
              </span>
            </a>
            <a
              href="/data/fec-party-committees-2026.json"
              className="p-4 border border-[#0b1220] hover:bg-[#0b1220] hover:text-white transition-colors block"
            >
              <span className="font-mono text-xs font-bold block">fec-party-committees-2026.json</span>
              <span className="text-xs opacity-80 mt-1 block">Full structured dataset + bloc aggregates</span>
            </a>
            <a
              href="/data/state-election-authorities-56.json"
              className="p-4 border border-[#0b1220] hover:bg-[#0b1220] hover:text-white transition-colors block"
            >
              <span className="font-mono text-xs font-bold block">state-election-authorities-56.json</span>
              <span className="text-xs opacity-80 mt-1 block">56 jurisdictions · FEC Directory + EAC</span>
            </a>
            <a
              href="/data/ballot-access-51-statutes.json"
              className="p-4 border border-[#0b1220] hover:bg-[#0b1220] hover:text-white transition-colors block"
            >
              <span className="font-mono text-xs font-bold block">ballot-access-51-statutes.json</span>
              <span className="text-xs opacity-80 mt-1 block">50 states + DC statutory party recognition rules</span>
            </a>
          </div>
        </section>

        {/* Authoritative Source Links */}
        <section className="border border-[#0b1220] bg-white divide-y divide-slate-200">
          {OFFICIAL_SOURCES.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <Landmark className="w-5 h-5 text-[#1d4ed8] shrink-0 mt-0.5" />
                <div>
                  <span className="eyebrow text-slate-500">{s.authority}</span>
                  <h2 className="text-base font-bold text-[#0b1220] mt-0.5">{s.title}</h2>
                  <p className="text-sm text-slate-600 mt-1">{s.description}</p>
                  <p className="text-[11px] font-mono text-slate-500 mt-1.5">
                    Checked {formatDate(s.checkedAt)} · {s.url}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#1d4ed8] shrink-0 mt-1" />
            </a>
          ))}
        </section>

        <div className="border border-amber-300 bg-amber-50 p-5 flex items-start gap-3 text-sm text-amber-950">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>PartyUp is not a legal authority.</strong> This registry routes organizers to
            authoritative government material and compiles official public records. Qualified
            election counsel and the responsible government agency determine statutory applicability.
          </p>
        </div>
      </div>
    </main>
  );
}
