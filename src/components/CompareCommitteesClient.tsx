'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowUpRight, BarChart3, Copy, Plus, Search, X } from 'lucide-react';
import type { PartyCommittee } from '@/lib/fec-data';
import { formatDate, formatExactUsd, formatUsd } from '@/lib/fec-data';

const PRESETS = [
  {
    label: 'Third-Party & Minor Leaders',
    ids: ['C00255695', 'C00350991', 'C00370221', 'C00279802'],
  },
  {
    label: 'National Party Flagships (D vs R)',
    ids: ['C00010603', 'C00003418', 'C00000935', 'C00075820'],
  },
  {
    label: 'Libertarian vs Green vs NY Conservative',
    ids: ['C00255695', 'C00370221', 'C00282343'],
  },
];

export function CompareCommitteesClient({
  committees,
}: {
  committees: PartyCommittee[];
}) {
  const searchParams = useSearchParams();
  const byId = useMemo(
    () => new Map(committees.map((c) => [c.committeeId.toUpperCase(), c])),
    [committees],
  );

  const initialIds = useMemo(() => {
    const raw = searchParams.get('ids');
    if (raw) {
      const valid = raw
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter((id) => byId.has(id))
        .slice(0, 4);
      if (valid.length >= 2) return valid;
    }
    return PRESETS[0].ids.filter((id) => byId.has(id));
  }, [searchParams, byId]);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [search, setSearch] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const selected = useMemo(
    () => selectedIds.map((id) => byId.get(id)).filter(Boolean) as PartyCommittee[],
    [selectedIds, byId],
  );

  const searchMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q.length < 2) return [];
    return committees
      .filter(
        (c) =>
          !selectedIds.includes(c.committeeId) &&
          (c.committeeId.toLowerCase().includes(q) ||
            c.name.toLowerCase().includes(q) ||
            c.partyName.toLowerCase().includes(q) ||
            (c.state && c.state.toLowerCase() === q)),
      )
      .slice(0, 6);
  }, [committees, search, selectedIds]);

  const maxReceipts = Math.max(1, ...selected.map((c) => Math.max(0, c.financials.totalReceipts)));
  const maxCash = Math.max(1, ...selected.map((c) => Math.max(0, c.financials.cashOnHand)));

  function addCommittee(id: string) {
    if (selectedIds.includes(id) || selectedIds.length >= 4) return;
    setSelectedIds((prev) => [...prev, id]);
    setSearch('');
  }

  function removeCommittee(id: string) {
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  }

  async function copyShareUrl() {
    const url = `https://partyup.org/compare?ids=${selectedIds.join(',')}`;
    await navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  }

  const metrics: Array<{ label: string; get: (c: PartyCommittee) => string }> = [
    { label: 'FEC Committee ID', get: (c) => c.committeeId },
    { label: 'Party Affiliation', get: (c) => `${c.partyName}${c.partyCode ? ` (${c.partyCode})` : ''}` },
    { label: 'Committee Type', get: (c) => `${c.committeeTypeFull} (${c.committeeType})` },
    { label: 'Jurisdiction', get: (c) => [c.city, c.state].filter(Boolean).join(', ') || '—' },
    { label: 'Filing Frequency', get: (c) => c.filingFrequency },
    { label: '2026 Total Receipts', get: (c) => formatExactUsd(c.financials.totalReceipts) },
    { label: 'Individual Contributions', get: (c) => formatExactUsd(c.financials.individualContributions) },
    { label: 'Transfers From Affiliates', get: (c) => formatExactUsd(c.financials.transfersFromAffiliates) },
    { label: '2026 Total Disbursements', get: (c) => formatExactUsd(c.financials.totalDisbursements) },
    { label: 'Cash on Hand (Closing)', get: (c) => formatExactUsd(c.financials.cashOnHand) },
    { label: 'Debts Owed By Committee', get: (c) => formatExactUsd(c.financials.debtsOwed) },
    { label: 'Party Coordinated Expenditures', get: (c) => formatExactUsd(c.financials.partyCoordinatedExpenditures) },
    { label: 'Independent Expenditures', get: (c) => formatExactUsd(c.financials.independentExpenditures) },
    { label: 'Coverage Through', get: (c) => formatDate(c.financials.coverageEndDate) },
  ];

  const barColors = ['bg-[#1d4ed8]', 'bg-[#047857]', 'bg-[#b45309]', 'bg-[#6d28d9]'];

  return (
    <div className="space-y-8">
      {/* Selector + Presets */}
      <section className="border border-[#0b1220] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow text-slate-500">PRESETS:</span>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setSelectedIds(p.ids.filter((id) => byId.has(id)))}
                className="px-3 py-1.5 border border-slate-300 bg-[#f8fafc] hover:border-[#0b1220] text-xs font-mono cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void copyShareUrl()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0b1220] hover:bg-[#1d4ed8] text-white text-xs font-mono font-bold uppercase cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedLink ? 'Copied Share Link!' : 'Copy Share Link'}</span>
          </button>
        </div>

        {/* Active Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {selected.map((c, idx) => (
            <div
              key={c.committeeId}
              className="inline-flex items-center gap-2 px-3 py-1.5 border border-[#0b1220] bg-white text-xs"
            >
              <span className={`w-2.5 h-2.5 ${barColors[idx % barColors.length]}`} />
              <span className="font-mono font-bold">{c.committeeId}</span>
              <span className="max-w-[200px] truncate">{c.name}</span>
              <button
                type="button"
                onClick={() => removeCommittee(c.committeeId)}
                aria-label={`Remove ${c.name}`}
                className="text-slate-400 hover:text-red-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Add Committee Search */}
        {selected.length < 4 && (
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Add committee (${selected.length}/4 selected) — search any of ${committees.length} active 2026 FEC party committees…`}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 text-sm focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>
            {searchMatches.length > 0 && (
              <div className="border border-slate-200 divide-y divide-slate-200">
                {searchMatches.map((c) => (
                  <button
                    key={c.committeeId}
                    type="button"
                    onClick={() => addCommittee(c.committeeId)}
                    className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-[#0b1220] mr-2">
                        {c.committeeId}
                      </span>
                      <span className="text-sm font-semibold text-[#0b1220]">{c.name}</span>
                      <span className="block text-xs text-slate-500">
                        {c.partyName} · {c.state || 'US'} · 2026 Receipts: {formatUsd(c.financials.totalReceipts, true)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#1d4ed8] shrink-0">
                      <Plus className="w-3.5 h-3.5" /> Add
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Proportional Visual Bars */}
      {selected.length > 0 && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="border border-[#0b1220] bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-[#1d4ed8]">
              <BarChart3 className="w-4 h-4" />
              <p className="eyebrow">2026 CYCLE TOTAL RECEIPTS</p>
            </div>
            <div className="space-y-3">
              {selected.map((c, idx) => {
                const pct = Math.max(2, Math.round((Math.max(0, c.financials.totalReceipts) / maxReceipts) * 100));
                return (
                  <div key={c.committeeId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0b1220] truncate">{c.name}</span>
                      <strong className="font-mono shrink-0">{formatUsd(c.financials.totalReceipts, true)}</strong>
                    </div>
                    <div className="h-3 bg-slate-100 w-full">
                      <div className={`h-full ${barColors[idx % barColors.length]}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border border-[#0b1220] bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-emerald-800">
              <BarChart3 className="w-4 h-4" />
              <p className="eyebrow">2026 CLOSING CASH ON HAND</p>
            </div>
            <div className="space-y-3">
              {selected.map((c, idx) => {
                const pct =
                  c.financials.cashOnHand <= 0
                    ? 2
                    : Math.max(2, Math.round((c.financials.cashOnHand / maxCash) * 100));
                return (
                  <div key={c.committeeId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0b1220] truncate">{c.name}</span>
                      <strong
                        className={`font-mono shrink-0 ${
                          c.financials.cashOnHand < 0 ? 'text-red-700' : ''
                        }`}
                      >
                        {formatUsd(c.financials.cashOnHand, true)}
                      </strong>
                    </div>
                    <div className="h-3 bg-slate-100 w-full">
                      <div
                        className={`h-full ${
                          c.financials.cashOnHand < 0 ? 'bg-red-600' : barColors[idx % barColors.length]
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Side-by-Side Table */}
      {selected.length > 0 && (
        <section className="border border-[#0b1220] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#0b1220] text-white text-xs">
                <th className="px-4 py-3 font-mono uppercase tracking-[0.08em] w-56">FEC Metric</th>
                {selected.map((c) => (
                  <th key={c.committeeId} className="px-4 py-3 min-w-[200px]">
                    <Link
                      href={`/committee/${c.committeeId}`}
                      className="hover:text-blue-300 inline-flex items-center gap-1"
                    >
                      <span>{c.name}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {metrics.map((m) => (
                <tr key={m.label} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 text-xs font-mono font-semibold text-slate-600 bg-[#f8fafc]">
                    {m.label}
                  </td>
                  {selected.map((c) => (
                    <td key={`${m.label}-${c.committeeId}`} className="px-4 py-2.5 font-mono text-xs text-[#0b1220]">
                      {m.get(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
