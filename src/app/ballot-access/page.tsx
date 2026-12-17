import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { jurisdictionDataset } from '@/lib/fec-data';
import { BallotAccessMatrixClient } from '@/components/BallotAccessMatrixClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: '50-State + DC New Political Party Ballot Access & Recognition Matrix',
  description:
    'Compare statutory requirements to start a recognized political party across all 50 states and DC: filing-only states (FL, VT, WA), voter registration thresholds (DE 0.10%, CA 0.33%, LA, ME), fixed-count petitions (UT 2,000, ND 7,000, AR/MD/MO/SC/WI 10,000), and district spread rules.',
  alternates: {
    canonical: 'https://partyup.org/ballot-access',
  },
};

export default function BallotAccessPage() {
  const highlights = [
    { code: 'FL', title: 'Florida (§ 103.095)', detail: 'Organizational filing + bylaws + website — 0 party petition signatures.' },
    { code: 'DE', title: 'Delaware (15 Del. C. § 3001)', detail: '0.10% of state registered voters enrolled in party — no petition.' },
    { code: 'UT', title: 'Utah (§ 20A-8-103)', detail: '2,000 fixed physical voter signatures + bylaws by March 1.' },
    { code: 'HI', title: 'Hawaii (HRS § 11-62)', detail: '0.10% of state registered voters petition + officer roster.' },
    { code: 'VT', title: 'Vermont (17 V.S.A. § 2301)', detail: 'Grassroots town caucuses across 10+ towns — zero statewide party petition.' },
    { code: 'WA', title: 'Washington (RCW § 29A.04.086)', detail: 'Top-two primary lets candidates declare party preference on filing.' },
  ];

  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-3 max-w-3xl">
              <p className="eyebrow text-emerald-300">
                50 STATES + DC · STATUTORY BALLOT ACCESS COMPARATOR
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Where &amp; How to Qualify a{' '}
                <span className="font-editorial italic font-semibold text-blue-400">
                  New Political Party
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Every U.S. state sets its own legal threshold for party recognition. Compare
                statutory citations, qualification pathways, geographic distribution traps, and
                retention rules across all 51 jurisdictions before launching a drive.
              </p>
            </div>
            <Link
              href="/start"
              className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.1em] shrink-0"
            >
              <span>Open Start-a-Party Wizard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* 6 Structurally Lowest-Barrier Starting Pathways */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {highlights.map((h) => (
              <Link
                key={h.code}
                href={`/states/${h.code.toLowerCase()}`}
                className="p-3.5 border border-white/15 bg-white/5 hover:bg-white/10 transition-colors block"
              >
                <span className="font-mono text-xs font-bold text-emerald-300 block">{h.title}</span>
                <p className="text-xs text-slate-300 mt-1 leading-snug">{h.detail}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <BallotAccessMatrixClient jurisdictions={jurisdictionDataset.jurisdictions} />
      </div>
    </main>
  );
}
