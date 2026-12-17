import type { Metadata } from 'next';
import { jurisdictionDataset } from '@/lib/fec-data';
import { StatesDirectoryClient } from '@/components/StatesDirectoryClient';

export const revalidate = false;

export const metadata: Metadata = {
  title: '56 U.S. State & Territorial Political Party Authorities Directory',
  description:
    'Verified official campaign finance disclosure offices (FEC Directory) and election administration portals (EAC) for all 50 states, District of Columbia, and 5 U.S. territories, paired with active 2026 FEC party committees.',
  alternates: {
    canonical: 'https://partyup.org/states',
  },
};

export default function StatesIndexPage() {
  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-4">
          <p className="eyebrow text-blue-300">
            50 STATES + DC + 5 TERRITORIES · FEC DIRECTORY &amp; EAC VERIFIED
          </p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            State &amp; Territorial{' '}
            <span className="font-editorial italic font-semibold text-blue-400">
              Party Authorities
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Federal FEC registration and state party recognition are separate legal systems. Select
            any jurisdiction below to see its official campaign finance agency, election authority,
            active 2026 federal party committees, and a petition operations calculator.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <StatesDirectoryClient jurisdictions={jurisdictionDataset.jurisdictions} />
      </div>
    </main>
  );
}
