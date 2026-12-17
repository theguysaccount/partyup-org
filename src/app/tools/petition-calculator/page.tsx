import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PetitionPlannerWidget } from '@/components/PetitionPlannerWidget';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Ballot Access Petition & Field Operations Calculator',
  description:
    'Model gross ballot-access petition signatures with realistic invalidation buffers, daily and weekly pacing, circulator shifts, and budget projections with one-click CSV export.',
  alternates: {
    canonical: 'https://partyup.org/tools/petition-calculator',
  },
};

export default function PetitionCalculatorPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">BALLOT ACCESS OPERATIONS · FIELD ARITHMETIC</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Ballot Access{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              Petition Planner
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Translate a state authority’s statutory valid-signature requirement into real field
            math: invalidation buffers, weekly pacing targets, volunteer shift staffing, and
            downloadable milestone schedules.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <PetitionPlannerWidget defaultJurisdiction="Target State" defaultTarget={25000} />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              title: '01 · Confirm Official Petition Sheet Format First',
              body: 'Many Secretaries of State reject petitions printed on wrong paper stock, font sizes, or missing statutory warning headers. Always obtain the current cycle template from the state election authority.',
            },
            {
              title: '02 · Check County / Congressional District Distribution',
              body: 'Several states require a minimum percentage or count of valid signatures across a specified number of counties or congressional districts in addition to the statewide total.',
            },
            {
              title: '03 · Audit Early & Verify Circulator Laws',
              body: 'Run weekly validity spot-checks against official voter rolls and check state rules on circulator residency, notarization, badge requirements, and pay-per-signature bans.',
            },
          ].map((card) => (
            <article key={card.title} className="border border-[#0b1220] bg-white p-5 space-y-2">
              <h2 className="text-sm font-mono font-bold uppercase text-[#0b1220]">{card.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{card.body}</p>
            </article>
          ))}
        </section>

        <div className="border border-[#0b1220] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-slate-700">
            Need the official Secretary of State or state election office URL for your state?
          </p>
          <Link
            href="/states"
            className="inline-flex items-center gap-2 bg-[#0b1220] hover:bg-[#1d4ed8] text-white px-4 py-2.5 text-xs font-mono font-bold uppercase shrink-0"
          >
            <span>Browse All 56 Jurisdictions</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
