import type { Metadata } from 'next';
import { Form1PrepClient } from '@/components/Form1PrepClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'FEC Form 1 & IRS Section 527 Party Registration Planner',
  description:
    'Determine federal FEC Form 1 registration triggers ($1,000/$5,000), IRS EIN and Section 527 Form 8871 rules, and build a validated Form 1 preparation packet ready for official FECFile+ submission.',
  alternates: {
    canonical: 'https://partyup.org/tools/form-1-prep',
  },
};

export default function Form1PrepPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">FORMATION &amp; FILING PREP · EXPLICIT AUTHORITY HANDOFF</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            FEC Form 1 &amp;{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              IRS Section 527 Planner
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Verify whether federal registration applies, check IRS EIN and Section 527 Form 8871
            obligations, and assemble a complete Form 1 worksheet locally in your browser before
            filing directly with the Federal Election Commission.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Form1PrepClient />
      </div>
    </main>
  );
}
