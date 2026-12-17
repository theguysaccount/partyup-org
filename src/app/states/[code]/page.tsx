import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, AlertTriangle, Building2, Landmark, Scale, ShieldAlert } from 'lucide-react';
import {
  jurisdictionDataset,
  getJurisdictionByCode,
  getCommitteesByState,
  formatUsd,
} from '@/lib/fec-data';
import { getBallotAccessRule, PATHWAY_META } from '@/data/ballot-access-51';
import { PetitionPlannerWidget } from '@/components/PetitionPlannerWidget';

export const revalidate = false;

export async function generateStaticParams() {
  return jurisdictionDataset.jurisdictions.map((j) => ({ code: j.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const j = getJurisdictionByCode(code);
  if (!j) return { title: 'Jurisdiction not found' };
  return {
    title: `${j.name} (${j.code}) Political Party Formation, Disclosure Agencies & 2026 FEC Committees`,
    description: `Official ${j.name} campaign finance disclosure agencies, state election administration links, all ${j.fec2026.committeeCount} active 2026 FEC-registered political party committees (${formatUsd(j.fec2026.totalReceipts, true)} total receipts), and petition drive planner.`,
    alternates: {
      canonical: `https://partyup.org/states/${j.slug}`,
    },
  };
}

export default async function StateDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const j = getJurisdictionByCode(code);
  if (!j) notFound();

  const committees = getCommitteesByState(j.code);
  const ballotRule = getBallotAccessRule(j.code);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${j.name} Political Party Authorities & 2026 FEC Committees`,
    url: `https://partyup.org/states/${j.slug}`,
    description: `Official election and campaign finance authorities plus 2026 federal political party committees in ${j.name}.`,
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'PARTYUP.ORG', item: 'https://partyup.org/' },
        { '@type': 'ListItem', position: 2, name: '56 Jurisdictions', item: 'https://partyup.org/states' },
        { '@type': 'ListItem', position: 3, name: j.name, item: `https://partyup.org/states/${j.slug}` },
      ],
    },
  };

  return (
    <main className="flex-1 bg-[#f8fafc]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5">
          <Link
            href="/states"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.1em] text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All 56 U.S. Jurisdictions</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="eyebrow text-blue-300">
                JURISDICTION DESK · {j.code} · {j.kind.toUpperCase()}
              </p>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
                {j.name}{' '}
                <span className="font-editorial italic font-semibold text-blue-400">
                  Party Infrastructure
                </span>
              </h1>
              <p className="text-sm text-slate-300 max-w-2xl">
                Official {j.name} campaign finance disclosure offices, election administration
                authorities, and all <strong>{committees.length}</strong> active 2026 federal party
                committees headquartered in {j.name}.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link
                href={`/start?state=${j.code}`}
                className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.1em]"
              >
                <span>Start {j.code} Party Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={`/workspace?jurisdiction=${j.code}`}
                className="inline-flex items-center gap-2 border border-white/25 hover:bg-white/10 text-white px-4 py-3 text-xs font-mono font-semibold uppercase tracking-[0.08em]"
              >
                <span>Open Workspace</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Summary Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 border border-[#0b1220] bg-white divide-y lg:divide-y-0 divide-x divide-slate-200">
          <div className="p-4">
            <p className="eyebrow text-slate-500">2026 FEC Committees</p>
            <p className="text-2xl font-black font-mono text-[#0b1220] mt-1">{j.fec2026.committeeCount}</p>
            <p className="text-xs text-slate-500">{j.fec2026.qualifiedCount} qualified (Y)</p>
          </div>
          <div className="p-4">
            <p className="eyebrow text-slate-500">Non-Major / Independent</p>
            <p className="text-2xl font-black font-mono text-[#047857] mt-1">{j.fec2026.nonMajorCount}</p>
            <p className="text-xs text-slate-500">Named non-duopoly committees</p>
          </div>
          <div className="p-4">
            <p className="eyebrow text-slate-500">2026 Federal Receipts</p>
            <p className="text-2xl font-black font-mono text-[#0b1220] mt-1">
              {formatUsd(j.fec2026.totalReceipts, true)}
            </p>
            <p className="text-xs text-slate-500">Federal party accounts</p>
          </div>
          <div className="p-4">
            <p className="eyebrow text-slate-500">Official Agencies Listed</p>
            <p className="text-2xl font-black font-mono text-[#1d4ed8] mt-1">
              {j.disclosureAgencies.length}
            </p>
            <p className="text-xs text-slate-500">
              {j.fecDirectoryPage ? `FEC Directory p. ${j.fecDirectoryPage}` : 'FEC Directory'}
            </p>
          </div>
        </section>

        {/* Verified Statutory Ballot Access & Party Recognition Card */}
        {ballotRule && (
          <section className="border-2 border-[#0b1220] bg-white">
            <div className="px-5 py-4 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Scale className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="eyebrow text-emerald-300">
                    STATUTORY PARTY QUALIFICATION · {ballotRule.statute}
                  </p>
                  <h2 className="text-lg font-bold">{ballotRule.pathwayLabel}</h2>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 text-[11px] font-mono font-bold uppercase border ${PATHWAY_META[ballotRule.pathway].badgeClass}`}
              >
                {PATHWAY_META[ballotRule.pathway].short}
              </span>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm sm:text-base text-[#0b1220] leading-relaxed">
                <strong>Statutory Formula:</strong> {ballotRule.formula}
              </p>
              {ballotRule.geographicDistribution && (
                <div className="p-3.5 bg-amber-50 border border-amber-300 flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <p>
                    <strong>Geographic Distribution Mandate:</strong>{' '}
                    {ballotRule.geographicDistribution}
                  </p>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 border border-slate-200 bg-[#f8fafc]">
                  <span className="eyebrow text-slate-500 block mb-1">RETENTION / MAINTENANCE RULE</span>
                  <p className="text-slate-700 leading-relaxed">{ballotRule.retentionRule}</p>
                </div>
                <div className="p-4 border border-slate-200 bg-[#f8fafc]">
                  <span className="eyebrow text-slate-500 block mb-1">ORGANIZER NOTES &amp; TRAPS</span>
                  <p className="text-slate-700 leading-relaxed">{ballotRule.organizationalNotes}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 text-xs">
                <span className="text-slate-500">
                  Verify exact post-election turnout denominator &amp; petition template directly with {j.name}’s election authority before printing.
                </span>
                <Link
                  href="/ballot-access"
                  className="font-mono font-bold text-[#1d4ed8] hover:underline"
                >
                  Compare all 51 jurisdictions →
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Official Authorities Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-[#0b1220] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#1d4ed8]">
              <Building2 className="w-5 h-5" />
              <p className="eyebrow">STATE CAMPAIGN FINANCE &amp; DISCLOSURE</p>
            </div>
            <h2 className="text-xl font-bold text-[#0b1220]">
              Responsible {j.name} Disclosure Authorities
            </h2>
            <div className="space-y-3">
              {j.disclosureAgencies.map((a) => (
                <article key={`${a.name}-${a.url}`} className="p-4 border border-slate-200 bg-[#f8fafc] space-y-2">
                  <h3 className="text-sm font-bold text-[#0b1220]">{a.name}</h3>
                  {a.responsibilities.length > 0 && (
                    <p className="text-xs text-slate-600">{a.responsibilities.join(' · ')}</p>
                  )}
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#1d4ed8] hover:underline break-all"
                  >
                    <span>{a.url}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </article>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Source: Federal Election Commission Combined Federal/State Disclosure and Election
              Directory{j.fecDirectoryPage ? ` (p. ${j.fecDirectoryPage})` : ''}.
            </p>
          </div>

          <div className="border border-[#0b1220] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#1d4ed8]">
              <Landmark className="w-5 h-5" />
              <p className="eyebrow">ELECTION ADMINISTRATION &amp; FEDERAL ROUTES</p>
            </div>
            <h2 className="text-xl font-bold text-[#0b1220]">
              Official Election &amp; Federal Handoffs
            </h2>
            <ul className="divide-y divide-slate-200 border-y border-slate-200 text-sm">
              <li className="py-3 flex items-center justify-between gap-3">
                <div>
                  <strong className="block text-[#0b1220]">EAC Official {j.name} Election Page</strong>
                  <span className="text-xs text-slate-600">U.S. Election Assistance Commission directory</span>
                </div>
                <a
                  href={j.eacPortalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 border border-[#0b1220] text-xs font-mono font-semibold hover:bg-[#0b1220] hover:text-white shrink-0"
                >
                  Open ↗
                </a>
              </li>
              {j.electionLinks.localOfficials && (
                <li className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <strong className="block text-[#0b1220]">County &amp; Local Election Offices</strong>
                    <span className="text-xs text-slate-600">Official {j.name} local elections locator</span>
                  </div>
                  <a
                    href={j.electionLinks.localOfficials}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 border border-[#0b1220] text-xs font-mono font-semibold hover:bg-[#0b1220] hover:text-white shrink-0"
                  >
                    Open ↗
                  </a>
                </li>
              )}
              <li className="py-3 flex items-center justify-between gap-3">
                <div>
                  <strong className="block text-[#0b1220]">FEC Federal Party Registration (Form 1)</strong>
                  <span className="text-xs text-slate-600">Required within 10 days after federal trigger</span>
                </div>
                <Link
                  href="/tools/form-1-prep"
                  className="px-3 py-1.5 bg-[#1d4ed8] text-white text-xs font-mono font-semibold hover:bg-[#1e40af] shrink-0"
                >
                  Prep Form 1
                </Link>
              </li>
              <li className="py-3 flex items-center justify-between gap-3">
                <div>
                  <strong className="block text-[#0b1220]">IRS Section 527 Political Organizations</strong>
                  <span className="text-xs text-slate-600">EIN (Form SS-4) &amp; Form 8871 / 8872 check</span>
                </div>
                <a
                  href="https://www.irs.gov/charities-non-profits/political-organizations/political-organization-filing-and-disclosure"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 border border-[#0b1220] text-xs font-mono font-semibold hover:bg-[#0b1220] hover:text-white shrink-0"
                >
                  IRS.gov ↗
                </a>
              </li>
            </ul>

            <div className="p-3.5 bg-amber-50 border border-amber-300 flex items-start gap-2.5 text-xs text-amber-950">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <p>{jurisdictionDataset.metadata.boundaryNote}</p>
            </div>
          </div>
        </section>

        {/* Active 2026 FEC Committees in this Jurisdiction */}
        <section className="border border-[#0b1220] bg-white">
          <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-[#1d4ed8]">2026 FEC BULK MASTER · {j.code}</p>
              <h2 className="text-lg font-bold text-[#0b1220]">
                Active Federal Political Party Committees in {j.name} ({committees.length})
              </h2>
            </div>
            <Link
              href={`/registry?state=${j.code}`}
              className="text-xs font-mono font-semibold text-[#1d4ed8] hover:underline uppercase"
            >
              Filter in Full Registry →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#f1f5f9] border-b border-slate-200 text-[11px] font-mono uppercase tracking-[0.08em] text-slate-600">
                  <th className="px-4 py-3">Committee</th>
                  <th className="px-4 py-3">Party / Type</th>
                  <th className="px-4 py-3 text-right">2026 Receipts</th>
                  <th className="px-4 py-3 text-right">Cash on Hand</th>
                  <th className="px-4 py-3 text-right">Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {committees.map((c) => (
                  <tr key={c.committeeId} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-bold text-[#0b1220]">{c.committeeId}</span>
                      <Link
                        href={`/committee/${c.committeeId}`}
                        className="block font-semibold text-[#0b1220] hover:text-[#1d4ed8]"
                      >
                        {c.name}
                      </Link>
                      {c.city && <span className="text-xs text-slate-500">{c.city}, {c.state}</span>}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-semibold block">{c.partyName}</span>
                      <span className="font-mono text-slate-500">{c.committeeTypeFull}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold">
                      {formatUsd(c.financials.totalReceipts)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs">
                      {formatUsd(c.financials.cashOnHand)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/committee/${c.committeeId}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#0b1220] text-[11px] font-mono font-semibold hover:bg-[#0b1220] hover:text-white"
                      >
                        <span>Inspect</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {committees.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-600">
                      No federal party committees listed under {j.code} in the 2026 bulk file.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Embedded State Petition Drive Planner */}
        <PetitionPlannerWidget
          defaultJurisdiction={j.name}
          defaultTarget={ballotRule?.statutoryFixedThreshold ?? 10000}
        />
      </div>
    </main>
  );
}
