'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Scale, ShieldAlert } from 'lucide-react';
import {
  FEC_CONTRIBUTION_LIMITS_2025_2026,
  PROHIBITED_FEDERAL_SOURCES,
} from '@/data/fec-rules';

type DonorChoice =
  | 'individual'
  | 'multicandidate_pac'
  | 'nonmulticandidate_pac'
  | 'candidate_committee'
  | 'state_local_party'
  | 'national_party'
  | 'corporation_or_union'
  | 'foreign_national'
  | 'federal_contractor';

type AccountChoice =
  | 'state_local_party'
  | 'national_party_main'
  | 'national_party_specialized'
  | 'candidate';

const NUMERIC_LIMITS: Record<string, Record<AccountChoice, { max: number | null; label: string; period: string; note: string }>> = {
  individual: {
    state_local_party: {
      max: 10000,
      label: '$10,000 per calendar year (combined)',
      period: 'Calendar year (combined across state, district & local federal accounts)',
      note: 'Itemize name, address, occupation, and employer once aggregate exceeds $200/year.',
    },
    national_party_main: {
      max: 44300,
      label: '$44,300 per calendar year',
      period: 'Calendar year (indexed for inflation for 2025–2026)',
      note: 'National committee, Senate campaign committee, and House campaign committee each carry separate limits.',
    },
    national_party_specialized: {
      max: 132900,
      label: '$132,900 per specialized account, per year',
      period: 'Per account, per calendar year (300% of main national party limit)',
      note: 'Applies to (i) presidential nominating convention (national party committee only), (ii) headquarters buildings, and (iii) election recounts/legal contests.',
    },
    candidate: {
      max: 3500,
      label: '$3,500 per election',
      period: 'Per election (Primary and General count separately)',
      note: 'Indexed for inflation for 2025–2026.',
    },
  },
  multicandidate_pac: {
    state_local_party: {
      max: 5000,
      label: '$5,000 per calendar year (combined)',
      period: 'Calendar year (combined across state, district & local federal accounts)',
      note: 'Multicandidate status requires 6+ months registered, 51+ donors, and contributions to 5+ federal candidates.',
    },
    national_party_main: {
      max: 15000,
      label: '$15,000 per calendar year',
      period: 'Calendar year (not inflation-indexed)',
      note: 'Separate limit for national committee, DSCC/NRSC, and DCCC/NRCC equivalents.',
    },
    national_party_specialized: {
      max: 45000,
      label: '$45,000 per specialized account, per year',
      period: 'Per account, per calendar year',
      note: 'Applies to convention, headquarters, and recount/legal accounts.',
    },
    candidate: {
      max: 5000,
      label: '$5,000 per election',
      period: 'Per election',
      note: 'Standard multicandidate PAC candidate limit.',
    },
  },
  nonmulticandidate_pac: {
    state_local_party: {
      max: 10000,
      label: '$10,000 per calendar year (combined)',
      period: 'Calendar year',
      note: 'Nonmulticandidate PACs follow the individual limit schedule.',
    },
    national_party_main: {
      max: 44300,
      label: '$44,300 per calendar year',
      period: 'Calendar year',
      note: 'Indexed for 2025–2026.',
    },
    national_party_specialized: {
      max: 132900,
      label: '$132,900 per specialized account, per year',
      period: 'Per account, per calendar year',
      note: 'Indexed for 2025–2026.',
    },
    candidate: {
      max: 3500,
      label: '$3,500 per election',
      period: 'Per election',
      note: 'Indexed for 2025–2026.',
    },
  },
  candidate_committee: {
    state_local_party: {
      max: null,
      label: 'Unlimited transfers',
      period: 'No annual cap on transfers of campaign funds to party committees',
      note: 'Authorized under 11 CFR 113.2(c); federal funds only.',
    },
    national_party_main: {
      max: null,
      label: 'Unlimited transfers',
      period: 'No annual cap on transfers of campaign funds to party committees',
      note: 'Authorized under 11 CFR 113.2(c); federal funds only.',
    },
    national_party_specialized: {
      max: null,
      label: 'Unlimited transfers',
      period: 'No annual cap',
      note: 'Verify specialized account rules before accepting.',
    },
    candidate: {
      max: 2000,
      label: '$2,000 per election',
      period: 'Per election',
      note: 'Applies to contributions from one federal candidate committee to another.',
    },
  },
  state_local_party: {
    state_local_party: {
      max: null,
      label: 'Unlimited transfers',
      period: 'Between federal accounts of affiliated party committees',
      note: 'Must use federally permissible funds for federal account transfers.',
    },
    national_party_main: {
      max: null,
      label: 'Unlimited transfers',
      period: 'Federal funds only',
      note: 'Verify affiliation status under 11 CFR 110.3.',
    },
    national_party_specialized: {
      max: null,
      label: 'Unlimited transfers',
      period: 'Federal funds only',
      note: 'Confirm account eligibility.',
    },
    candidate: {
      max: 5000,
      label: '$5,000 per election (combined)',
      period: 'Per election (qualified/multicandidate party limit)',
      note: 'Nonqualified party committees are limited to $3,500 per election until qualified.',
    },
  },
  national_party: {
    state_local_party: {
      max: null,
      label: 'Unlimited transfers',
      period: 'Federal funds only',
      note: 'Standard party-to-party federal transfer rule.',
    },
    national_party_main: {
      max: null,
      label: 'Unlimited transfers',
      period: 'Federal funds only',
      note: 'Standard party-to-party federal transfer rule.',
    },
    national_party_specialized: {
      max: null,
      label: 'Unlimited transfers',
      period: 'Federal funds only',
      note: 'Standard party-to-party federal transfer rule.',
    },
    candidate: {
      max: 5000,
      label: '$5,000 per election (plus $62,000 combined Senate limit)',
      period: 'Per election (Senate combined national + senatorial committee cap: $62,000)',
      note: 'Separate from coordinated party expenditure authority under 52 U.S.C. § 30116(d).',
    },
  },
};

