'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Database,
  Filter,
  Landmark,
  Loader2,
  Search,
} from 'lucide-react';
import type { PartyCommittee, PartyBreakdownItem } from '@/lib/fec-data';
import { formatUsd, formatDate } from '@/lib/fec-data';

interface LiveCommitteeRow {
  committeeId: string;
  name: string;
  committeeType: string;
  committeeTypeFull: string;
  party: string | null;
  state: string | null;
  lastFileDate: string | null;
  sourceUrl: string;
}

export function RegistryExplorer({
  committees,
  partyBreakdown,
  states,
}: {
  committees: PartyCommittee[];
  partyBreakdown: PartyBreakdownItem[];
  states: string[];
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [bloc, setBloc] = useState<string>(searchParams.get('bloc') || 'all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>(searchParams.get('state') || 'all');
  const [sortBy, setSortBy] = useState<'receipts' | 'cash' | 'disbursements' | 'debts' | 'name'>('receipts');
  const [pageSize, setPageSize] = useState(50);

  // Live OpenFEC API deep search state
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState('');
  const [liveResults, setLiveResults] = useState<LiveCommitteeRow[] | null>(null);
  const [liveRetrievedAt, setLiveRetrievedAt] = useState('');

  useEffect(() => {
    const qParam = searchParams.get('q');
    const bParam = searchParams.get('bloc');
    const sParam = searchParams.get('state');
    if (qParam) setQuery(qParam);
    if (bParam) setBloc(bParam);
    if (sParam) setStateFilter(sParam.toUpperCase());
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = committees.filter((c) => {
      if (bloc !== 'all' && c.bloc !== bloc) return false;
      if (typeFilter !== 'all' && c.committeeType !== typeFilter) return false;
      if (stateFilter !== 'all' && c.state !== stateFilter) return false;
      if (q) {
        const hay = `${c.committeeId} ${c.name} ${c.partyName} ${c.partyCode || ''} ${c.state || ''} ${c.city || ''} ${c.treasurer || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'receipts') return b.financials.totalReceipts - a.financials.totalReceipts;
      if (sortBy === 'cash') return b.financials.cashOnHand - a.financials.cashOnHand;
      if (sortBy === 'disbursements') return b.financials.totalDisbursements - a.financials.totalDisbursements;
      if (sortBy === 'debts') return b.financials.debtsOwed - a.financials.debtsOwed;
      return a.name.localeCompare(b.name);
    });
    return list;
  }, [committees, query, bloc, typeFilter, stateFilter, sortBy]);

  const totals = useMemo(() => {
    let receipts = 0;
    let disb = 0;
    let coh = 0;
    for (const c of filtered) {
      receipts += c.financials.totalReceipts;
      disb += c.financials.totalDisbursements;
      coh += c.financials.cashOnHand;
    }
    return { receipts, disb, coh };
  }, [filtered]);

  async function runLiveOpenFecSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 2) return;
    setLiveLoading(true);
    setLiveError('');
    try {
      const res = await fetch(`/api/fec?query=${encodeURIComponent(q)}`, {
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Live OpenFEC search failed.');
      setLiveResults(data.committees || []);
      setLiveRetrievedAt(data.retrievedAt || '');
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : 'Live OpenFEC query failed.');
      setLiveResults(null);
    } finally {
      setLiveLoading(false);
    }
  }

  return (
    <div className="space-y-10">
      {/* Search + Filters Control Desk */}
      <section className="border border-[#0b1220] bg-white">
        <form onSubmit={runLiveOpenFecSearch} className="p-4 sm:p-5 border-b border-slate-200 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPageSize(50);
              }}
              placeholder={`Filter ${committees.length} active 2026 committees or query live FEC (name, C00 ID, treasurer, city, party)…`}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 focus:border-[#1d4ed8] focus:outline-none text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={liveLoading || query.trim().length < 2}
            className="inline-flex items-center justify-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] disabled:bg-slate-400 text-white px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
          >
            {liveLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Querying api.open.fec.gov…</span>
              </>
            ) : (
              <>
                <Landmark className="w-3.5 h-3.5" />
                <span>Query Live OpenFEC (3,713+)</span>
              </>
            )}
          </button>
        </form>

        <div className="p-4 sm:px-5 bg-[#f8fafc] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border-b border-slate-200">
          <label className="block">
            <span className="block eyebrow text-slate-500 mb-1">FEC Party Bloc</span>
            <select
              value={bloc}
              onChange={(e) => {
                setBloc(e.target.value);
                setPageSize(50);
              }}
              className="w-full border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="all">All FEC Party Blocs ({committees.length})</option>
              <option value="named_minor_or_independent">Named Minor &amp; Independent Parties</option>
              <option value="democratic">Democratic (DEM / DFL)</option>
              <option value="republican">Republican (REP / GOP)</option>
              <option value="uncoded_or_other">Uncoded / Other in FEC Master</option>
            </select>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-500 mb-1">Committee Type</span>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPageSize(50);
              }}
              className="w-full border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Party Types (X &amp; Y)</option>
              <option value="Y">Qualified Party (Y)</option>
              <option value="X">Nonqualified Party (X)</option>
            </select>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-500 mb-1">Jurisdiction</span>
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setPageSize(50);
              }}
              className="w-full border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="all">All 56 Jurisdictions</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block eyebrow text-slate-500 mb-1">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
            >
              <option value="receipts">2026 Total Receipts (High → Low)</option>
              <option value="cash">Cash on Hand (High → Low)</option>
              <option value="disbursements">Total Disbursements (High → Low)</option>
              <option value="debts">Debts Owed (High → Low)</option>
              <option value="name">Legal Name (A → Z)</option>
            </select>
          </label>
        </div>

        <div className="px-4 sm:px-5 py-3 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-blue-400" />
              <strong>{filtered.length.toLocaleString()}</strong> matching committees
            </span>
            <span className="text-slate-300">
              Filtered 2026 Receipts: <strong className="text-white">{formatUsd(totals.receipts, true)}</strong>
            </span>
            <span className="text-slate-300">
              Filtered Cash: <strong className="text-white">{formatUsd(totals.coh, true)}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            {(query || bloc !== 'all' || typeFilter !== 'all' || stateFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setBloc('all');
                  setTypeFilter('all');
                  setStateFilter('all');
                  setLiveResults(null);
                  setLiveError('');
                }}
                className="text-blue-300 hover:text-white underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
            <a
              href="/data/fec-party-committees-2026.csv"
              className="inline-flex items-center gap-1 text-emerald-300 hover:text-white"
            >
              <Database className="w-3.5 h-3.5" />
              <span>CSV</span>
            </a>
            <a
              href="/data/fec-party-committees-2026.json"
              className="inline-flex items-center gap-1 text-emerald-300 hover:text-white"
            >
              <span>JSON</span>
            </a>
          </div>
        </div>
      </section>

      {/* Live OpenFEC Search Results Drawer (when triggered) */}
      {(liveError || liveResults !== null) && (
        <section className="border-2 border-[#1d4ed8] bg-white">
          <div className="px-5 py-3 bg-[#1d4ed8] text-white flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow text-blue-100">LIVE SERVER-SIDE QUERY · API.OPEN.FEC.GOV</p>
              <h2 className="text-sm font-bold">
                {liveError
                  ? 'Live query error'
                  : `${liveResults?.length || 0} live party-committee matches for "${query}"`}
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              {liveRetrievedAt && <span>Retrieved {formatDate(liveRetrievedAt)}</span>}
              <button
                type="button"
                onClick={() => {
                  setLiveResults(null);
                  setLiveError('');
                }}
                className="px-2.5 py-1 bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          {liveError ? (
            <p className="p-5 text-sm text-red-700" role="alert">
              {liveError}
            </p>
          ) : liveResults && liveResults.length === 0 ? (
            <p className="p-5 text-sm text-slate-600">
              No party committees matched &ldquo;{query}&rdquo; in the live OpenFEC registry (types X, Y, Z).
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {liveResults?.map((r) => (
                <div key={r.committeeId} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50">
                  <div>
                    <p className="text-xs font-mono text-slate-500">
                      <strong className="text-[#0b1220]">{r.committeeId}</strong> · {r.committeeTypeFull}{' '}
                      {r.state ? `· ${r.state}` : ''}
                    </p>
                    <Link
                      href={`/committee/${r.committeeId}`}
                      className="text-sm font-bold text-[#0b1220] hover:text-[#1d4ed8]"
                    >
                      {r.name}
                    </Link>
                    <p className="text-xs text-slate-600">
                      {r.party || 'Party not reported'} · Last filed {formatDate(r.lastFileDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/committee/${r.committeeId}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0b1220] text-white text-xs font-mono font-semibold uppercase hover:bg-[#1d4ed8] transition-colors"
                    >
                      <span>Inspect + PDFs</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href={r.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-300 text-xs font-mono text-slate-700 hover:border-[#0b1220]"
                    >
                      <span>FEC</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Main 2026 Committee Table */}
      <section className="border border-[#0b1220] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#f1f5f9] border-b border-[#0b1220] text-[11px] font-mono uppercase tracking-[0.08em] text-slate-700">
                <th className="px-4 py-3">Committee &amp; FEC ID</th>
                <th className="px-4 py-3">Party &amp; Type</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSortBy('receipts')}
                    className="inline-flex items-center gap-1 hover:text-[#1d4ed8] cursor-pointer"
                  >
                    <span>2026 Receipts</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSortBy('disbursements')}
                    className="inline-flex items-center gap-1 hover:text-[#1d4ed8] cursor-pointer"
                  >
                    <span>Disbursements</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSortBy('cash')}
                    className="inline-flex items-center gap-1 hover:text-[#1d4ed8] cursor-pointer"
                  >
                    <span>Cash on Hand</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.slice(0, pageSize).map((c) => (
                <tr key={c.committeeId} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3.5 max-w-md">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                      <span className="font-bold text-[#0b1220]">{c.committeeId}</span>
                      <span>·</span>
                      <span>{c.filingFrequency}</span>
                    </div>
                    <Link
                      href={`/committee/${c.committeeId}`}
                      className="font-semibold text-[#0b1220] hover:text-[#1d4ed8] block mt-0.5 leading-snug"
                    >
                      {c.name}
                    </Link>
                    {c.treasurer && (
                      <p className="text-xs text-slate-500 mt-0.5">Treasurer: {c.treasurer}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="block text-xs font-semibold text-[#0b1220]">{c.partyName}</span>
                    <span className="inline-block mt-1 px-1.5 py-0.5 text-[10px] font-mono uppercase border border-slate-300 bg-slate-50 text-slate-700">
                      {c.committeeType === 'Y' ? 'Qualified (Y)' : `Nonqualified (${c.committeeType})`}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs">
                    {c.state ? (
                      <Link
                        href={`/states/${c.state.toLowerCase()}`}
                        className="text-[#1d4ed8] hover:underline font-semibold"
                      >
                        {c.state}
                      </Link>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold whitespace-nowrap">
                    {formatUsd(c.financials.totalReceipts)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-700 whitespace-nowrap">
                    {formatUsd(c.financials.totalDisbursements)}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right font-mono text-xs whitespace-nowrap ${
                      c.financials.cashOnHand < 0 ? 'text-red-700 font-semibold' : 'text-slate-900'
                    }`}
                  >
                    {formatUsd(c.financials.cashOnHand)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <Link
                      href={`/committee/${c.committeeId}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#0b1220] text-[11px] font-mono font-semibold uppercase hover:bg-[#0b1220] hover:text-white transition-colors"
                    >
                      <span>Inspect</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-slate-600">
                    No active 2026 committees match these filters. Click{' '}
                    <strong>Query Live OpenFEC (3,713+)</strong> above to search all historical and
                    newly filed FEC party committees.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > pageSize && (
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
            <p className="text-xs font-mono text-slate-600">
              Showing {pageSize} of {filtered.length} committees
            </p>
            <button
              type="button"
              onClick={() => setPageSize((n) => n + 100)}
              className="px-4 py-2 bg-[#0b1220] hover:bg-[#1d4ed8] text-white text-xs font-mono font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Load 100 more committees
            </button>
          </div>
        )}
      </section>

      {/* Party-by-Party Financial Summary */}
      <section className="space-y-4">
        <div>
          <p className="eyebrow text-[#1d4ed8]">AGGREGATED BY OFFICIAL FEC PARTY LABEL</p>
          <h2 className="text-2xl font-black tracking-tight text-[#0b1220] mt-1">
            2026 Financial Breakdown Across All {partyBreakdown.length} FEC Party Labels
          </h2>
        </div>

        <div className="border border-[#0b1220] bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#0b1220] text-white text-[11px] font-mono uppercase tracking-[0.08em]">
                <th className="px-4 py-3">Party Affiliation (FEC)</th>
                <th className="px-4 py-3">FEC Codes</th>
                <th className="px-4 py-3 text-right">Committees</th>
                <th className="px-4 py-3 text-right">Qualified (Y)</th>
                <th className="px-4 py-3 text-right">2026 Receipts</th>
                <th className="px-4 py-3 text-right">2026 Disbursements</th>
                <th className="px-4 py-3 text-right">Cash on Hand</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {partyBreakdown.map((p) => (
                <tr key={p.partyName} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 font-semibold text-[#0b1220]">{p.partyName}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-slate-500">
                    {p.codes.length ? p.codes.join(', ') : '(blank)'}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs">{p.committees}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs">{p.qualified}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold">
                    {formatUsd(p.totalReceipts)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs">
                    {formatUsd(p.totalDisbursements)}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right font-mono text-xs ${
                      p.cashOnHand < 0 ? 'text-red-700 font-semibold' : ''
                    }`}
                  >
                    {formatUsd(p.cashOnHand)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
