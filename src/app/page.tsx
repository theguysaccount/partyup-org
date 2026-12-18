import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  Calculator,
  ChevronRight,
  Database,
  FileCheck2,
  FileText,
  FileWarning,
  Landmark,
  Link2,
  MapPin,
  ReceiptText,
  Rocket,
  Scale,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { fecDataset, jurisdictionDataset, formatUsd, formatDate } from '@/lib/fec-data';
import { CORE_FAQS, FEC_CONTRIBUTION_LIMITS_2025_2026, FEC_VERIFIED_DATE } from '@/data/fec-rules';
import { buildHreflangMap } from '@/lib/locales';
import { LiveFecQuickSearch } from '@/components/LiveFecQuickSearch';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'PARTYUP.ORG — Complete Political Party Infrastructure & Official FEC Registry',
  description: `Search ${fecDataset.summary.totalCommittees} active 2026 FEC party committees, compare 50-state ballot access rules, and prepare Form 1, EIN, and bylaws packets.`,
  alternates: {
    canonical: 'https://partyup.org/',
    languages: buildHreflangMap(),
  },
};

const HERO_EXAMPLE_QUERIES = ['libertarian', 'working families', 'green party', 'c00255695'];

export default function HomePage() {
  const s = fecDataset.summary;
  // Serialize only a compact featured index (~24 committees covering every quick-try chip)
  // in SSR HTML; LiveFecQuickSearch lazily hydrates the full 2026 bulk index on interaction.
  const featuredSet = new Map<string, (typeof fecDataset.committees)[number]>();
  for (const q of HERO_EXAMPLE_QUERIES) {
    let added = 0;
    for (const c of fecDataset.committees) {
      if (added >= 6) break;
      if (
        c.committeeId.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.partyName.toLowerCase().includes(q)
      ) {
        featuredSet.set(c.committeeId, c);
        added += 1;
      }
    }
  }
  let txAdded = 0;
  for (const c of fecDataset.committees) {
    if (txAdded >= 6) break;
    if (c.state === 'TX') {
      featuredSet.set(c.committeeId, c);
      txAdded += 1;
    }
  }
  for (const c of fecDataset.committees.slice(0, 8)) {
    featuredSet.set(c.committeeId, c);
  }
  const quickItems = Array.from(featuredSet.values()).map((c) => ({
    committeeId: c.committeeId,
    name: c.name,
    committeeType: c.committeeType,
    committeeTypeFull: c.committeeTypeFull,
    partyName: c.partyName,
    state: c.state,
    totalReceipts: c.financials.totalReceipts,
    cashOnHand: c.financials.cashOnHand,
  }));
  const demRepCombined = s.byBloc.democratic.totalReceipts + s.byBloc.republican.totalReceipts;
  const minorSharePct =
    demRepCombined > 0
      ? ((s.byBloc.named_minor_or_independent.totalReceipts / demRepCombined) * 100).toFixed(2)
      : '0.00';

  const topMinorCommittees = fecDataset.committees
    .filter((c) => c.bloc === 'named_minor_or_independent')
    .slice(0, 6);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'PARTYUP.ORG',
      url: 'https://partyup.org/',
      description:
        'Nonpartisan shared infrastructure to inspect official U.S. political party committees, state election authorities, statutory contribution limits, and formation handoffs.',
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://partyup.org/registry?q={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: '2026 U.S. Federal Political Party Committees & Financial Summaries',
      description: `All ${s.totalCommittees} active 2025-2026 cycle political party committees (FEC committee types X, Y, Z) compiled from official FEC bulk downloads (cm26.zip and webk26.zip).`,
      url: 'https://partyup.org/registry',
      creator: {
        '@type': 'Organization',
        name: 'Federal Election Commission (compiled by PARTYUP.ORG)',
        url: 'https://www.fec.gov/',
      },
      distribution: [
        {
          '@type': 'DataDownload',
          encodingFormat: 'text/csv',
          contentUrl: 'https://partyup.org/data/fec-party-committees-2026.csv',
        },
        {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: 'https://partyup.org/data/fec-party-committees-2026.json',
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: CORE_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ];

  const modules = [
    {
      num: '01',
      badge: 'FOUNDER GUIDE',
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      title: 'Start-a-Party 10-Step Wizard',
      desc: 'Enter your state, name, and budget to generate a statute-cited launch sequence with live FEC name collision and word-cap checks.',
      href: '/start',
      icon: Rocket,
    },
    {
      num: '02',
      badge: '50 STATES + DC',
      badgeClass: 'bg-blue-50 text-blue-800 border-blue-300',
      title: '50-State Ballot Access Matrix',
      desc: 'Compare statutory recognition pathways (filing-only, voter registration, petition, candidate-first), district spread traps, and retention rules.',
      href: '/ballot-access',
      icon: MapPin,
    },
    {
      num: '03',
      badge: 'LIVE FEC DATA',
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      title: '2026 FEC Party Registry',
      desc: `Search all ${s.totalCommittees} active federal party committees, pull live filed PDFs, compare cycle financials, and download CSV/JSON.`,
      href: '/registry',
      icon: Landmark,
    },
    {
      num: '04',
      badge: 'BENCHMARKING',
      badgeClass: 'bg-blue-50 text-blue-800 border-blue-300',
      title: 'Compare Committees Side-by-Side',
      desc: 'Benchmark any 2 to 4 active 2026 FEC party committees across receipts, cash reserves, debts, transfers, and coordinated spending.',
      href: '/compare',
      icon: BarChart3,
    },
    {
      num: '05',
      badge: '56 HUBS',
      badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
      title: 'State Disclosure & Election Hubs',
      desc: 'Every U.S. state, DC, and territory mapped to its official FEC Directory campaign finance office, EAC portal, and local federal committees.',
      href: '/states',
      icon: Building2,
    },
    {
      num: '06',
      badge: '2025–2026 LAW',
      badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
      title: 'Contribution Limit Screener',
      desc: 'Verify 2025–2026 FEC caps ($44,300 national, $132,900 specialized, $10,000 state/local), $100 cash limits, and prohibited sources.',
      href: '/tools/contribution-limits',
      icon: Scale,
    },
    {
      num: '07',
      badge: 'OFFICIAL PREP',
      badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
      title: 'FEC Form 1 & IRS 527 Planner',
      desc: 'Check $1k/$5k federal triggers, IRC § 527(i)(6) Form 8871 exemption rules, and export a validated Form 1 packet for FECFile+ handoff.',
      href: '/tools/form-1-prep',
      icon: FileCheck2,
    },
    {
      num: '08',
      badge: 'WEEK 1 TREASURY',
      badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
      title: 'Banking Resolution & EIN Kit',
      desc: 'Generate a printable organizational banking resolution & officer incumbency certificate plus the IRS Form SS-4 Section 527 cheat sheet.',
      href: '/tools/banking-resolution',
      icon: Landmark,
    },
    {
      num: '09',
      badge: '11 CFR 110.11',
      badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
      title: 'Disclaimers & Donor Compliance',
      desc: 'Build boxed Paid-For-By notices, IRC § 6113 non-deductibility copy, Best-Efforts text, and 5-point donor screening checkboxes.',
      href: '/tools/disclaimers',
      icon: FileWarning,
    },
    {
      num: '10',
      badge: 'FINANCIAL MATH',
      badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
      title: 'Launch Budget & Donor Pyramid',
      desc: 'Editable launch budget & fundraising model with live $1,000 FEC, $25,000 IRS 527, and $50,000 mandatory e-filing trigger alerts.',
      href: '/tools/launch-budget',
      icon: Wallet,
    },
    {
      num: '11',
      badge: 'FIELD MATH',
      badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
      title: 'Ballot Access Petition Planner',
      desc: 'Model gross signature buffers, weekly pacing targets, volunteer shift staffing, and downloadable CSV milestone schedules.',
      href: '/tools/petition-calculator',
      icon: Calculator,
    },
    {
      num: '12',
      badge: '9-TAB OS',
      badgeClass: 'bg-blue-50 text-blue-800 border-blue-300',
      title: 'Bylaws Builder & Party Workspace',
      desc: 'Draft counsel-ready bylaws, link verified FEC IDs, export .ics deadlines, track a local compliance ledger, and save portable PU-V2 receipts.',
      href: '/workspace',
      icon: FileText,
    },
  ];

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      {/* HERO SECTION */}
      <section className="border-b border-[#0b1220] hero-seal-bg">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 px-4 sm:px-8 py-12 lg:py-16 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-[#0b1220]">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 eyebrow text-slate-600">
                <span>PARTY AUTHORITY DESK</span>
                <span>USA / FEDERAL + {jurisdictionDataset.jurisdictions.length} JURISDICTIONS</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[0.98] text-[#0b1220]">
                COMPLETE PARTY{' '}
                <span className="block font-editorial italic font-semibold text-[#1d4ed8] tracking-normal mt-1">
                  INFRASTRUCTURE.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-700 max-w-2xl leading-relaxed">
                Inspect all <strong>{s.totalCommittees} active 2026 FEC party committees</strong>,
                pull live filed PDFs from <code className="text-xs bg-slate-100 px-1.5 py-0.5 border border-slate-200">api.open.fec.gov</code>,
                and prepare statutory packets across all <strong>{jurisdictionDataset.jurisdictions.length} U.S. jurisdictions</strong>.
              </p>

              {/* Instant Live FEC Search right above the fold */}
              <LiveFecQuickSearch committees={quickItems} totalCount={s.totalCommittees} />

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/start"
                  data-vital-event="tool_used"
                  data-vital-path="/start"
                  className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors"
                >
                  <span>Start a Party (10-Step Guide)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/ballot-access"
                  className="inline-flex items-center gap-2 border border-[#0b1220] bg-white hover:bg-[#0b1220] hover:text-white text-[#0b1220] px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.1em] whitespace-nowrap transition-colors"
                >
                  <span>50-State Ballot Access Rules</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-200 text-[11px] font-mono uppercase tracking-[0.1em] text-slate-600"
              aria-label="PartyUp core colors and multi-party spectrum"
            >
              <span>PARTYUP CORE</span>
              <span className="inline-block w-4 h-2.5 bg-[#0b1220]" />
              <span className="inline-block w-4 h-2.5 bg-[#c81e1e]" />
              <span className="inline-block w-4 h-2.5 bg-[#1d4ed8]" />
              <span className="font-bold text-slate-400">+</span>
              <span>EVERY PARTY COLOR</span>
              <span className="inline-block w-4 h-2.5 bg-[#047857]" />
              <span className="inline-block w-4 h-2.5 bg-[#b45309]" />
              <span className="inline-block w-4 h-2.5 bg-[#be185d]" />
              <span className="inline-block w-4 h-2.5 bg-[#6d28d9]" />
            </div>
          </div>

          {/* Right Authority Loop Column */}
          <aside className="lg:col-span-5 bg-[#0b1220] text-white px-5 sm:px-8 py-10 lg:py-14 flex flex-col justify-between gap-8">
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <p className="eyebrow text-slate-400">THE REAL-WORLD LOOP</p>
                <span className="inline-flex items-center gap-2 px-2.5 py-1 border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 text-[11px] font-mono font-semibold uppercase tracking-[0.1em]">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  FEC LIVE + 2026 BULK
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-white mb-6">
                Official records. Explicit handoffs. No fake completion.
              </h2>

              <div className="divide-y divide-white/15 border-y border-white/15">
                {[
                  {
                    n: '01',
                    title: 'SEARCH',
                    desc: `Query all ${s.totalCommittees} active 2026 FEC party committees instantly or 3,713+ live via api.open.fec.gov`,
                    href: '/registry',
                    icon: Landmark,
                  },
                  {
                    n: '02',
                    title: 'VERIFY & READ',
                    desc: 'Inspect real 2026 receipts, cash on hand, debts, and clickable filed FEC Form 1 & 3X PDFs',
                    href: '/committee/C00255695',
                    icon: ReceiptText,
                  },
                  {
                    n: '03',
                    title: 'PREPARE',
                    desc: 'Build Form 1 packets, check 2025–2026 contribution caps, draft bylaws, and plan petitions',
                    href: '/tools/form-1-prep',
                    icon: Link2,
                  },
                  {
                    n: '04',
                    title: 'FILE AT AUTHORITY',
                    desc: 'Continue inside FECFile+, IRS.gov, or the named state election office with authorized credentials',
                    href: '/states',
                    icon: ArrowUpRight,
                  },
                ].map((step) => {
                  const Icon = step.icon;
                  return (
                    <Link
                      key={step.n}
                      href={step.href}
                      className="py-4 flex items-center gap-4 group hover:bg-white/5 -mx-3 px-3 transition-colors"
                    >
                      <span className="font-mono text-xs text-slate-400 w-6 shrink-0">{step.n}</span>
                      <Icon className="w-5 h-5 text-blue-400 shrink-0" aria-hidden="true" />
                      <div className="flex-1 min-w-0">
                        <strong className="block font-mono text-xs uppercase tracking-[0.12em] text-white">
                          {step.title}
                        </strong>
                        <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{step.desc}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white shrink-0 transition-colors" />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border border-white/20 bg-white/5 p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs text-slate-300 leading-relaxed">
                <strong className="font-mono uppercase tracking-[0.1em] text-white block mb-1">
                  THE PRODUCT RULE
                </strong>
                PartyUp never labels a government action complete unless the official record or
                authority confirmation supports it.
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* REAL 2026 FEC PROOF STRIP */}
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-white/15">
          <div className="px-5 py-5">
            <p className="eyebrow text-slate-400">Active 2026 Party Committees</p>
            <p className="text-2xl sm:text-3xl font-black font-mono mt-1">{s.totalCommittees.toLocaleString()}</p>
            <p className="text-xs text-slate-400 mt-1">
              {s.qualifiedCommittees} qualified (Y) · {s.nonqualifiedCommittees} nonqualified (X)
            </p>
          </div>
          <div className="px-5 py-5">
            <p className="eyebrow text-slate-400">2026 Cycle Total Receipts</p>
            <p className="text-2xl sm:text-3xl font-black font-mono mt-1">{formatUsd(s.totalReceipts, true)}</p>
            <p className="text-xs text-slate-400 mt-1">
              Cash on hand: {formatUsd(s.totalCashOnHand, true)} (FEC webk26)
            </p>
          </div>
          <div className="px-5 py-5">
            <p className="eyebrow text-slate-400">Named Minor &amp; Independent</p>
            <p className="text-2xl sm:text-3xl font-black font-mono mt-1">
              {s.byBloc.named_minor_or_independent.committees}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {formatUsd(s.byBloc.named_minor_or_independent.totalReceipts, true)} combined ({minorSharePct}% of D+R)
            </p>
          </div>
          <div className="px-5 py-5">
            <p className="eyebrow text-slate-400">Official Authorities Mapped</p>
            <p className="text-2xl sm:text-3xl font-black font-mono mt-1">
              {jurisdictionDataset.jurisdictions.length}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              50 states + DC + 5 territories · Verified {formatDate(FEC_VERIFIED_DATE)}
            </p>
          </div>
        </div>
      </section>

      {/* REAL 2026 PARTY LANDSCAPE ASYMMETRY SECTION */}
      <section className="border-b border-slate-200 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="eyebrow text-[#1d4ed8]">EMPIRICAL 2026 FEC BASELINE</p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#0b1220] mt-2">
                Why shared party infrastructure matters.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                Every figure below is computed directly from the Federal Election Commission’s 2026
                Committee Master (<code className="text-xs">cm26.zip</code>) and PAC/Party Summary (
                <code className="text-xs">webk26.zip</code>), covering reports through{' '}
                <strong>{formatDate(fecDataset.metadata.latestCoverageDate)}</strong>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/data/fec-party-committees-2026.csv"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#0b1220] bg-white hover:bg-[#0b1220] hover:text-white text-xs font-mono font-semibold uppercase tracking-[0.08em] transition-colors"
              >
                <Database className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </a>
              <Link
                href="/registry"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0b1220] hover:bg-[#1e293b] text-white text-xs font-mono font-semibold uppercase tracking-[0.08em] transition-colors"
              >
                <span>Inspect Full Ledger</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#0b1220] bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            {[
              {
                key: 'dem',
                accent: 'border-t-4 border-t-[#1d4ed8]',
                data: s.byBloc.democratic,
                note: 'National, congressional, state, and local committees coded DEM or DFL.',
              },
              {
                key: 'rep',
                accent: 'border-t-4 border-t-[#c81e1e]',
                data: s.byBloc.republican,
                note: 'National, congressional, state, and local committees coded REP or GOP.',
              },
              {
                key: 'minor',
                accent: 'border-t-4 border-t-[#047857]',
                data: s.byBloc.named_minor_or_independent,
                note: 'Libertarian, Working Families, Green, Conservative, Constitution, Reform, Forward, Independent & others.',
              },
              {
                key: 'uncoded',
                accent: 'border-t-4 border-t-slate-500',
                data: s.byBloc.uncoded_or_other,
                note: 'Type X/Y filings leaving party code blank/OTH (includes C00894162 Trump Vance Inaugural Committee, $247.7M).',
              },
            ].map((b) => (
              <article key={b.key} className={`p-5 flex flex-col justify-between gap-4 ${b.accent}`}>
                <div>
                  <p className="eyebrow text-slate-500">{b.data.committees} COMMITTEES</p>
                  <h3 className="text-base font-bold text-[#0b1220] mt-1">{b.data.label}</h3>
                  <p className="text-2xl sm:text-3xl font-black font-mono text-[#0b1220] mt-3">
                    {formatUsd(b.data.totalReceipts, true)}
                  </p>
                  <p className="text-xs text-slate-600 font-mono mt-1">
                    Disbursed: {formatUsd(b.data.totalDisbursements, true)} · Cash: {formatUsd(b.data.cashOnHand, true)}
                  </p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    Qualified (Y): {b.data.qualified} · Nonqualified (X): {b.data.nonqualified}
                  </p>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {b.note}
                </p>
              </article>
            ))}
          </div>

          {/* Highlighted Active Non-Major Party Committees */}
          <div className="border border-slate-300 bg-white">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
              <div>
                <p className="eyebrow text-slate-500">VERIFIED 2026 FILERS · NAMED MINOR &amp; INDEPENDENT PARTIES</p>
                <h3 className="text-base font-bold text-[#0b1220]">
                  Largest non-duopoly federal party committees by 2026 receipts
                </h3>
              </div>
              <Link
                href="/registry?bloc=named_minor_or_independent"
                className="text-xs font-mono font-semibold text-[#1d4ed8] hover:underline uppercase tracking-[0.08em]"
              >
                View all {s.byBloc.named_minor_or_independent.committees} committees →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:grid-rows-2">
              {topMinorCommittees.map((c) => (
                <Link
                  key={c.committeeId}
                  href={`/committee/${c.committeeId}`}
                  className="p-4 border-b border-r border-slate-200 hover:bg-slate-50 transition-colors flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                      <span className="font-bold text-[#0b1220]">{c.committeeId}</span>
                      <span>
                        {c.partyName} · {c.state || 'US'}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#0b1220] mt-1 line-clamp-2">{c.name}</h4>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-slate-100">
                    <span>
                      Receipts: <strong className="text-[#0b1220]">{formatUsd(c.financials.totalReceipts)}</strong>
                    </span>
                    <span className="text-[#1d4ed8] inline-flex items-center gap-0.5">
                      Record <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8-MODULE COMPLETE INFRASTRUCTURE GRID */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow text-[#1d4ed8]">WHAT WORKS TODAY</p>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#0b1220] mt-2 leading-[1.04]">
                Connected infrastructure, not a feature mural.
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-slate-600 leading-relaxed">
              Every module below is live and directly usable right now — with explicit separation
              between live FEC records, organizer preparation drafts, and official government
              authority handoffs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#0b1220]">
            {modules.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.num}
                  href={m.href}
                  className="group p-6 border-r border-b border-[#0b1220] bg-white hover:bg-[#f8fafc] transition-colors flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">{m.num}</span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-[0.08em] border ${m.badgeClass}`}
                      >
                        {m.badge}
                      </span>
                    </div>
                    <Icon className="w-6 h-6 text-[#1d4ed8]" aria-hidden="true" />
                    <div>
                      <h3 className="text-lg font-bold text-[#0b1220] group-hover:text-[#1d4ed8] transition-colors">
                        {m.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{m.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs font-mono font-bold uppercase tracking-[0.08em] text-[#0b1220] group-hover:text-[#1d4ed8]">
                    <span>Open module</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUICK 2025-2026 STATUTORY CONTRIBUTION LIMITS PREVIEW */}
      <section className="border-b border-slate-200 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-[#1d4ed8]">STATUTORY REFERENCE · 52 U.S.C. § 30116</p>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0b1220] mt-1">
                2025–2026 Federal Party Contribution Limits
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Verified verbatim against{' '}
                <a
                  href="https://www.fec.gov/help-candidates-and-committees/candidate-taking-receipts/contribution-limits/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#1d4ed8] underline"
                >
                  FEC.gov
                </a>{' '}
                on {formatDate(FEC_VERIFIED_DATE)}.
              </p>
            </div>
            <Link
              href="/tools/contribution-limits"
              className="inline-flex items-center gap-2 bg-[#0b1220] hover:bg-[#1d4ed8] text-white px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.1em] transition-colors"
            >
              <span>Open Interactive Screener</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto border border-[#0b1220] bg-white">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#0b1220] text-white font-mono text-[11px] uppercase tracking-[0.08em]">
                  <th className="px-4 py-3">Donor Type</th>
                  <th className="px-4 py-3">State / District / Local Party</th>
                  <th className="px-4 py-3">National Party (Main)</th>
                  <th className="px-4 py-3">National Specialized Accounts‡</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {FEC_CONTRIBUTION_LIMITS_2025_2026.map((row) => (
                  <tr key={row.donorKey} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-[#0b1220]">{row.donorType}</td>
                    <td className="px-4 py-3 font-mono text-xs">{row.toStateLocalParty}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#1d4ed8]">
                      {row.toNationalPartyMain}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{row.toNationalPartySpecialized}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* VISIBLE FAQ ACCORDION (MATCHED TO JSON-LD) */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
          <div>
            <p className="eyebrow text-[#1d4ed8]">PLAIN ANSWERS · OFFICIAL BOUNDARIES</p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0b1220] mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border-y border-[#0b1220]">
            {CORE_FAQS.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-semibold text-[#0b1220] text-base">
                  <span>{faq.question}</span>
                  <span className="font-mono text-lg text-[#1d4ed8] group-open:rotate-45 transition-transform shrink-0">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed pr-6">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA STRIP */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="eyebrow text-[#1d4ed8]">PRIVATE WORKSPACE FIRST</p>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#0b1220]">
              Connect the party to reality.
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Open a private local-first workspace with portable recovery receipts, link your real
              FEC Committee ID, and prepare statutory packets without handing credentials to a third
              party.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/workspace"
              data-vital-event="tool_used"
              data-vital-path="/workspace"
              className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-6 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.1em] transition-colors"
            >
              <span>Create or Open Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/lead"
              data-vital-event="operator_applied"
              data-vital-path="/lead"
              className="inline-flex items-center gap-2 border border-[#0b1220] hover:bg-[#0b1220] hover:text-white text-[#0b1220] px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.1em] transition-colors"
            >
              <span>Steward / Lead PartyUp</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
