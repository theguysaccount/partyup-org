'use client';

import { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import { jurisdictionDataset } from '@/lib/jurisdictions';

export function Form1PrepClient() {
  // Decision tree state
  const [federalActivityOver1k, setFederalActivityOver1k] = useState(true);
  const [exemptPartyOver5k, setExemptPartyOver5k] = useState(false);
  const [stateOnlyOver25k, setStateOnlyOver25k] = useState(false);

  // Form 1 worksheet fields
  const [committeeName, setCommitteeName] = useState('');
  const [street1, setStreet1] = useState('');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('TX');
  const [zip, setZip] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [committeeType, setCommitteeType] = useState<'X' | 'Y'>('X');
  const [partyScope, setPartyScope] = useState<'NAT' | 'STA' | 'LOC'>('STA');
  const [partyName, setPartyName] = useState('');
  const [treasurerName, setTreasurerName] = useState('');
  const [treasurerPhone, setTreasurerPhone] = useState('');
  const [custodianName, setCustodianName] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankCityState, setBankCityState] = useState('');
  const [copied, setCopied] = useState(false);

  const triggersFec = federalActivityOver1k || exemptPartyOver5k;
  const missingRequired: string[] = [];
  if (!committeeName.trim()) missingRequired.push('Line 1: Legal Committee Name');
  if (!street1.trim() || !city.trim() || !zip.trim()) missingRequired.push('Line 1: Mailing Address (Street, City, ZIP)');
  if (!email.trim()) missingRequired.push('Line 1: Official Email Address (required for FEC notices)');
  if (!treasurerName.trim()) missingRequired.push('Line 8: Designated Treasurer Name');
  if (!bankName.trim()) missingRequired.push('Line 9: Designated Bank Depository');

  function buildPacketMarkdown(): string {
    const now = new Date().toISOString().slice(0, 10);
    return `# FEC FORM 1 PREPARATION PACKET (ORGANIZER DRAFT — NOT FILED)
Prepared via PARTYUP.ORG on ${now}
WARNING: This is a preparation packet ONLY. PartyUp does not transmit filings to the FEC or IRS.
Submit officially via FECFile+ (https://www.fec.gov/help-candidates-and-committees/filing-reports/electronic-filing/getting-started-fecfile-plus/).

## STATUTORY PRE-FLIGHT DETERMINATION
- Federal Registration Triggered: ${triggersFec ? 'YES (Form 1 due within 10 days of exceeding $1,000 federal contributions/expenditures or $5,000 exempt party activity)' : 'NO FEDERAL TRIGGER INDICATED (check state election authority and IRS Section 527 Form 8871 rules)'}
- IRS EIN (Form SS-4): REQUIRED prior to opening committee bank depository (free online at irs.gov)
- IRS Form 8871 (24-Hour Section 527 Notice): ${triggersFec ? 'EXEMPT under IRC § 527(i)(6) once required to report to the FEC as a political committee' : stateOnlyOver25k ? 'CHECK REQUIRED — Non-FEC political organizations anticipating >= $25,000 gross receipts generally file Form 8871 electronically within 24 hours of formation (confirm qualified state/local party exemptions under IRC § 527(e)(5))' : 'Check state-party exemption & $25,000 gross receipts threshold with tax counsel'}

## FEC FORM 1 — STATEMENT OF ORGANIZATION WORKSHEET
- Line 1 (Committee Name): ${committeeName || '[ENTER LEGAL COMMITTEE NAME]'}
- Line 1 (Address): ${street1 || '[STREET]'}, ${city || '[CITY]'}, ${stateCode} ${zip || '[ZIP]'}
- Line 1 (Official Email): ${email || '[COMMITTEE EMAIL]'}
- Line 1 (Website): ${website || 'None listed'}
- Line 5(d) (Committee Type): Party Committee (${committeeType === 'Y' ? 'Y — Qualified' : 'X — Nonqualified'}) · Scope: ${partyScope}
- Line 5(d) (Party Affiliation): ${partyName || '[PARTY AFFILIATION]'}
- Line 7 (Custodian of Records): ${custodianName || treasurerName || '[CUSTODIAN NAME]'}
- Line 8 (Treasurer): ${treasurerName || '[TREASURER FULL NAME]'} · Phone: ${treasurerPhone || '[PHONE]'}
- Line 9 (Campaign Depository / Bank): ${bankName || '[BANK NAME]'} — ${bankCityState || '[CITY, STATE]'}

## OFFICIAL HANDOFF LINKS
- FEC Party Registration Guide: https://www.fec.gov/help-candidates-and-committees/registering-political-party/registering-political-party-committee/
- FECFile+ Electronic Filing: https://www.fec.gov/help-candidates-and-committees/filing-reports/electronic-filing/getting-started-fecfile-plus/
- IRS EIN Online Application: https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online
- IRS Section 527 Filing Center: https://www.irs.gov/charities-non-profits/political-organizations/political-organization-filing-and-disclosure
`;
  }

  async function copyPacket() {
    await navigator.clipboard.writeText(buildPacketMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadPacket() {
    const md = buildPacketMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `partyup-form1-prep-${(committeeName || 'draft').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Step 1: Federal vs State + IRS 527 Pre-Flight Tree */}
      <section className="border border-[#0b1220] bg-white">
        <div className="px-5 py-4 bg-[#0b1220] text-white">
          <p className="eyebrow text-blue-300">STEP 01 · STATUTORY ROUTING CHECK</p>
          <h2 className="text-lg font-bold mt-0.5">
            Does Your Party Trigger FEC Form 1, IRS Form 8871, or State Registration?
          </h2>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-3">
            <label className="flex items-start gap-3 p-3.5 border border-slate-300 bg-[#f8fafc] cursor-pointer">
              <input
                type="checkbox"
                checked={federalActivityOver1k}
                onChange={(e) => setFederalActivityOver1k(e.target.checked)}
                className="mt-1"
              />
              <span className="text-sm">
                <strong className="block text-[#0b1220]">
                  Will raise or spend &gt; $1,000/yr influencing federal elections
                </strong>
                <span className="text-xs text-slate-600">
                  Contributions to federal candidates, federal coordinated/independent expenditures,
                  or federal GOTV/voter ID (52 U.S.C. § 30101(4)).
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 p-3.5 border border-slate-300 bg-[#f8fafc] cursor-pointer">
              <input
                type="checkbox"
                checked={exemptPartyOver5k}
                onChange={(e) => setExemptPartyOver5k(e.target.checked)}
                className="mt-1"
              />
              <span className="text-sm">
                <strong className="block text-[#0b1220]">
                  Will raise or spend &gt; $5,000/yr on exempt party activities
                </strong>
                <span className="text-xs text-slate-600">
                  Slate cards, sample ballots, or volunteer-distributed federal campaign materials
                  (11 CFR 100.5(c)).
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 p-3.5 border border-slate-300 bg-[#f8fafc] cursor-pointer">
              <input
                type="checkbox"
                checked={stateOnlyOver25k}
                onChange={(e) => setStateOnlyOver25k(e.target.checked)}
                className="mt-1"
              />
              <span className="text-sm">
                <strong className="block text-[#0b1220]">
                  Non-FEC organization expecting &ge; $25,000/yr in gross receipts
                </strong>
                <span className="text-xs text-slate-600">
                  Relevant to IRS Section 527 Form 8871 (24-hour notice) and Form 8872 periodic
                  reports when not reporting to the FEC.
                </span>
              </span>
            </label>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <div className={`p-4 border-2 ${triggersFec ? 'border-[#1d4ed8] bg-blue-50' : 'border-slate-300 bg-slate-50'}`}>
              <p className="eyebrow text-[#1d4ed8]">FEDERAL ELECTION COMMISSION (FEC)</p>
              <h3 className="text-base font-bold text-[#0b1220] mt-1">
                {triggersFec
                  ? 'FEC Form 1 Required Within 10 Days of Trigger'
                  : 'No Federal Committee Trigger Indicated Yet'}
              </h3>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {triggersFec
                  ? 'Register via Form 1 (Statement of Organization) within 10 days after crossing the $1,000 federal activity or $5,000 exempt-activity threshold. Committees receiving/spending >= $50,000/yr must file electronically (FECFile+).'
                  : 'If you operate exclusively in state or local races and stay below federal thresholds, register with your state election authority rather than the FEC.'}
              </p>
            </div>

            <div className="p-4 border border-[#0b1220] bg-white space-y-1.5">
              <p className="eyebrow text-slate-500">INTERNAL REVENUE SERVICE (SECTION 527)</p>
              <ul className="text-xs text-slate-700 space-y-1.5 list-disc pl-4">
                <li>
                  <strong>EIN (Form SS-4):</strong> Required before opening your committee bank
                  depository (apply free directly at{' '}
                  <a
                    href="https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#1d4ed8] underline"
                  >
                    IRS.gov ↗
                  </a>
                  ).
                </li>
                <li>
                  <strong>Form 8871 (24-Hour Notice):</strong>{' '}
                  {triggersFec
                    ? 'Exempt under IRC § 527(i)(6) for committees required to report to the FEC.'
                    : stateOnlyOver25k
                      ? 'Generally required electronically within 24 hours of establishment unless covered by a statutory state/local exemption.'
                      : 'Check the $25,000 gross receipts exception and state-party reporting rules under IRC § 527.'}
                </li>
                <li>
                  <strong>Form 1120-POL:</strong> Check annual federal income tax filing if taxable
                  non-exempt income (e.g., bank interest) exceeds $100 in a tax year.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Step 2: Form 1 Line-by-Line Prep Worksheet */}
      <section className="border border-[#0b1220] bg-white">
        <div className="px-5 py-4 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-blue-400" />
            <div>
              <p className="eyebrow text-amber-300">STEP 02 · ORGANIZER PREPARATION PACKET (NOT SUBMITTED)</p>
              <h2 className="text-lg font-bold">FEC Form 1 — Statement of Organization Worksheet</h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button
              type="button"
              onClick={() => void copyPacket()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:bg-white/10 text-xs font-mono uppercase cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied!' : 'Copy Markdown'}</span>
            </button>
            <button
              type="button"
              onClick={downloadPacket}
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

        <div className="p-6 space-y-6">
          <div className="p-4 border border-amber-300 bg-amber-50 flex items-start gap-3 text-xs text-amber-950">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Explicit submission boundary:</strong> Filling out this worksheet prepares a
              structured reference sheet locally in your browser. Nothing is transmitted to
              PartyUp’s servers or to the FEC. Your treasurer transcribes these validated fields
              directly into official <strong>FECFile+</strong> or paper Form 1.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block md:col-span-2">
              <span className="block eyebrow text-slate-600 mb-1">Line 1 · Full Legal Committee Name *</span>
              <input
                type="text"
                value={committeeName}
                onChange={(e) => setCommitteeName(e.target.value)}
                placeholder="e.g. Lone Star Civic Party State Central Committee"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Line 5(d) · Party Scope</span>
              <select
                value={partyScope}
                onChange={(e) => setPartyScope(e.target.value as 'NAT' | 'STA' | 'LOC')}
                className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="LOC">Local / County Party Committee</option>
                <option value="STA">State Party Committee</option>
                <option value="NAT">National Party Committee</option>
              </select>
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Line 1 · Mailing Street Address *</span>
              <input
                type="text"
                value={street1}
                onChange={(e) => setStreet1(e.target.value)}
                placeholder="Street or PO Box"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">City *</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">State *</span>
                <select
                  value={stateCode}
                  onChange={(e) => setStateCode(e.target.value)}
                  className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {jurisdictionDataset.jurisdictions.map((j) => (
                    <option key={j.code} value={j.code}>
                      {j.code} — {j.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">ZIP *</span>
                <input
                  type="text"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="78701"
                  className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </label>
            </div>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Official Committee Email *</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="treasurer@yourparty.org"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Official Website URL</span>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://yourparty.org"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Party Name / Affiliation</span>
              <input
                type="text"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                placeholder="e.g. Independent / Reform / Custom"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Line 8 · Treasurer Full Name *</span>
              <input
                type="text"
                value={treasurerName}
                onChange={(e) => setTreasurerName(e.target.value)}
                placeholder="Required before accepting funds"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Treasurer Phone</span>
              <input
                type="tel"
                value={treasurerPhone}
                onChange={(e) => setTreasurerPhone(e.target.value)}
                placeholder="(555) 000-0000"
                className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Line 7 · Custodian of Records</span>
              <input
                type="text"
                value={custodianName}
                onChange={(e) => setCustodianName(e.target.value)}
                placeholder="Defaults to Treasurer if blank"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Line 9 · Bank Depository Name *</span>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Dedicated committee bank (requires EIN)"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Bank City &amp; State</span>
              <input
                type="text"
                value={bankCityState}
                onChange={(e) => setBankCityState(e.target.value)}
                placeholder="Austin, TX"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Expected FEC Classification</span>
              <select
                value={committeeType}
                onChange={(e) => setCommitteeType(e.target.value as 'X' | 'Y')}
                className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="X">Type X — Nonqualified Party (standard for new committees)</option>
                <option value="Y">Type Y — Qualified Party (after statutory qualification)</option>
              </select>
            </label>
          </div>

          {/* Readiness Validation Strip */}
          <div className="border-t border-slate-200 pt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {missingRequired.length === 0 ? (
              <div className="flex items-center gap-2 text-emerald-800 text-sm font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>All core Form 1 preparation fields populated — ready to transcribe into FECFile+.</span>
              </div>
            ) : (
              <div className="text-xs text-slate-600">
                <strong className="font-mono uppercase text-amber-800">
                  Missing before official Form 1 submission ({missingRequired.length}):
                </strong>{' '}
                {missingRequired.join(' · ')}
              </div>
            )}

            <a
              href="https://www.fec.gov/help-candidates-and-committees/filing-reports/electronic-filing/getting-started-fecfile-plus/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#0b1220] hover:bg-[#1d4ed8] text-white px-5 py-3 text-xs font-mono font-bold uppercase tracking-[0.08em] shrink-0 transition-colors"
            >
              <span>Continue to Official FECFile+</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
