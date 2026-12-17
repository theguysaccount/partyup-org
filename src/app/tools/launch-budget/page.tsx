import type { Metadata } from 'next';
import { LaunchBudgetClient } from '@/components/LaunchBudgetClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Political Party Launch Budget & Donor Pyramid Modeler',
  description:
    'Editable launch budget and donor-pyramid arithmetic tool for founding a U.S. political party — automatically highlights $1,000 FEC registration, $25,000 IRS 527, and $50,000 mandatory electronic filing triggers with CSV export.',
  alternates: {
    canonical: 'https://partyup.org/tools/launch-budget',
  },
};

export default function LaunchBudgetPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">FINANCIAL PLANNING · STATUTORY THRESHOLD MONITOR</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Party Launch Budget &amp;{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              Donor Pyramid
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Model infrastructure, election counsel, ballot access, and field costs against real
            statutory donor tiers — and see immediately which FEC and IRS filing thresholds your
            plan triggers.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <LaunchBudgetClient />
      </div>
    </main>
  );
}
