import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, ShieldCheck, Users } from 'lucide-react';
import { fecDataset } from '@/lib/fec-data';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Participating Party Network & Anti-Capture Protocol',
  description:
    'Objective coordination standard for independent and emerging political parties on PARTYUP.ORG. Zero pay-to-list, zero ideology scores, zero fabricated founding parties.',
  alternates: {
    canonical: 'https://partyup.org/network',
  },
};

export default function NetworkPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">PARTICIPATING PARTY NETWORK</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            LISTING IS{' '}
            <span className="font-editorial italic font-semibold text-blue-400">EARNED.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            The Participating Party Network is not a popularity contest or paid directory. It
            recognizes parties that verify an official FEC or state committee record and adopt the
            same transparent reporting and non-duplication standard.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#0b1220] bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {[
            ['01', 'PREPARE', 'Create your private workspace and map jurisdiction and affiliations.'],
            ['02', 'VERIFY', 'Link an official FEC committee ID or verifiable state disclosure record.'],
            ['03', 'MAINTAIN', 'Keep reporting dates, officers, and statutory controls current.'],
            ['04', 'COORDINATE', 'Share non-duplicative civic infrastructure through explicit compacts.'],
          ].map(([num, title, desc]) => (
            <article key={num} className="p-5 space-y-2">
              <span className="font-mono text-xs text-slate-400">{num}</span>
              <h2 className="font-mono text-sm font-bold text-[#0b1220]">{title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
            </article>
          ))}
        </div>

        {/* Honest Zero-Fake-Data Founding Directory */}
        <section className="border border-[#0b1220] bg-white">
          <div className="px-5 py-4 bg-[#0b1220] text-white flex items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-slate-400">LIVE PARTICIPATING COHORT</p>
              <h2 className="text-lg font-bold">Verified Participating Parties</h2>
            </div>
            <span className="px-2.5 py-1 border border-white/25 font-mono text-xs">
              0 VERIFIED / ACTIVE
            </span>
          </div>

          <div className="p-10 text-center space-y-4">
            <Users className="w-8 h-8 text-[#1d4ed8] mx-auto" />
            <h3 className="text-xl font-bold text-[#0b1220]">The founding cohort starts here.</h3>
            <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              No fake parties. No seeded mock rosters. No pay-to-list. A party appears here only
              after its identity, official FEC or state authority ID, affiliations, and reporting
              status pass the exact same objective verification protocol.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/workspace"
                className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-5 py-3 text-xs font-mono font-bold uppercase"
              >
                <span>Open First Party Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/registry"
                className="inline-flex items-center gap-2 border border-[#0b1220] px-5 py-3 text-xs font-mono font-bold uppercase"
              >
                <span>Browse All {fecDataset.summary.totalCommittees} Official FEC Committees</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Anti-Capture Rules */}
        <section className="border border-[#0b1220] bg-white p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-2">
            <ShieldCheck className="w-6 h-6 text-emerald-700" />
            <h2 className="text-2xl font-black text-[#0b1220]">
              Objective infrastructure, not a political score.
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {[
              'No ideology rankings, endorsements, or recommended parties',
              'No pay-to-list or popularity leaderboards',
              'Party colors never affect verification or platform controls',
              'Affiliations, gaps, and verification basis stay publicly visible',
            ].map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
