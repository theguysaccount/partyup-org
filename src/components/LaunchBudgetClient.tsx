'use client';

import { useState, useMemo } from 'react';
import { AlertTriangle, Download, Wallet } from 'lucide-react';
import { formatUsd } from '@/lib/fec-data';

interface BudgetRow {
  id: string;
  category: string;
  item: string;
  amount: number;
}

const DEFAULT_ROWS: BudgetRow[] = [
  { id: 'domain', category: 'Core Infrastructure', item: 'Domain, DNS, SPF/DMARC email & web hosting (annual)', amount: 300 },
  { id: 'security', category: 'Core Infrastructure', item: 'Hardware MFA security keys for officers (CISA baseline)', amount: 250 },
  { id: 'compliance_sw', category: 'Core Infrastructure', item: 'Compliance accounting / FECFile+ bookkeeping setup', amount: 1200 },
  { id: 'counsel', category: 'Legal & Governance', item: 'Election counsel review (bylaws, Form 1, state rules)', amount: 3500 },
  { id: 'state_fees', category: 'Legal & Governance', item: 'State filings, notary & registered agent fees', amount: 500 },
  { id: 'petition_print', category: 'Ballot Access & Field', item: 'Official petition printing, clipboards & training packets', amount: 2000 },
  { id: 'voter_file', category: 'Ballot Access & Field', item: 'Official voter file purchase & signature validity audit', amount: 1500 },
  { id: 'events', category: 'Ballot Access & Field', item: 'Founding convention / county organizing venue rentals', amount: 1500 },
  { id: 'paid_field', category: 'Ballot Access & Field', item: 'Optional paid circulator / field organizer stipends (set $0 if volunteer)', amount: 0 },
];

