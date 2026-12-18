'use client';

import { useState, useMemo } from 'react';
import { ArrowUpRight, Copy, Download, Landmark, Printer, ShieldAlert } from 'lucide-react';
import { jurisdictionDataset } from '@/lib/jurisdictions';

export function BankingResolutionClient() {
  const [committeeName, setCommitteeName] = useState('Civic Renewal Party Committee');
  const [jurisdiction, setJurisdiction] = useState('Texas');
  const [entityType, setEntityType] = useState<'unincorporated_527' | 'state_nonprofit_527'>('unincorporated_527');
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().slice(0, 10));
  const [chairName, setChairName] = useState('');
  const [treasurerName, setTreasurerName] = useState('');
  const [assistantTreasurer, setAssistantTreasurer] = useState('');
  const [secretaryName, setSecretaryName] = useState('');
  const [bankName, setBankName] = useState('');
  const [dualThreshold, setDualThreshold] = useState(500);
  const [federalAccount, setFederalAccount] = useState(true);
  const [nonfederalAccount, setNonfederalAccount] = useState(true);
  const [copied, setCopied] = useState(false);

  const resolutionDoc = useMemo(() => {
    const name = committeeName.trim() || '[FULL LEGAL COMMITTEE NAME]';
    const chair = chairName.trim() || '[CHAIR FULL LEGAL NAME]';
    const treas = treasurerName.trim() || '[TREASURER FULL LEGAL NAME]';
    const asst = assistantTreasurer.trim() || '[ASSISTANT TREASURER NAME — OPTIONAL]';
    const sec = secretaryName.trim() || '[SECRETARY FULL LEGAL NAME]';
    const bank = bankName.trim() || '[FINANCIAL INSTITUTION / CREDIT UNION NAME]';
    const orgForm =
      entityType === 'unincorporated_527'
        ? 'an unincorporated political organization operating under Internal Revenue Code Section 527'
        : `a ${jurisdiction} nonprofit political organization operating under Internal Revenue Code Section 527`;

    const accounts = [
      federalAccount ? '- **Federal Account** (for federal election receipts & disbursements regulated by the FEC; strictly segregated from nonfederal funds)' : '',
      nonfederalAccount ? `- **State / Nonfederal Account** (for ${jurisdiction} state and local election activity regulated by state law; never commingled with federal funds)` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `# ORGANIZATIONAL BANKING RESOLUTION & OFFICER INCUMBENCY CERTIFICATE
## ${name}
Status: ORGANIZER DRAFT — CONFIRM WITH BANK OFFICER & ELECTION COUNSEL
Jurisdiction: ${jurisdiction} | Adopted Date: ${meetingDate}

---

### RECITALS
WHEREAS, **${name}** (the "Committee") has been duly organized as ${orgForm} in ${jurisdiction}; and
WHEREAS, federal and state campaign finance statutes require that all political contributions and expenditures flow exclusively through dedicated committee depository account(s) opened under the Committee's own Employer Identification Number (EIN);

### RESOLVED, THAT:
1. **Depository Designation.** **${bank}** (the "Depository") is hereby designated as an official campaign depository of the Committee.
2. **Segregated Account Structure.** The Treasurer is authorized to open and maintain the following strictly segregated depository account(s) in the exact legal name of the Committee:
${accounts || '- Dedicated Political Committee Checking Account'}
3. **Authorized Signatories & Controls.** The following duly elected officers are certified as incumbent officers authorized to execute account agreements, endorse deposits, and transact banking business for the Committee:
   - **Treasurer (Primary Custodian & Signatory):** ${treas}
   - **Chair (Secondary Authorized Signatory):** ${chair}
   - **Assistant Treasurer:** ${asst}
   - **Secretary (Certifying Officer):** ${sec}
4. **Dual-Approval Disbursement Policy.** Any single check, wire, ACH, or debit exceeding **$${dualThreshold.toLocaleString()}** requires documented dual approval by the Treasurer and either the Chair or Secretary.
5. **No Personal Commingling & No Cash Over $100.** No Committee funds shall ever be commingled with personal funds of any officer or member (52 U.S.C. § 30102(b)(3)), and no federal account shall accept cash contributions exceeding $100 in the aggregate from any person (52 U.S.C. § 30123).
6. **Three-Year Statutory Retention.** Monthly bank statements, cancelled checks, deposit slips, and contributor backup documentation shall be preserved by the Treasurer for at least three (3) years from filing (11 CFR 104.14).

---

### OFFICER CERTIFICATION
We hereby certify that the foregoing resolution was duly adopted at a properly noticed meeting of the governing body of **${name}** on **${meetingDate}** at which a quorum was present, and remains in full force and effect.

- Chair Signature: _______________________________  Printed: ${chair}  Date: __________
- Treasurer Signature: ___________________________  Printed: ${treas}  Date: __________
- Secretary Signature: ___________________________  Printed: ${sec}  Date: __________
`;
  }, [
    committeeName,
    jurisdiction,
    entityType,
    meetingDate,
    chairName,
    treasurerName,
    assistantTreasurer,
    secretaryName,
    bankName,
    dualThreshold,
    federalAccount,
    nonfederalAccount,
  ]);

  async function copyDoc() {
    await navigator.clipboard.writeText(resolutionDoc);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function downloadDoc() {
    const blob = new Blob([resolutionDoc], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(committeeName || 'party').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-banking-resolution.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* IRS EIN & Bank Visit Cheat Sheet */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        <div className="border border-[#0b1220] bg-white p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow text-[#1d4ed8]">STEP A · FREE IRS EIN CHEAT SHEET</p>
            <a
              href="https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#1d4ed8] hover:underline"
            >
              <span>Apply at IRS.gov</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <h2 className="text-lg font-bold text-[#0b1220]">How to Select the Right Entity on Form SS-4 Online</h2>
          <ol className="text-xs text-slate-700 space-y-2 list-decimal pl-5 leading-relaxed">
            <li>
              Select <strong>View Additional Types, Including Tax-Exempt and Governmental Organizations</strong> (do NOT pick Sole Proprietor or LLC).
            </li>
            <li>
              Select <strong>Political Organization</strong> (IRC Section 527).
            </li>
            <li>
              Enter the <strong>Treasurer</strong> (or Chair) as the Responsible Party with their SSN/ITIN (the IRS uses this only to verify a real human applicant; it does not make the bank account personal).
            </li>
            <li>
              Download and save the PDF <strong>CP-575 EIN Confirmation Letter</strong> immediately — banks require this exact PDF!
            </li>
          </ol>
        </div>

        <div className="border border-[#0b1220] bg-white p-6 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800">
            <Landmark className="w-4 h-4" />
            <p className="eyebrow">STEP B · BANK BRANCH VISIT BINDER</p>
          </div>
          <h2 className="text-lg font-bold text-[#0b1220]">5 Documents Every Bank Officer Asks For</h2>
          <ul className="text-xs text-slate-700 space-y-2 list-disc pl-5 leading-relaxed">
            <li><strong>IRS CP-575 EIN Letter</strong> matching the exact committee legal name.</li>
            <li><strong>Signed Banking Resolution &amp; Officer Incumbency Certificate</strong> (generated below).</li>
            <li><strong>Adopted Party Bylaws / Founding Minutes</strong> naming Chair, Treasurer, and Secretary.</li>
            <li><strong>Government-issued photo IDs</strong> for all signers (Treasurer + Chair present together if required by the bank’s FinCEN/KYC policy).</li>
            <li><strong>FEC Form 1 or State Committee Filing</strong> (if already filed; note FEC Form 1 Line 9 asks for your bank name, so you may need to open the account first and file Form 1 immediately afterward within 10 days of trigger).</li>
          </ul>
        </div>
      </section>

      {/* Interactive Resolution Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 border border-[#0b1220] bg-white p-5 space-y-4 h-fit no-print">
          <p className="eyebrow text-[#1d4ed8]">RESOLUTION DETAILS</p>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Exact Legal Committee Name</span>
            <input
              type="text"
              value={committeeName}
              onChange={(e) => setCommitteeName(e.target.value)}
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
                <option value="United States">United States</option>
                {jurisdictionDataset.jurisdictions.map((j) => (
                  <option key={j.code} value={j.name}>
                    {j.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Adoption Date</span>
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </label>
          </div>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Organizational Form</span>
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value as typeof entityType)}
              className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="unincorporated_527">Unincorporated Political Association (Section 527)</option>
              <option value="state_nonprofit_527">State-Incorporated Nonprofit Political Org (527)</option>
            </select>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Bank / Credit Union Name</span>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="e.g. Amalgamated Bank / Local Credit Union"
              className="w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Chair Full Name</span>
              <input
                type="text"
                value={chairName}
                onChange={(e) => setChairName(e.target.value)}
                placeholder="Chair"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Treasurer Full Name</span>
              <input
                type="text"
                value={treasurerName}
                onChange={(e) => setTreasurerName(e.target.value)}
                placeholder="Treasurer"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Assistant Treasurer</span>
              <input
                type="text"
                value={assistantTreasurer}
                onChange={(e) => setAssistantTreasurer(e.target.value)}
                placeholder="Recommended backup"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">Secretary Full Name</span>
              <input
                type="text"
                value={secretaryName}
                onChange={(e) => setSecretaryName(e.target.value)}
                placeholder="Certifying officer"
                className="w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>

          <label className="block">
            <span className="block eyebrow text-slate-600 mb-1">Dual-Approval Threshold ($)</span>
            <input
              type="number"
              min={50}
              step={50}
              value={dualThreshold}
              onChange={(e) => setDualThreshold(Number(e.target.value))}
              className="w-full border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </label>

          <div className="space-y-2 pt-2 border-t border-slate-200 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={federalAccount}
                onChange={(e) => setFederalAccount(e.target.checked)}
              />
              <span>Authorize segregated <strong>Federal Account</strong> (FEC-regulated)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={nonfederalAccount}
                onChange={(e) => setNonfederalAccount(e.target.checked)}
              />
              <span>Authorize segregated <strong>State / Nonfederal Account</strong></span>
            </label>
          </div>

          <div className="p-3 bg-amber-50 border border-amber-300 flex items-start gap-2 text-xs text-amber-950">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              Many banks also require signing their own internal banking-resolution form; bringing
              this adopted resolution accelerates commercial onboarding.
            </p>
          </div>
        </section>

        <section className="lg:col-span-7 border border-[#0b1220] bg-white flex flex-col">
          <div className="px-5 py-3.5 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-2 no-print">
            <span className="eyebrow text-amber-300">FOUNDING RESOLUTION · PRINTABLE DRAFT</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void copyDoc()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:bg-white/10 text-xs font-mono uppercase cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={downloadDoc}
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

          <pre className="p-6 text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed text-[#0b1220] overflow-x-auto flex-1">
            {resolutionDoc}
          </pre>
        </section>
      </div>
    </div>
  );
}
