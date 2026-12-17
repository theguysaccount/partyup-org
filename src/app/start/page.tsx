import type { Metadata } from 'next';
import { Suspense } from 'react';
import { fecDataset } from '@/lib/fec-data';
import { StartPartyWizardClient } from '@/components/StartPartyWizardClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'How to Start a Political Party — Step-by-Step Interactive Launch Roadmap',
  description:
    'Interactive 10-step legal & operational roadmap to form a U.S. political party: live FEC name collision check, state statutory word caps, EIN & banking resolution, FEC Form 1 vs IRS 527 routing, legal disclaimers, and 50-state ballot access rules.',
  alternates: {
    canonical: 'https://partyup.org/start',
  },
};

export default function StartPartyPage() {
  const liteCommittees = fecDataset.committees.map((c) => ({
    committeeId: c.committeeId,
    name: c.name,
    state: c.state,
    partyName: c.partyName,
  }));

  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-emerald-300">DAY 0 TO BALLOT ACCESS · FOUNDER OPERATING PLAYBOOK</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Start a Political{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              Party Correctly.
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Pick your state, scope, and Year-1 plan to generate an exact, statute-cited 10-step
            sequence — from live FEC name checks and segregated EIN banking to Form 1/IRS 527
            triggers, CISA security, and state ballot qualification.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Suspense fallback={<div className="p-8 border bg-white font-mono text-xs">Loading launch wizard…</div>}>
          <StartPartyWizardClient existingCommittees={liteCommittees} />
        </Suspense>
      </div>
    </main>
  );
}
