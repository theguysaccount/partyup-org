import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Landmark } from 'lucide-react';
import {
  fecDataset,
  getCommitteeById,
  getJurisdictionByCode,
  formatExactUsd,
  formatDate,
} from '@/lib/fec-data';
import { LiveCommitteeFilings } from '@/components/LiveCommitteeFilings';

// Cache indefinitely on static/on-demand generation to prevent recurring ISR write charges
export const revalidate = false;

export async function generateStaticParams() {
  // Pre-build top 60 committees by receipts + top 30 named minor/independent committees
  const topOverall = fecDataset.committees.slice(0, 60).map((c) => c.committeeId);
  const topMinor = fecDataset.committees
    .filter((c) => c.bloc === 'named_minor_or_independent')
    .slice(0, 30)
    .map((c) => c.committeeId);
  const ids = [...new Set([...topOverall, ...topMinor])];
  return ids.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const upper = id.trim().toUpperCase();
  const c = getCommitteeById(upper);
  const title = c ? `${c.name} (${c.committeeId}) — FEC Party Record` : `${upper} — FEC Committee Record`;
  const description = c
    ? `Official 2026 FEC record for ${c.name} (${c.committeeId}): ${c.committeeTypeFull}, ${c.partyName}, 2026 receipts ${formatExactUsd(c.financials.totalReceipts)}, cash on hand ${formatExactUsd(c.financials.cashOnHand)}, and live filed PDFs.`
    : `Official Federal Election Commission committee record and live filed PDFs for ${upper}.`;

  return {
    title,
    description,
    alternates: {
      canonical: `https://partyup.org/committee/${upper}`,
    },
  };
}

