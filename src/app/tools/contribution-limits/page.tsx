import type { Metadata } from 'next';
import { FEC_VERIFIED_DATE } from '@/data/fec-rules';
import { formatDate } from '@/lib/fec-data';
import { ContributionScreenerClient } from '@/components/ContributionScreenerClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: '2025–2026 FEC Political Party Contribution Limits & Prohibited Source Screener',
  description:
    'Interactive 2025–2026 federal contribution limits checker for national party main accounts ($44,300), specialized accounts ($132,900), state/local party committees ($10,000), multicandidate PACs, $200 itemization rules, and prohibited sources.',
  alternates: {
    canonical: 'https://partyup.org/tools/contribution-limits',
  },
};

export default function ContributionLimitsPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">
            52 U.S.C. § 30116 · VERIFIED AGAINST FEC.GOV ON {formatDate(FEC_VERIFIED_DATE)}
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            2025–2026 Party{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              Contribution Limits
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Screen contributions against federal caps, cash limits, $200 Form 3X itemization
            thresholds, and prohibited-source statutes before depositing funds into a federal
            committee account. State-only nonfederal accounts follow separate state statutory limits.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <ContributionScreenerClient />
      </div>
    </main>
  );
}
