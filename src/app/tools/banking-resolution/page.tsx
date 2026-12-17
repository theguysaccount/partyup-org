import type { Metadata } from 'next';
import { BankingResolutionClient } from '@/components/BankingResolutionClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Political Committee Bank Account Resolution & IRS EIN (527) Kit',
  description:
    'Generate a printable organizational banking resolution and officer incumbency certificate for opening a segregated political party checking account, paired with an IRS Form SS-4 (Section 527 EIN) cheat sheet.',
  alternates: {
    canonical: 'https://partyup.org/tools/banking-resolution',
  },
};

export default function BankingResolutionPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-emerald-300">WEEK 1 TREASURY SETUP · SECTION 527 BANKING</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Committee Banking Resolution &amp;{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              EIN Launch Kit
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Opening a dedicated political committee bank account is the #1 Week-1 bottleneck for new
            parties. Follow the IRS Section 527 EIN checklist and print a structured Banking
            Resolution authorizing segregated federal and state accounts.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <BankingResolutionClient />
      </div>
    </main>
  );
}
