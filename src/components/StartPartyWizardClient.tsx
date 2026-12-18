'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Landmark,
  Rocket,
  ShieldCheck,
} from 'lucide-react';
import { jurisdictionDataset, getJurisdictionByCode } from '@/lib/jurisdictions';
import { getBallotAccessRule, PATHWAY_META } from '@/data/ballot-access-51';
import { createEmptyWorkspace, saveWorkspace } from '@/lib/workspace-store';

interface ExistingCommitteeLite {
  committeeId: string;
  name: string;
  state: string | null;
  partyName: string;
}

const STATE_WORD_LIMITS: Record<string, { maxWords: number; citation: string }> = {
  WY: { maxWords: 2, citation: 'Wyo. Stat. § 22-4-402 (max 2 words)' },
  UT: { maxWords: 4, citation: 'Utah Code § 20A-8-103 (max 4 words)' },
  MO: { maxWords: 5, citation: 'RSMo § 115.315 (max 5 words)' },
  ID: { maxWords: 6, citation: 'Idaho Code § 34-501 (max 6 words)' },
};

export function StartPartyWizardClient({
  existingCommittees,
}: {
  existingCommittees: ExistingCommitteeLite[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialState = (searchParams.get('state') || 'TX').toUpperCase();

  const [partyName, setPartyName] = useState('');
  const [organizerName, setOrganizerName] = useState('');
  const [stateCode, setStateCode] = useState(
    getJurisdictionByCode(initialState) ? initialState : 'TX',
  );
  const [scope, setScope] = useState<'local' | 'state' | 'national'>('state');
  const [budgetTier, setBudgetTier] = useState<'under1k' | '1k_25k' | '25k_50k' | 'over50k'>('1k_25k');
  const [touchesFederal, setTouchesFederal] = useState(true);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const jurisdiction = getJurisdictionByCode(stateCode);
  const ballotRule = getBallotAccessRule(stateCode);

  const nameConflicts = useMemo(() => {
    const clean = partyName
      .trim()
      .toLowerCase()
      .replace(/\b(the|party|of|committee|state|national|county|united|states|american|america|for|and)\b/g, ' ')
      .replace(/[^a-z0-9\s]/g, '')
      .trim();
    const tokens = clean.split(/\s+/).filter((t) => t.length >= 3);
    if (!tokens.length) return [];
    return existingCommittees
      .filter((c) => {
        const lower = c.name.toLowerCase();
        return tokens.every((tok) => lower.includes(tok));
      })
      .slice(0, 5);
  }, [partyName, existingCommittees]);

  const wordCount = partyName.trim() ? partyName.trim().split(/\s+/).length : 0;
  const wordLimitRule = STATE_WORD_LIMITS[stateCode];
  const exceedsWordLimit = Boolean(wordLimitRule && wordCount > wordLimitRule.maxWords);

  const triggersFec = touchesFederal && budgetTier !== 'under1k';
  const requiresElectronicFec = touchesFederal && budgetTier === 'over50k';
  const requiresIrs8871Check = !triggersFec && (budgetTier === '25k_50k' || budgetTier === 'over50k');

  const steps = useMemo(() => {
    const stName = jurisdiction?.name || stateCode;
    const primaryAgency = jurisdiction?.disclosureAgencies?.[0];

    return [
      {
        id: 'name-check',
        phase: 'DAY 1 · IDENTITY',
        title: 'Verify party name distinctiveness & check existing records',
        summary:
          'Confirm no registered federal or state committee already holds your proposed name, and verify any state statutory word-count limits before printing materials or registering domains.',
        statusNote: exceedsWordLimit
          ? `WARNING: "${partyName}" has ${wordCount} words, exceeding ${wordLimitRule?.citation}.`
          : nameConflicts.length > 0
            ? `${nameConflicts.length} active 2026 FEC committee(s) share those distinctive words — review below.`
            : `No exact token collision detected across ${existingCommittees.length} active 2026 FEC party committees.`,
        actionLabel: 'Search Full FEC Registry',
        actionHref: `/registry${partyName ? `?q=${encodeURIComponent(partyName)}` : ''}`,
      },
      {
        id: 'officers',
        phase: 'DAY 1–3 · GOVERNANCE',
        title: 'Recruit founding officers & separate Chair from Treasurer',
        summary:
          'Federal committees cannot accept or spend funds without a designated Treasurer (52 U.S.C. § 30102(a)). Best practice: name an independent Chair, Treasurer, Assistant Treasurer, and Secretary.',
        statusNote: 'Keep Chair and Treasurer roles separated with dual-approval spending controls.',
        actionLabel: 'Draft Party Bylaws',
        actionHref: '/tools/bylaws-builder',
      },
      {
        id: 'bylaws-resolution',
        phase: 'DAY 3–5 · LEGAL FOUNDATION',
        title: 'Adopt founding bylaws & committee banking resolution',
        summary:
          'Hold an organizational meeting, record signed founding minutes, adopt initial bylaws, and pass a Banking Resolution naming authorized signatories and bank depository rules.',
        statusNote:
          stateCode === 'MD'
            ? 'Maryland (§ 4-102) requires naming 25 registered voters as initial governing body + interim bylaws.'
            : stateCode === 'FL'
              ? 'Florida (§ 103.095) requires filing democratic constitution/bylaws + active website.'
              : 'Required by banks and state authorities before opening accounts or filing petitions.',
        actionLabel: 'Generate Banking Resolution',
        actionHref: '/tools/banking-resolution',
      },
      {
        id: 'ein-bank',
        phase: 'WEEK 1 · TREASURY',
        title: 'Obtain free IRS EIN (Section 527) & open segregated committee bank account',
        summary:
          'Apply online directly at IRS.gov for a free Employer Identification Number (select Political Organization / Section 527). Then open a dedicated committee checking account — NEVER commingle personal or nonfederal funds.',
        statusNote: 'Do not deposit a single contribution until the dedicated EIN bank account is active.',
        actionLabel: 'Open Bank Visit Checklist',
        actionHref: '/tools/banking-resolution',
      },
      {
        id: 'gov-registration',
        phase: 'WEEK 1–2 · STATUTORY FILING',
        title: triggersFec
          ? 'File FEC Form 1 within 10 days + check State Disclosure Office'
          : `Register with ${stName} Disclosure Office & check IRS Form 8871`,
        summary: triggersFec
          ? `Once federal contributions/expenditures exceed $1,000 (or $5,000 exempt party activity), file FEC Form 1 via FECFile+ within 10 days. ${requiresElectronicFec ? 'MANDATORY E-FILING: Expected activity >= $50,000/yr triggers mandatory electronic filing under 11 CFR 104.18.' : ''} Committees reporting to the FEC are exempt from IRS Form 8871 under IRC § 527(i)(6).`
          : requiresIrs8871Check
            ? `Non-FEC political organizations anticipating >= $25,000/yr gross receipts generally must file IRS Form 8871 electronically within 24 hours of formation (confirm qualified state/local party exemptions under IRC § 527(e)(5)) AND register with ${primaryAgency?.name || stName}.`
            : `Operating under federal registration thresholds: register your state/local committee with ${primaryAgency?.name || stName} before raising/spending above state thresholds.`,
        statusNote: primaryAgency
          ? `Named ${stName} disclosure authority: ${primaryAgency.name}`
          : `Verify exact state registration office on the ${stName} hub.`,
        actionLabel: 'Open Form 1 & IRS 527 Planner',
        actionHref: '/tools/form-1-prep',
      },
      {
        id: 'cyber-domain',
        phase: 'WEEK 2 · SECURITY',
        title: 'Lock official domain, SPF/DMARC email, and phishing-resistant MFA',
        summary:
          'Follow CISA’s political-organization security guidance: turn on registrar lock, publish DMARC/SPF so spoofers cannot impersonate your party, and put hardware MFA keys on banking, FECFile+, and email accounts.',
        statusNote: 'Government filing passwords stay strictly with authorized committee officers.',
        actionLabel: 'View Official CISA Guidance',
        actionHref: '/sources',
      },
      {
        id: 'disclaimers-limits',
        phase: 'WEEK 2–3 · FUNDRAISING COMPLIANCE',
        title: 'Deploy statutory Paid-For-By disclaimers & contribution compliance rules',
        summary:
          'Put exact 11 CFR 110.11 disclaimers, IRC § 6113 non-deductibility notice, and 5-point donor eligibility checkboxes on your donation form and website before soliciting your first dollar.',
        statusNote: 'Screen prohibited sources (foreign nationals, federal contractors, corporate/union federal gifts) and track $200 YTD itemization.',
        actionLabel: 'Generate Legal Disclaimers',
        actionHref: '/tools/disclaimers',
      },
      {
        id: 'budget-model',
        phase: 'WEEK 3 · FINANCIAL PLAN',
        title: 'Build your launch budget & donor pyramid',
        summary:
          'Map infrastructure, legal counsel review, petition printing, and field staffing costs into concrete donor counts so your founding circle knows the real capital required.',
        statusNote: 'Model exact federal thresholds ($1k registration, $50k mandatory e-filing) before launching.',
        actionLabel: 'Open Launch Budget Modeler',
        actionHref: '/tools/launch-budget',
      },
      {
        id: 'ballot-access',
        phase: 'MONTH 1–6 · BALLOT RECOGNITION',
        title: ballotRule
          ? `Execute ${stName} party qualification (${ballotRule.pathwayLabel})`
          : `Confirm ${stName} ballot access & party qualification rules`,
        summary: ballotRule
          ? `${ballotRule.statute}: ${ballotRule.formula}${ballotRule.geographicDistribution ? ` Geographic distribution rule: ${ballotRule.geographicDistribution}` : ''}`
          : `Review ${stName} statutory party qualification requirements directly with the state election authority.`,
        statusNote: ballotRule
          ? `Retention rule: ${ballotRule.retentionRule}`
          : 'Confirm exact cycle signature count and filing window with the state election office.',
        actionLabel: `Open ${stateCode} Hub & Petition Math`,
        actionHref: `/states/${stateCode.toLowerCase()}`,
      },
      {
        id: 'workspace-live',
        phase: 'ONGOING · OPERATIONS & REPORTING',
        title: 'Sync official FEC ID, calendar deadlines (.ics), and compliance ledger',
        summary:
          'Once the FEC publishes your Committee ID (C00...), import it into PartyUp to read official filings & PDFs, download 2026–2027 FEC .ics deadlines, and maintain an auditable local ledger.',
        statusNote: 'Never treat a draft or checklist box as a completed government filing.',
        actionLabel: 'Launch Pre-Loaded Workspace',
        actionHref: '/workspace',
      },
    ];
  }, [
    jurisdiction,
    stateCode,
    ballotRule,
    partyName,
    wordCount,
    wordLimitRule,
    exceedsWordLimit,
    nameConflicts.length,
    triggersFec,
    requiresElectronicFec,
    requiresIrs8871Check,
  ]);

  function launchWorkspaceWithPlan() {
    const ws = createEmptyWorkspace({
      partyName: partyName.trim() || `${jurisdiction?.name || stateCode} Organizing Committee`,
      organizerName: organizerName.trim() || 'Founding Organizer',
      organizerEmail: '',
      jurisdiction: scope === 'national' ? 'US' : stateCode,
      scope,
      phase: 'forming',
      goals: `Launch ${partyName.trim() || 'new political party'} in ${jurisdiction?.name || stateCode} (${ballotRule?.pathwayLabel || 'state authority path'}).`,
      primaryColor: '#1D4ED8',
    });
    if (ballotRule?.statutoryFixedThreshold) {
      ws.petitionPlan.targetValidSignatures = ballotRule.statutoryFixedThreshold;
    }
    saveWorkspace(ws);
    router.push('/workspace');
  }

  function downloadRoadmapMarkdown() {
    const stName = jurisdiction?.name || stateCode;
    const lines = [
      `# START-A-PARTY LAUNCH PLAYBOOK — ${partyName.trim() || 'NEW POLITICAL PARTY'}`,
      `Generated via PARTYUP.ORG on ${new Date().toISOString().slice(0, 10)}`,
      `Jurisdiction: ${stName} (${stateCode}) | Scope: ${scope.toUpperCase()} | Federal Activity: ${touchesFederal ? 'Yes' : 'State/Local Only'}`,
      `BOUNDARY NOTICE: Operational roadmap only, not legal advice. Confirm current statutes with qualified election counsel and ${stName} election authorities.`,
      '',
      ...steps.map(
        (s, i) =>
          `## ${String(i + 1).padStart(2, '0')}. [${s.phase}] ${s.title}\n${s.summary}\n- Key note: ${s.statusNote}\n- Tool: https://partyup.org${s.actionHref}\n`,
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `partyup-launch-roadmap-${stateCode.toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const completedPrep = Object.values(checkedSteps).filter(Boolean).length;

  return (
    <div className="space-y-8">
      {/* Interactive Configuration Bar */}
      <section className="border border-[#0b1220] bg-white">
        <div className="px-5 py-4 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Rocket className="w-5 h-5 text-blue-400" />
            <div>
              <p className="eyebrow text-blue-300">STEP-BY-STEP FOUNDER CONFIGURATION</p>
              <h2 className="text-lg font-bold">Configure Your Jurisdiction, Scope &amp; Budget</h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadRoadmapMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/25 hover:bg-white/10 text-xs font-mono uppercase cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Playbook (.md)</span>
            </button>
            <button
              type="button"
              onClick={launchWorkspaceWithPlan}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-mono font-bold uppercase cursor-pointer"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Proposed Party Name</span>
            <input
              type="text"
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              placeholder="e.g. Commons Party"
              className="w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Starting State / Jurisdiction</span>
            <select
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
              className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {jurisdictionDataset.jurisdictions
                .filter((j) => j.kind !== 'territory')
                .map((j) => (
                  <option key={j.code} value={j.code}>
                    {j.name} ({j.code})
                  </option>
                ))}
            </select>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Organizing Scope</span>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value as typeof scope)}
              className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="local">Local / County Party</option>
              <option value="state">Statewide Party</option>
              <option value="national">National / Multi-State Party</option>
            </select>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Year-1 Fundraising Plan</span>
            <select
              value={budgetTier}
              onChange={(e) => setBudgetTier(e.target.value as typeof budgetTier)}
              className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="under1k">Under $1,000 (Founding Circle)</option>
              <option value="1k_25k">$1,000 – $24,999 (FEC Trigger)</option>
              <option value="25k_50k">$25,000 – $49,999 (IRS 527 Scale)</option>
              <option value="over50k">$50,000+ (Mandatory E-Filing)</option>
            </select>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Lead Organizer Name (Optional)</span>
            <input
              type="text"
              value={organizerName}
              onChange={(e) => setOrganizerName(e.target.value)}
              placeholder="Your name (pre-fills Workspace)"
              className="w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="md:col-span-2 lg:col-span-3 flex items-center gap-3 p-3 border border-slate-200 bg-[#f8fafc] cursor-pointer">
            <input
              type="checkbox"
              checked={touchesFederal}
              onChange={(e) => setTouchesFederal(e.target.checked)}
            />
            <span className="text-xs text-slate-700">
              <strong>Will engage in federal elections</strong> (supporting U.S. House, Senate, or
              Presidential candidates, or federal GOTV / voter registration). Uncheck if strictly
              state &amp; local races only.
            </span>
          </label>
        </div>

        {/* Instant Live Name & Word-Cap Warnings */}
        {(exceedsWordLimit || nameConflicts.length > 0) && (
          <div className="px-6 pb-5 space-y-2">
            {exceedsWordLimit && wordLimitRule && (
              <div className="p-3.5 border border-red-400 bg-red-50 text-xs text-red-950 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <span>
                  <strong>Statutory Name-Length Violation:</strong> &ldquo;{partyName}&rdquo; has{' '}
                  {wordCount} words, which exceeds <strong>{wordLimitRule.citation}</strong>.
                  Shorten the name before filing.
                </span>
              </div>
            )}
            {nameConflicts.length > 0 && (
              <div className="p-3.5 border border-amber-300 bg-amber-50 text-xs text-amber-950 space-y-1.5">
                <p className="font-bold flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-amber-700" />
                  <span>
                    Existing 2026 FEC party committees sharing &ldquo;{partyName}&rdquo; keywords:
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {nameConflicts.map((c) => (
                    <Link
                      key={c.committeeId}
                      href={`/committee/${c.committeeId}`}
                      className="px-2 py-1 bg-white border border-amber-300 hover:border-[#0b1220] font-mono text-[11px]"
                    >
                      {c.committeeId} · {c.name} ({c.state || 'US'})
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* State Snapshot Card */}
      {jurisdiction && ballotRule && (
        <section className="border-2 border-[#1d4ed8] bg-white p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow text-[#1d4ed8]">
                YOUR STARTING STATE · {jurisdiction.name.toUpperCase()} ({jurisdiction.code})
              </span>
              <span
                className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase border ${PATHWAY_META[ballotRule.pathway].badgeClass}`}
              >
                {PATHWAY_META[ballotRule.pathway].short}
              </span>
            </div>
            <h3 className="text-xl font-black text-[#0b1220]">{ballotRule.pathwayLabel}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              <strong className="font-mono text-xs text-[#0b1220]">{ballotRule.statute}:</strong>{' '}
              {ballotRule.formula}
            </p>
            {ballotRule.geographicDistribution && (
              <p className="text-xs text-amber-900 font-medium">
                Geographic Spread Rule: {ballotRule.geographicDistribution}
              </p>
            )}
            <p className="text-xs text-slate-600">{ballotRule.organizationalNotes}</p>
          </div>
          <div className="lg:col-span-4 space-y-2 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-5 text-xs">
            <p className="eyebrow text-slate-500">OFFICIAL STATE AGENCIES</p>
            {jurisdiction.disclosureAgencies.map((a) => (
              <a
                key={a.url}
                href={a.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 p-2.5 border border-slate-200 hover:border-[#1d4ed8] bg-[#f8fafc]"
              >
                <span className="font-semibold text-[#0b1220]">{a.name}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#1d4ed8] shrink-0" />
              </a>
            ))}
            <Link
              href={`/ballot-access`}
              className="inline-block text-[#1d4ed8] font-mono font-semibold hover:underline pt-1"
            >
              Compare all 51 states →
            </Link>
          </div>
        </section>
      )}

      {/* Ordered 10-Step Launch Sequence */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-[#1d4ed8]">SEQUENCED FOUNDER PLAYBOOK</p>
            <h2 className="text-2xl font-black text-[#0b1220] mt-0.5">
              10-Step Party Formation Roadmap
            </h2>
          </div>
          <span className="px-3 py-1.5 bg-white border border-[#0b1220] font-mono text-xs font-bold">
            PREP CHECKED: {completedPrep} / {steps.length} (LOCAL ONLY — NOT FILED)
          </span>
        </div>

        <div className="border border-[#0b1220] bg-white divide-y divide-slate-200">
          {steps.map((step, idx) => {
            const done = Boolean(checkedSteps[step.id]);
            return (
              <article
                key={step.id}
                className={`p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4 transition-colors ${
                  done ? 'bg-emerald-50/40' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-4 flex-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedSteps((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                    }
                    aria-label={`Mark preparation step ${idx + 1} complete`}
                    className={`mt-1 h-6 w-6 shrink-0 border flex items-center justify-center cursor-pointer transition-colors ${
                      done
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'border-[#0b1220] bg-white text-transparent hover:border-[#1d4ed8]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <div className="space-y-1.5">
                    <p className="eyebrow text-slate-500">
                      {String(idx + 1).padStart(2, '0')} · {step.phase}
                    </p>
                    <h3
                      className={`text-base sm:text-lg font-bold ${
                        done ? 'text-emerald-950' : 'text-[#0b1220]'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {step.summary}
                    </p>
                    <p className="text-xs font-mono text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1.5 inline-block">
                      {step.statusNote}
                    </p>
                  </div>
                </div>

                <Link
                  href={step.actionHref}
                  className="inline-flex items-center justify-center gap-1.5 border border-[#0b1220] bg-white hover:bg-[#0b1220] hover:text-white text-[#0b1220] px-4 py-2.5 text-xs font-mono font-bold uppercase shrink-0 transition-colors"
                >
                  <span>{step.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </article>
            );
          })}
        </div>

        <div className="border border-[#0b1220] bg-[#0b1220] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-base">Ready to save this plan into your local workspace?</strong>
              <p className="text-xs text-slate-300 mt-0.5">
                Pre-loads your party name, {jurisdiction?.name || stateCode} agencies, statutory
                petition seed, and compliance calendar inside your private browser workspace.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={launchWorkspaceWithPlan}
            className="inline-flex items-center justify-center gap-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white px-5 py-3 text-xs font-mono font-bold uppercase shrink-0 cursor-pointer"
          >
            <span>Open Pre-Loaded Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
