import type { Metadata } from 'next';
import { DisclaimersClient } from '@/components/DisclaimersClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'FEC Paid-For-By Disclaimer & Donation Compliance Generator',
  description:
    'Generate legally structured 11 CFR 110.11 Paid-For-By boxed disclaimers, IRC § 6113 tax non-deductibility notices, 11 CFR 104.7 Best-Efforts statements, and 5-point federal donor eligibility attestations for political party websites, mailers, and donation pages.',
  alternates: {
    canonical: 'https://partyup.org/tools/disclaimers',
  },
};

export default function DisclaimersPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">
            52 U.S.C. § 30120 · 11 CFR 110.11 · IRC § 6113
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Legal Disclaimers &amp;{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              Donation Compliance Kit
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Every federal party website, mass email, mailer, and fundraising page must carry exact
            attribution and contributor screening language. Generate ready-to-paste copy and boxed
            HTML snippets in seconds.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <DisclaimersClient />
      </div>
    </main>
  );
}
