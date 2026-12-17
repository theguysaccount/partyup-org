import type { Metadata } from 'next';
import { BylawsBuilderClient } from '@/components/BylawsBuilderClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Political Party Bylaws & Founding Governance Charter Builder',
  description:
    'Generate a clean, structured draft political party bylaws document covering officer separation, independent treasurer controls, dual-signature spending thresholds, CISA security, and nomination governance.',
  alternates: {
    canonical: 'https://partyup.org/tools/bylaws-builder',
  },
};

export default function BylawsBuilderPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-amber-300">GOVERNANCE INFRASTRUCTURE · ORGANIZER DRAFT</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Party Bylaws &amp;{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              Charter Builder
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Configure quorum rules, meeting notice windows, treasurer separation, dual-signature
            disbursement thresholds, and nomination mechanisms to produce a clean Markdown or
            printable draft charter ready for legal counsel review.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <BylawsBuilderClient />
      </div>
    </main>
  );
}