export default async function CommitteeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const upper = id.trim().toUpperCase();
  if (!/^C\d{8}$/.test(upper)) {
    notFound();
  }

  const record = getCommitteeById(upper);
  const stateInfo = record?.state ? getJurisdictionByCode(record.state) : undefined;

  return (
    <main className="flex-1 bg-[#f8fafc]">
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5">
          <Link
            href="/registry"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.1em] text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to 2026 FEC Registry</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-blue-300">
                <Landmark className="w-4 h-4" />
                <span>FEDERAL ELECTION COMMISSION</span>
                <span>/</span>
                <span className="font-bold text-white">{upper}</span>
                {record && (
                  <>
                    <span>·</span>
                    <span>{record.committeeTypeFull}</span>
                  </>
                )}
              </div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                {record ? record.name : `FEC Committee ${upper}`}
              </h1>
              {record && (
                <p className="text-sm text-slate-300">
                  {record.partyName}
                  {record.city || record.state
                    ? ` · ${[record.city, record.state].filter(Boolean).join(', ')}`
                    : ''}
                  {record.treasurer ? ` · Treasurer: ${record.treasurer}` : ''}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <a
                href={`https://www.fec.gov/data/committee/${upper}/`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-white text-[#0b1220] hover:bg-slate-100 px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.08em]"
              >
                <span>Open Official FEC Page</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              {stateInfo && (
                <Link
                  href={`/states/${stateInfo.slug}`}
                  className="inline-flex items-center gap-1.5 border border-white/25 hover:bg-white/10 text-white px-4 py-2.5 text-xs font-mono font-semibold uppercase tracking-[0.08em]"
                >
                  <span>{stateInfo.name} Authorities</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {record ? (
          <>
            {/* Official Metadata Grid */}
            <section className="border border-[#0b1220] bg-white grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y md:divide-y-0 divide-x divide-slate-200">
              {[
                ['FEC ID', record.committeeId],
                ['Party Affiliation', `${record.partyName}${record.partyCode ? ` (${record.partyCode})` : ''}`],
                ['Committee Type', `${record.committeeTypeFull} (${record.committeeType})`],
                ['Filing Frequency', record.filingFrequency],
                ['Treasurer', record.treasurer || 'Not listed in bulk file'],
                ['Coverage Through', formatDate(record.financials.coverageEndDate)],
              ].map(([label, val]) => (
                <div key={label} className="p-4">
                  <dt className="eyebrow text-slate-500">{label}</dt>
                  <dd className="text-xs sm:text-sm font-semibold text-[#0b1220] mt-1 break-words">
                    {val}
                  </dd>
                </div>
              ))}
            </section>

            {/* 2026 Financial Summary Statement */}
            <section className="border border-[#0b1220] bg-white">
              <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="eyebrow text-[#1d4ed8]">2025–2026 FEC FINANCIAL SUMMARY (WEBK26.ZIP)</p>
                  <h2 className="text-base font-bold text-[#0b1220]">
                    Reported Federal Receipts, Disbursements &amp; Balances
                  </h2>
                </div>
                <span className="text-xs font-mono text-slate-500">
                  Coverage end: {formatDate(record.financials.coverageEndDate)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200">
                <div className="p-5">
                  <p className="eyebrow text-slate-500">Total Receipts</p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-[#0b1220] mt-1 break-words">
                    {formatExactUsd(record.financials.totalReceipts)}
                  </p>
                </div>
                <div className="p-5">
                  <p className="eyebrow text-slate-500">Total Disbursements</p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-[#0b1220] mt-1 break-words">
                    {formatExactUsd(record.financials.totalDisbursements)}
                  </p>
                </div>
                <div className="p-5">
                  <p className="eyebrow text-slate-500">Cash on Hand (Close)</p>
                  <p
                    className={`text-xl sm:text-2xl font-black font-mono mt-1 break-words ${
                      record.financials.cashOnHand < 0 ? 'text-red-700' : 'text-emerald-800'
                    }`}
                  >
                    {formatExactUsd(record.financials.cashOnHand)}
                  </p>
                </div>
                <div className="p-5">
                  <p className="eyebrow text-slate-500">Debts Owed By Committee</p>
                  <p className="text-xl sm:text-2xl font-black font-mono text-[#0b1220] mt-1 break-words">
                    {formatExactUsd(record.financials.debtsOwed)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-slate-200 text-xs">
                <div className="p-4 space-y-1">
                  <span className="text-slate-500 block">Individual Contributions</span>
                  <strong className="font-mono text-sm text-[#0b1220]">
                    {formatExactUsd(record.financials.individualContributions)}
                  </strong>
                </div>
                <div className="p-4 space-y-1">
                  <span className="text-slate-500 block">Transfers From Affiliates</span>
                  <strong className="font-mono text-sm text-[#0b1220]">
                    {formatExactUsd(record.financials.transfersFromAffiliates)}
                  </strong>
                </div>
                <div className="p-4 space-y-1">
                  <span className="text-slate-500 block">Party Coordinated Expenditures</span>
                  <strong className="font-mono text-sm text-[#0b1220]">
                    {formatExactUsd(record.financials.partyCoordinatedExpenditures)}
                  </strong>
                </div>
                <div className="p-4 space-y-1">
                  <span className="text-slate-500 block">Independent Expenditures</span>
                  <strong className="font-mono text-sm text-[#0b1220]">
                    {formatExactUsd(record.financials.independentExpenditures)}
                  </strong>
                </div>
              </div>
            </section>
          </>
        ) : (
          <div className="border border-slate-300 bg-white p-5 text-sm text-slate-700">
            <strong>{upper}</strong> is not in the 2025–2026 active bulk summary (it may be a newly
            registered committee or a historical/terminated committee). Live metadata and filed PDFs
            from <code className="text-xs">api.open.fec.gov</code> load directly below.
          </div>
        )}

        <LiveCommitteeFilings
          committeeId={upper}
          fallbackMeta={
            record
              ? {
                  committeeId: record.committeeId,
                  name: record.name,
                  committeeType: record.committeeType,
                  committeeTypeFull: record.committeeTypeFull,
                  partyCode: record.partyCode,
                  partyName: record.partyName,
                  state: record.state,
                  city: record.city,
                  treasurer: record.treasurer,
                  designation: record.designation,
                  filingFrequency: record.filingFrequency,
                  sourceUrl: record.fecUrl,
                  verifiedAt: fecDataset.metadata.generatedAt,
                  totalReceipts: record.financials.totalReceipts,
                  totalDisbursements: record.financials.totalDisbursements,
                  cashOnHand: record.financials.cashOnHand,
                  debtsOwed: record.financials.debtsOwed,
                  coverageEndDate: record.financials.coverageEndDate,
                }
              : undefined
          }
        />
      </div>
    </main>
  );
}