export function ContributionScreenerClient() {
  const [donor, setDonor] = useState<DonorChoice>('individual');
  const [recipient, setRecipient] = useState<AccountChoice>('state_local_party');
  const [amount, setAmount] = useState<number>(2500);
  const [paymentMethod, setPaymentMethod] = useState<'check_card_ach' | 'cash'>('check_card_ach');

  const isProhibited =
    donor === 'corporation_or_union' ||
    donor === 'foreign_national' ||
    donor === 'federal_contractor';

  const rule = !isProhibited ? NUMERIC_LIMITS[donor]?.[recipient] : null;
  const exceedsCash = paymentMethod === 'cash' && amount > 100;
  const exceedsCap = !isProhibited && rule?.max !== null && rule !== undefined && amount > (rule?.max ?? Infinity);
  const requiresItemization = !isProhibited && donor === 'individual' && amount > 200;

  return (
    <div className="space-y-10">
      {/* Interactive Screener */}
      <section className="border border-[#0b1220] bg-white">
        <div className="px-5 py-4 bg-[#0b1220] text-white flex items-center gap-2.5">
          <Scale className="w-5 h-5 text-blue-400" />
          <div>
            <p className="eyebrow text-blue-300">INTERACTIVE FEDERAL COMPLIANCE SCREENER</p>
            <h2 className="text-lg font-bold">Check a 2025–2026 Federal Contribution</h2>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">1. Source / Donor Type</span>
              <select
                value={donor}
                onChange={(e) => setDonor(e.target.value as DonorChoice)}
                className="w-full border border-slate-300 px-3 py-2.5 text-sm bg-white"
              >
                <option value="individual">Individual (U.S. Citizen or Green Card Holder)</option>
                <option value="multicandidate_pac">PAC — Multicandidate</option>
                <option value="nonmulticandidate_pac">PAC — Nonmulticandidate</option>
                <option value="candidate_committee">Federal Candidate Committee</option>
                <option value="state_local_party">State / District / Local Party Committee</option>
                <option value="national_party">National Party Committee</option>
                <option value="corporation_or_union">Corporation / Labor Union Treasury</option>
                <option value="foreign_national">Foreign National (Non-Permanent Resident)</option>
                <option value="federal_contractor">Federal Government Contractor</option>
              </select>
            </label>

            <label className="block">
              <span className="block eyebrow text-slate-600 mb-1">2. Recipient Federal Account</span>
              <select
                value={recipient}
                onChange={(e) => setRecipient(e.target.value as AccountChoice)}
                className="w-full border border-slate-300 px-3 py-2.5 text-sm bg-white"
              >
                <option value="state_local_party">State, District, or Local Party Committee (Federal Account)</option>
                <option value="national_party_main">National Party Committee (Main Account)</option>
                <option value="national_party_specialized">National Party Specialized Account (HQ / Recount / Convention)</option>
                <option value="candidate">Federal Candidate Committee</option>
              </select>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">3. Aggregate Amount (USD)</span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full border border-slate-300 px-3 py-2.5 text-sm font-mono"
                />
              </label>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">4. Payment Method</span>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as 'check_card_ach' | 'cash')}
                  className="w-full border border-slate-300 px-3 py-2.5 text-sm bg-white"
                >
                  <option value="check_card_ach">Check / Card / ACH / Wire</option>
                  <option value="cash">Physical Currency (Cash)</option>
                </select>
              </label>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            {isProhibited ? (
              <div className="p-5 border-2 border-red-700 bg-red-50 space-y-3">
                <div className="flex items-center gap-2 text-red-800">
                  <ShieldAlert className="w-5 h-5" />
                  <span className="eyebrow font-bold">PROHIBITED FEDERAL SOURCE</span>
                </div>
                <h3 className="text-xl font-black text-red-950">Do Not Deposit Into a Federal Party Account</h3>
                <p className="text-sm text-red-900 leading-relaxed">
                  {donor === 'corporation_or_union' &&
                    '52 U.S.C. § 30118 prohibits direct corporate and labor union general treasury contributions to federal political party committees.'}
                  {donor === 'foreign_national' &&
                    '52 U.S.C. § 30121 strictly prohibits foreign nationals (other than lawful permanent residents) from contributing to any federal, state, or local election in the U.S.'}
                  {donor === 'federal_contractor' &&
                    '52 U.S.C. § 30119 prohibits federal government contractors from making contributions to any federal political committee while negotiating or performing a federal contract.'}
                </p>
              </div>
            ) : exceedsCash ? (
              <div className="p-5 border-2 border-red-700 bg-red-50 space-y-3">
                <div className="flex items-center gap-2 text-red-800">
                  <ShieldAlert className="w-5 h-5" />
                  <span className="eyebrow font-bold">EXCEEDS $100 FEDERAL CASH CAP</span>
                </div>
                <h3 className="text-xl font-black text-red-950">Cash Limit Violated (52 U.S.C. § 30123)</h3>
                <p className="text-sm text-red-900">
                  Federal committees cannot accept more than <strong>$100 in cash (currency)</strong>{' '}
                  in the aggregate from a donor. Refund the excess over $100 promptly or require payment
                  by check, card, or electronic transfer.
                </p>
              </div>
            ) : exceedsCap && rule ? (
              <div className="p-5 border-2 border-amber-600 bg-amber-50 space-y-3">
                <div className="flex items-center gap-2 text-amber-900">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="eyebrow font-bold">EXCEEDS 2025–2026 STATUTORY CAP</span>
                </div>
                <h3 className="text-xl font-black text-amber-950">
                  Limit is {rule.label}
                </h3>
                <p className="text-sm text-amber-950 leading-relaxed">
                  Entered amount (<strong>${amount.toLocaleString()}</strong>) exceeds the statutory
                  limit of <strong>${rule.max?.toLocaleString()}</strong> by{' '}
                  <strong>${(amount - (rule.max || 0)).toLocaleString()}</strong>. Under 11 CFR 103.3(b),
                  excess funds must be refunded, redesignated, or reattributed within 60 days.
                </p>
              </div>
            ) : (
              rule && (
                <div className="p-5 border-2 border-emerald-700 bg-emerald-50 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="eyebrow font-bold">WITHIN 2025–2026 FEDERAL STATUTORY CAP</span>
                  </div>
                  <h3 className="text-xl font-black text-emerald-950">{rule.label}</h3>
                  <p className="text-xs font-mono text-emerald-900">{rule.period}</p>
                  <p className="text-sm text-emerald-950 leading-relaxed">{rule.note}</p>
                </div>
              )
            )}

            {requiresItemization && (
              <div className="p-4 border border-blue-300 bg-blue-50 text-xs text-blue-950 space-y-1">
                <strong className="font-mono uppercase tracking-[0.08em] block">
                  $200 ITEMIZATION &amp; BEST-EFFORTS CHECKLIST TRIGGERED
                </strong>
                <p>
                  Because this donor’s aggregate exceeds $200 in the calendar year, Form 3X Schedule A
                  must disclose: <strong>Full Name</strong>, <strong>Mailing Address</strong>,{' '}
                  <strong>Occupation</strong>, <strong>Employer</strong>, <strong>Date Received</strong>,
                  and <strong>YTD Aggregate</strong> (11 CFR 104.7).
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Complete Verbatim 2025-2026 FEC Table */}
      <section className="space-y-4">
        <div>
          <p className="eyebrow text-[#1d4ed8]">COMPLETE VERBATIM FEC CHART</p>
          <h2 className="text-2xl font-black text-[#0b1220] mt-1">
            2025–2026 Federal Contribution Limits Table
          </h2>
        </div>

        <div className="overflow-x-auto border border-[#0b1220] bg-white">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#0b1220] text-white font-mono text-[11px] uppercase tracking-[0.06em]">
                <th className="px-4 py-3">Donor</th>
                <th className="px-4 py-3">Candidate Committee</th>
                <th className="px-4 py-3">PAC (SSF &amp; Nonconnected)</th>
                <th className="px-4 py-3">State / District / Local Party</th>
                <th className="px-4 py-3">National Party (Main)</th>
                <th className="px-4 py-3">Additional National Accounts‡</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {FEC_CONTRIBUTION_LIMITS_2025_2026.map((r) => (
                <tr key={r.donorKey} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-[#0b1220]">{r.donorType}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.toCandidate}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.toPac}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.toStateLocalParty}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#1d4ed8]">
                    {r.toNationalPartyMain}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{r.toNationalPartySpecialized}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Prohibited Sources */}
      <section className="space-y-4">
        <div>
          <p className="eyebrow text-red-700">HARD STATUTORY PROHIBITIONS</p>
          <h2 className="text-2xl font-black text-[#0b1220] mt-1">Prohibited Federal Sources</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROHIBITED_FEDERAL_SOURCES.map((p) => (
            <article key={p.source} className="border border-[#0b1220] bg-white p-5 space-y-2">
              <p className="eyebrow text-red-700">{p.citation}</p>
              <h3 className="text-base font-bold text-[#0b1220]">{p.source}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{p.rule}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