export function LaunchBudgetClient() {
  const [rows, setRows] = useState<BudgetRow[]>(DEFAULT_ROWS);
  const [customName, setCustomName] = useState('');
  const [customAmt, setCustomAmt] = useState('');

  // Editable donor pyramid counts
  const [donors25, setDonors25] = useState(80);
  const [donors100, setDonors100] = useState(40);
  const [donors500, setDonors500] = useState(10);
  const [donors2500, setDonors2500] = useState(1);
  const [donors10000, setDonors10000] = useState(0);

  const totalBudget = useMemo(
    () => rows.reduce((sum, r) => sum + (Number.isFinite(r.amount) ? Math.max(0, r.amount) : 0), 0),
    [rows],
  );

  const raisedTotal = useMemo(
    () =>
      Math.max(0, donors25) * 25 +
      Math.max(0, donors100) * 100 +
      Math.max(0, donors500) * 500 +
      Math.max(0, donors2500) * 2500 +
      Math.max(0, donors10000) * 10000,
    [donors25, donors100, donors500, donors2500, donors10000],
  );

  const totalDonors =
    Math.max(0, donors25) +
    Math.max(0, donors100) +
    Math.max(0, donors500) +
    Math.max(0, donors2500) +
    Math.max(0, donors10000);

  const itemizedDonors = Math.max(0, donors500) + Math.max(0, donors2500) + Math.max(0, donors10000);
  const gap = raisedTotal - totalBudget;

  function updateRow(id: string, val: number) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, amount: Math.max(0, val || 0) } : r)));
  }

  function addCustomLine(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(customAmt);
    if (!customName.trim() || !Number.isFinite(amt) || amt < 0) return;
    setRows((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, category: 'Custom Line', item: customName.trim(), amount: amt },
    ]);
    setCustomName('');
    setCustomAmt('');
  }

  function exportCsv() {
    const lines = [
      'section,category,item,amount_usd',
      ...rows.map((r) => `budget,"${r.category}","${r.item.replace(/"/g, '""')}",${r.amount}`),
      `budget,TOTAL,Total Planned Launch Budget,${totalBudget}`,
      `fundraising,Donor Pyramid,"$25 grassroots donors (${donors25})",${donors25 * 25}`,
      `fundraising,Donor Pyramid,"$100 founding members (${donors100})",${donors100 * 100}`,
      `fundraising,Donor Pyramid,"$500 itemized donors (${donors500})",${donors500 * 500}`,
      `fundraising,Donor Pyramid,"$2,500 major supporters (${donors2500})",${donors2500 * 2500}`,
      `fundraising,Donor Pyramid,"$10,000 state-party cap donors (${donors10000})",${donors10000 * 10000}`,
      `fundraising,TOTAL,Total Modeled Fundraising (${totalDonors} donors),${raisedTotal}`,
    ];
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'partyup-launch-budget-model.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Top KPI + Statutory Trigger Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#0b1220] bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <p className="eyebrow text-slate-500">Modeled Launch Budget</p>
          <p className="text-2xl font-black font-mono text-[#0b1220] mt-1">{formatUsd(totalBudget)}</p>
          <p className="text-xs text-slate-500 mt-1">All line items user-editable</p>
        </div>
        <div className="p-5">
          <p className="eyebrow text-slate-500">Modeled Fundraising</p>
          <p className="text-2xl font-black font-mono text-[#1d4ed8] mt-1">{formatUsd(raisedTotal)}</p>
          <p className="text-xs text-slate-500 mt-1">{totalDonors.toLocaleString()} modeled donors</p>
        </div>
        <div className="p-5">
          <p className="eyebrow text-slate-500">Funding Surplus / Gap</p>
          <p
            className={`text-2xl font-black font-mono mt-1 ${
              gap >= 0 ? 'text-emerald-800' : 'text-red-700'
            }`}
          >
            {gap >= 0 ? `+${formatUsd(gap)}` : formatUsd(gap)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {gap >= 0 ? 'Covers modeled plan' : 'Add donors or trim expenses'}
          </p>
        </div>
        <div className="p-5">
          <p className="eyebrow text-slate-500">Schedule A Itemizations</p>
          <p className="text-2xl font-black font-mono text-[#0b1220] mt-1">{itemizedDonors}</p>
          <p className="text-xs text-slate-500 mt-1">Donors &gt; $200 requiring occupation/employer</p>
        </div>
      </section>

      {/* Dynamic Statutory Trigger Alerts */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div
          className={`p-4 border text-xs ${
            Math.max(totalBudget, raisedTotal) > 1000
              ? 'border-[#1d4ed8] bg-blue-50 text-blue-950'
              : 'border-slate-300 bg-white text-slate-600'
          }`}
        >
          <strong className="font-mono uppercase block mb-1">FEC $1,000 Registration Trigger</strong>
          {Math.max(totalBudget, raisedTotal) > 1000
            ? 'CROSSED (if federal activity): File FEC Form 1 within 10 days of exceeding $1,000 in federal contributions or expenditures.'
            : 'Below $1,000 federal registration threshold.'}
        </div>
        <div
          className={`p-4 border text-xs ${
            Math.max(totalBudget, raisedTotal) >= 25000
              ? 'border-amber-400 bg-amber-50 text-amber-950'
              : 'border-slate-300 bg-white text-slate-600'
          }`}
        >
          <strong className="font-mono uppercase block mb-1">IRS Section 527 $25,000 Gate</strong>
          {Math.max(totalBudget, raisedTotal) >= 25000
            ? 'CROSSED: Non-FEC committees >= $25,000/yr check IRS Form 8871 (24-hr notice) & Form 8872. FEC filers are exempt under IRC § 527(i)(6).'
            : 'Below $25,000 IRS Form 8871 gross-receipts threshold.'}
        </div>
        <div
          className={`p-4 border text-xs ${
            Math.max(totalBudget, raisedTotal) >= 50000
              ? 'border-red-400 bg-red-50 text-red-950'
              : 'border-slate-300 bg-white text-slate-600'
          }`}
        >
          <strong className="font-mono uppercase block mb-1 flex items-center gap-1">
            {Math.max(totalBudget, raisedTotal) >= 50000 && <AlertTriangle className="w-3.5 h-3.5" />}
            <span>FEC $50,000 Mandatory E-Filing</span>
          </strong>
          {Math.max(totalBudget, raisedTotal) >= 50000
            ? 'TRIGGERED: Federal committees raising or spending >= $50,000/yr MUST file electronically via FECFile+ (11 CFR 104.18).'
            : 'Below $50,000 mandatory electronic filing threshold (e-filing still strongly recommended).'}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editable Expense Budget */}
        <section className="lg:col-span-7 border border-[#0b1220] bg-white">
          <div className="px-5 py-4 bg-[#0b1220] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-blue-400" />
              <h2 className="text-base font-bold">Editable Expense Assumptions (USD)</h2>
            </div>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-mono font-bold uppercase cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {rows.map((r) => (
              <div key={r.id} className="px-5 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="eyebrow text-slate-400 block">{r.category}</span>
                  <span className="text-sm text-[#0b1220]">{r.item}</span>
                </div>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={r.amount}
                  onChange={(e) => updateRow(r.id, Number(e.target.value))}
                  aria-label={r.item}
                  className="w-28 border border-slate-300 px-2.5 py-1.5 text-right text-sm font-mono shrink-0"
                />
              </div>
            ))}
          </div>

          <form onSubmit={addCustomLine} className="p-4 bg-[#f8fafc] border-t border-slate-200 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Add custom expense line (e.g. Digital ads, state filing fee)…"
              className="flex-1 border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={0}
              value={customAmt}
              onChange={(e) => setCustomAmt(e.target.value)}
              placeholder="$ USD"
              className="w-28 border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#0b1220] hover:bg-[#1d4ed8] text-white text-xs font-mono font-bold uppercase cursor-pointer"
            >
              Add Line
            </button>
          </form>
        </section>

        {/* Donor Pyramid Modeler */}
        <section className="lg:col-span-5 border border-[#0b1220] bg-white p-5 space-y-4 h-fit">
          <div>
            <p className="eyebrow text-[#1d4ed8]">FUNDRAISING ARITHMETIC</p>
            <h2 className="text-lg font-bold text-[#0b1220] mt-0.5">Donor Pyramid Modeler</h2>
            <p className="text-xs text-slate-600 mt-1">
              Test how many supporters at each legal tier cover your launch budget (2025–2026 federal
              state-party individual cap is $10,000/yr; national main account cap is $44,300/yr).
            </p>
          </div>

          <div className="space-y-3">
            {[
              { label: '$25 Grassroots Donors (Unitemized)', val: donors25, set: setDonors25, unit: 25 },
              { label: '$100 Founding Members (Unitemized)', val: donors100, set: setDonors100, unit: 100 },
              { label: '$500 Supporters (Itemized >$200)', val: donors500, set: setDonors500, unit: 500 },
              { label: '$2,500 Anchor Donors (Itemized)', val: donors2500, set: setDonors2500, unit: 2500 },
              { label: '$10,000 State-Party Max Donors (Itemized)', val: donors10000, set: setDonors10000, unit: 10000 },
            ].map((tier) => (
              <div key={tier.label} className="p-3 border border-slate-200 bg-[#f8fafc] flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#0b1220] block">{tier.label}</span>
                  <span className="text-[11px] font-mono text-slate-500">
                    Subtotal: {formatUsd(Math.max(0, tier.val) * tier.unit)}
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={tier.val}
                  onChange={(e) => tier.set(Math.max(0, Number(e.target.value) || 0))}
                  className="w-20 border border-slate-300 bg-white px-2.5 py-1.5 text-right font-mono text-sm"
                />
              </div>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-200">
            <strong>Zero fabricated benchmarks:</strong> Default values are editable starting
            placeholders — adjust every line to match actual vendor quotes in your state.
          </p>
        </section>
      </div>
    </div>
  );
}
