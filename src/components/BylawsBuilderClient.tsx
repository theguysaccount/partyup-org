'use client';

import { useState, useMemo } from 'react';
import { Copy, Download, FileText, Printer, ShieldAlert } from 'lucide-react';
import { jurisdictionDataset } from '@/lib/jurisdictions';

export function BylawsBuilderClient() {
  const [partyName, setPartyName] = useState('Civic Renewal Party');
  const [jurisdiction, setJurisdiction] = useState('Texas');
  const [scope, setScope] = useState<'local' | 'state' | 'national'>('state');
  const [quorumPct, setQuorumPct] = useState(51);
  const [noticeDays, setNoticeDays] = useState(14);
  const [dualSigThreshold, setDualSigThreshold] = useState(500);
  const [amendmentVote, setAmendmentVote] = useState<'two-thirds' | 'three-fifths' | 'majority'>('two-thirds');
  const [nominationMethod, setNominationMethod] = useState<'convention' | 'primary' | 'executive_committee'>('convention');
  const [copied, setCopied] = useState(false);

  const draftText = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const scopeLabel =
      scope === 'national' ? 'National Political Organization' : scope === 'local' ? 'Local Political Party Committee' : 'State Political Party Committee';
    const amendLabel =
      amendmentVote === 'two-thirds' ? 'two-thirds (2/3)' : amendmentVote === 'three-fifths' ? 'three-fifths (3/5)' : 'a simple majority (>50%)';
    const nomLabel =
      nominationMethod === 'convention'
        ? 'a duly noticed nominating convention of accredited delegates'
        : nominationMethod === 'primary'
          ? 'an open or statutory party primary election administered under applicable jurisdiction law'
          : 'a recorded vote of the Executive Committee where permitted by state election statute';

    return `# DRAFT BYLAWS & FOUNDING GOVERNANCE CHARTER
## ${partyName || '[PARTY NAME]'}
Status: ORGANIZER DRAFT — REVIEW WITH QUALIFIED ELECTION COUNSEL BEFORE ADOPTION
Generated via PARTYUP.ORG on ${today} | Jurisdiction: ${jurisdiction} | Scope: ${scopeLabel}

---

### ARTICLE I — NAME, PURPOSE & NON-DUPLICATION
1.1 **Name.** The official name of this organization is **${partyName || '[PARTY NAME]'}** (the "Party").
1.2 **Jurisdiction & Scope.** The Party operates as a ${scopeLabel.toLowerCase()} organized within ${jurisdiction} in compliance with applicable federal and ${jurisdiction} election statutes.
1.3 **Civic Purpose.** The Party exists to nominate qualified candidates, educate voters, coordinate grassroots organizing, and uphold transparent public financial reporting.

### ARTICLE II — MEMBERSHIP & GOVERNANCE
2.1 **Open Participation.** Membership is open to eligible residents of ${jurisdiction} who affirm the Party's published statement of principles and abide by these Bylaws.
2.2 **Governing Body.** Between conventions, the Executive Committee shall exercise fiduciary oversight over operations, compliance, and ballot-access execution.
2.3 **Meeting Notice & Quorum.** Regular meetings require at least **${noticeDays} calendar days'** written notice to all voting members. A quorum consists of **${quorumPct}%** of filled voting seats. Written minutes and recorded roll-call votes shall be archived for at least three (3) years.

### ARTICLE III — OFFICERS & FIDUCIARY DUTIES
3.1 **Required Officers.** The Party shall maintain at minimum: (a) Chair, (b) Vice Chair, (c) Secretary, and (d) Treasurer. No single person may simultaneously serve as Chair and Treasurer.
3.2 **Treasurer Independence.** The Treasurer is personally responsible under applicable campaign finance law for maintaining segregated bank depositories, verifying permissible donor sources, retaining records for a minimum of three (3) years (11 CFR 104.14 for federal accounts), and filing timely disclosure reports directly with the responsible government authority.
3.3 **Assistant Treasurer.** The Executive Committee shall designate an Assistant Treasurer authorized to execute statutory filings if the Treasurer is unavailable.

### ARTICLE IV — FINANCIAL CONTROLS & PUBLIC COMPLIANCE
4.1 **Segregated Accounts.** All political funds shall be deposited into a dedicated committee bank account opened under the Party's IRS Employer Identification Number (EIN). Federal and nonfederal (state/local) funds shall never be commingled.
4.2 **Dual-Signature Disbursement Control.** Any single expenditure or reimbursement exceeding **$${dualSigThreshold.toLocaleString()}** requires documented dual approval by the Treasurer and either the Chair or Secretary prior to disbursement.
4.3 **Prohibited Contributions.** The Party shall reject prohibited sources under applicable law, including foreign nationals (52 U.S.C. § 30121), straw-donor contributions, and prohibited treasury funds in federal accounts.
4.4 **No Unverified Filing Claims.** Neither officers nor volunteers may represent any registration, report, or ballot petition as "filed" or "accepted" until confirmed by an official government receipt or published authority record.

### ARTICLE V — CANDIDATE NOMINATIONS & ENDORSEMENTS
5.1 **Nomination Process.** Candidates bearing the Party's ballot line or formal endorsement shall be selected through ${nomLabel}, subject to mandatory compliance with ${jurisdiction} election code deadlines.
5.2 **Conflict of Interest.** Any officer or Executive Committee member seeking nomination or holding a paid vendor relationship with the Party shall disclose the conflict in writing and recuse from related votes.

### ARTICLE VI — CYBERSECURITY & RECORD INTEGRITY
6.1 **Account Security.** Official domains, email accounts, filing credentials (e.g., FECFile+ and state disclosure logins), and banking portals shall enforce phishing-resistant multi-factor authentication (MFA) consistent with CISA guidance for political organizations.
6.2 **Credential Custody.** Government filing credentials belong strictly to the committee's authorized officers and shall never be shared with unauthorized third-party platforms.

### ARTICLE VII — AMENDMENTS & DISSOLUTION
7.1 **Amendments.** These Bylaws may be amended by a **${amendLabel}** vote of the governing body after at least **${noticeDays} days'** advance written circulation of the proposed text.
7.2 **Dissolution.** Upon dissolution, all debts shall be settled and residual campaign funds distributed strictly in accordance with federal and ${jurisdiction} campaign finance termination statutes.
`;
  }, [partyName, jurisdiction, scope, quorumPct, noticeDays, dualSigThreshold, amendmentVote, nominationMethod]);

  async function copyDraft() {
    await navigator.clipboard.writeText(draftText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadDraft() {
    const blob = new Blob([draftText], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(partyName || 'party').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-draft-bylaws.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Controls */}
      <section className="lg:col-span-5 border border-[#0b1220] bg-white p-5 space-y-4 h-fit no-print">
        <div className="flex items-center gap-2 text-[#1d4ed8]">
          <FileText className="w-5 h-5" />
          <p className="eyebrow">GOVERNANCE PARAMETERS</p>
        </div>

        <label className="block">
          <span className="block eyebrow text-slate-600 mb-1">Party Legal / Working Name</span>
          <input
            type="text"
            value={partyName}
            onChange={(e) => setPartyName(e.target.value)}
            className="w-full border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Jurisdiction</span>
            <select
              value={jurisdiction}
              onChange={(e) => setJurisdiction(e.target.value)}
              className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="United States">United States (National)</option>
              {jurisdictionDataset.jurisdictions.map((j) => (
                <option key={j.code} value={j.name}>
                  {j.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Scope</span>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value as typeof scope)}
              className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="local">Local / County</option>
              <option value="state">State</option>
              <option value="national">National</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Quorum (%)</span>
            <input
              type="number"
              min={25}
              max={100}
              value={quorumPct}
              onChange={(e) => setQuorumPct(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>
          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Notice Days</span>
            <input
              type="number"
              min={3}
              max={60}
              value={noticeDays}
              onChange={(e) => setNoticeDays(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>
          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Dual-Sign ($)</span>
            <input
              type="number"
              min={100}
              step={100}
              value={dualSigThreshold}
              onChange={(e) => setDualSigThreshold(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>
        </div>

        <label className="block">
          <span className="block eyebrow text-slate-600 mb-1">Candidate Nomination Method</span>
          <select
            value={nominationMethod}
            onChange={(e) => setNominationMethod(e.target.value as typeof nominationMethod)}
            className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="convention">Delegate Nominating Convention</option>
            <option value="primary">Statutory Primary Election</option>
            <option value="executive_committee">Executive Committee Recorded Vote</option>
          </select>
        </label>

        <label className="block">
          <span className="block eyebrow text-slate-600 mb-1">Bylaws Amendment Threshold</span>
          <select
            value={amendmentVote}
            onChange={(e) => setAmendmentVote(e.target.value as typeof amendmentVote)}
            className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="two-thirds">Two-Thirds (2/3) Supermajority</option>
            <option value="three-fifths">Three-Fifths (3/5) Supermajority</option>
            <option value="majority">Simple Majority (&gt;50%)</option>
          </select>
        </label>

        <div className="p-3.5 bg-amber-50 border border-amber-300 flex items-start gap-2.5 text-xs text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Organizer Draft Only:</strong> State election codes impose specific statutory
            rules on recognized party conventions, executive committees, and county chairs. Have
            qualified election counsel in {jurisdiction} review before formal adoption.
          </p>
        </div>
      </section>

      {/* Live Preview */}
      <section className="lg:col-span-7 border border-[#0b1220] bg-white flex flex-col">
        <div className="px-5 py-3.5 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-2 no-print">
          <span className="eyebrow text-amber-300">LIVE BYLAWS PREVIEW · ORGANIZER DRAFT</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void copyDraft()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:bg-white/10 text-xs font-mono uppercase cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={downloadDraft}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-mono font-bold uppercase cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .md</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:bg-white/10 text-xs font-mono uppercase cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        <pre className="p-6 text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed text-[#0b1220] overflow-x-auto flex-1 bg-white">
          {draftText}
        </pre>
      </section>
    </div>
  );
}
