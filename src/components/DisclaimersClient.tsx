'use client';

import { useState, useMemo } from 'react';
import { Check, Copy, FileWarning, ShieldAlert } from 'lucide-react';

type Medium =
  | 'website_email'
  | 'print_not_authorized'
  | 'print_authorized'
  | 'fundraising_checkout'
  | 'independent_expenditure';

export function DisclaimersClient() {
  const [committeeName, setCommitteeName] = useState('Civic Renewal State Party Committee');
  const [websiteOrAddress, setWebsiteOrAddress] = useState('civicrenewalparty.org');
  const [candidateName, setCandidateName] = useState('');
  const [medium, setMedium] = useState<Medium>('fundraising_checkout');
  const [includeIrs6113, setIncludeIrs6113] = useState(true);
  const [includeBestEfforts, setIncludeBestEfforts] = useState(true);
  const [copiedKey, setCopiedKey] = useState('');

  const outputs = useMemo(() => {
    const name = committeeName.trim() || '[FULL LEGAL COMMITTEE NAME]';
    const contact = websiteOrAddress.trim() || '[PERMANENT STREET ADDRESS, PHONE, OR WEBSITE]';
    const cand = candidateName.trim() || '[CANDIDATE NAME]';

    let paidForBy = '';
    let citation = '52 U.S.C. § 30120 & 11 CFR 110.11';

    if (medium === 'website_email') {
      paidForBy = `Paid for by ${name} (${contact}) and not authorized by any candidate or candidate's committee.`;
      citation = '11 CFR 110.11(a)(1) & (b)(3) — Public websites & 500+ substantially similar emails';
    } else if (medium === 'print_not_authorized') {
      paidForBy = `Paid for by ${name}, ${contact}. Not authorized by any candidate or candidate's committee.`;
      citation = '11 CFR 110.11(b)(3) & (c)(2) — Printed communication (requires printed box, >=12pt for standard mailers, high contrast)';
    } else if (medium === 'print_authorized') {
      paidForBy = `Paid for by ${name} and authorized by ${cand}.`;
      citation = '11 CFR 110.11(b)(2) & (c)(2) — Paid by party committee, authorized by candidate';
    } else if (medium === 'independent_expenditure') {
      paidForBy = `Paid for by ${name} (${contact}), which is responsible for the content of this advertising. Not authorized by any candidate or candidate's committee.`;
      citation = '11 CFR 110.11(b)(3) & (c)(4) — Independent expenditure communication';
    } else {
      paidForBy = `Paid for by ${name} (${contact}) and not authorized by any candidate or candidate's committee.`;
      citation = '11 CFR 110.11 + 11 CFR 104.7 (Best Efforts) + IRC § 6113 (Tax Non-Deductibility)';
    }

    const irsNotice = `Contributions or gifts to ${name} are not deductible as charitable contributions for federal income tax purposes.`;
    const bestEffortsNotice =
      'Federal law requires us to use our best efforts to collect and report the name, mailing address, occupation, and name of employer of individuals whose contributions exceed $200 in a calendar year.';

    const attestations = [
      'I am a U.S. citizen or lawfully admitted permanent resident (i.e., green card holder).',
      'This contribution is made from my own funds, and funds are not being provided to me by another person or entity for the purpose of making this contribution.',
      'I am making this contribution with my own personal credit card and not with a corporate or business credit card or a card issued to another person.',
      'I am not a federal government contractor.',
      'I am at least eighteen years old.',
    ];

    const htmlSnippet = `<div class="fec-disclaimer" style="border:1px solid #0b1220;padding:12px 16px;font-size:13px;line-height:1.5;background:#ffffff;color:#0b1220;">
  <p style="margin:0 0 6px;font-weight:700;">${paidForBy}</p>${
    includeIrs6113 ? `\n  <p style="margin:0 0 6px;">${irsNotice}</p>` : ''
  }${
    includeBestEfforts && (medium === 'fundraising_checkout' || medium === 'website_email')
      ? `\n  <p style="margin:0;">${bestEffortsNotice}</p>`
      : ''
  }
</div>`;

    return { paidForBy, citation, irsNotice, bestEffortsNotice, attestations, htmlSnippet };
  }, [committeeName, websiteOrAddress, candidateName, medium, includeIrs6113, includeBestEfforts]);

  async function copy(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="lg:col-span-5 border border-[#0b1220] bg-white p-5 space-y-4 h-fit">
        <div className="flex items-center gap-2 text-[#1d4ed8]">
          <FileWarning className="w-5 h-5" />
          <p className="eyebrow">COMMUNICATION PARAMETERS</p>
        </div>

        <label className="block">
          <span className="block eyebrow text-slate-600 mb-1">Full Legal Committee Name *</span>
          <input
            type="text"
            value={committeeName}
            onChange={(e) => setCommitteeName(e.target.value)}
            className="w-full border border-slate-300 px-3 py-2 text-sm"
          />
          <span className="text-[11px] text-slate-500 mt-1 block">
            Must match the exact name registered on FEC Form 1 (or state filing).
          </span>
        </label>

        <label className="block">
          <span className="block eyebrow text-slate-600 mb-1">
            Website URL, Street Address, or Phone *
          </span>
          <input
            type="text"
            value={websiteOrAddress}
            onChange={(e) => setWebsiteOrAddress(e.target.value)}
            placeholder="yourparty.org or 123 Main St, Austin, TX 78701"
            className="w-full border border-slate-300 px-3 py-2 text-sm"
          />
          <span className="text-[11px] text-slate-500 mt-1 block">
            Required by 11 CFR 110.11(b)(3) for communications not authorized by a candidate.
          </span>
        </label>

        <label className="block">
          <span className="block eyebrow text-slate-600 mb-1">Communication Format</span>
          <select
            value={medium}
            onChange={(e) => setMedium(e.target.value as Medium)}
            className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="fundraising_checkout">Fundraising Page / Contribution Form</option>
            <option value="website_email">Public Website Footer / Mass Email (500+)</option>
            <option value="print_not_authorized">Print Mailer / Flyer (Not Candidate-Authorized)</option>
            <option value="print_authorized">Print Mailer / Flyer (Authorized by Candidate)</option>
            <option value="independent_expenditure">Independent Expenditure Ad</option>
          </select>
        </label>

        {medium === 'print_authorized' && (
          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Authorizing Candidate / Committee</span>
            <input
              type="text"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="e.g. Jane Doe for Congress"
              className="w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        )}

        <div className="space-y-2 pt-2 border-t border-slate-200">
          <label className="flex items-start gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={includeIrs6113}
              onChange={(e) => setIncludeIrs6113(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <strong>Include IRS § 6113 non-deductibility notice</strong> (mandatory for Section
              527 orgs with &gt;$100k annual gross receipts; recommended from Day 1)
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={includeBestEfforts}
              onChange={(e) => setIncludeBestEfforts(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              <strong>Include 11 CFR 104.7 Best-Efforts solicitation language</strong> (required on
              fundraising forms to establish compliance for &gt;$200 donor occupation/employer)
            </span>
          </label>
        </div>

        <div className="p-3.5 bg-amber-50 border border-amber-300 flex items-start gap-2 text-xs text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            State-only communications and TV/radio “stand by your ad” spots carry additional
            state-specific or broadcast spoken disclaimer rules. Verify with counsel before paid
            media buys.
          </p>
        </div>
      </section>

      <section className="lg:col-span-7 space-y-6">
        {/* Visual Boxed Preview */}
        <div className="border border-[#0b1220] bg-white">
          <div className="px-5 py-3.5 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-emerald-300">STATUTORY BOXED PREVIEW</p>
              <p className="text-xs text-slate-300 font-mono mt-0.5">{outputs.citation}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                void copy(
                  'plain',
                  [
                    outputs.paidForBy,
                    includeIrs6113 ? outputs.irsNotice : '',
                    includeBestEfforts ? outputs.bestEffortsNotice : '',
                  ]
                    .filter(Boolean)
                    .join('\n\n'),
                )
              }
              className="inline-flex items-center gap-1.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white px-3 py-1.5 text-xs font-mono font-bold uppercase cursor-pointer"
            >
              {copiedKey === 'plain' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === 'plain' ? 'Copied Text' : 'Copy Plain Text'}</span>
            </button>
          </div>

          <div className="p-6 bg-[#f8fafc] space-y-4">
            <div className="border-2 border-[#0b1220] bg-white p-4 text-center space-y-2">
              <p className="text-sm font-bold text-[#0b1220]">{outputs.paidForBy}</p>
            </div>
            {includeIrs6113 && (
              <p className="text-xs text-slate-700 leading-relaxed">{outputs.irsNotice}</p>
            )}
            {includeBestEfforts &&
              (medium === 'fundraising_checkout' || medium === 'website_email') && (
                <p className="text-xs text-slate-700 leading-relaxed">{outputs.bestEffortsNotice}</p>
              )}
          </div>
        </div>

        {/* Ready-to-Paste HTML */}
        <div className="border border-[#0b1220] bg-white">
          <div className="px-5 py-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
            <span className="eyebrow text-slate-700">READY-TO-PASTE HTML SNIPPET</span>
            <button
              type="button"
              onClick={() => void copy('html', outputs.htmlSnippet)}
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#1d4ed8] hover:underline cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'html' ? 'Copied HTML!' : 'Copy HTML'}</span>
            </button>
          </div>
          <pre className="p-4 text-xs font-mono overflow-x-auto text-[#0b1220] bg-white">
            {outputs.htmlSnippet}
          </pre>
        </div>

        {/* Mandatory 5-Point Donor Eligibility Attestation */}
        <div className="border border-[#0b1220] bg-white">
          <div className="px-5 py-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
            <div>
              <span className="eyebrow text-[#1d4ed8] block">DONATION CHECKOUT COMPLIANCE</span>
              <strong className="text-sm text-[#0b1220]">
                5-Point Federal Donor Eligibility Attestations (52 U.S.C. §§ 30118–30122)
              </strong>
            </div>
            <button
              type="button"
              onClick={() =>
                void copy(
                  'attest',
                  'By contributing, I confirm that the following statements are true and accurate:\n' +
                    outputs.attestations.map((a) => `- ${a}`).join('\n'),
                )
              }
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#1d4ed8] hover:underline cursor-pointer shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedKey === 'attest' ? 'Copied!' : 'Copy List'}</span>
            </button>
          </div>
          <ol className="p-5 space-y-2 text-xs text-slate-700 list-decimal pl-9">
            {outputs.attestations.map((a) => (
              <li key={a} className="leading-relaxed">
                {a}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
