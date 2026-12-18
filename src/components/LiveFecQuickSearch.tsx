'use client';

import { useState, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Landmark, Loader2, Search } from 'lucide-react';
import type { PartyCommittee } from '@/lib/fec-data';
import { formatUsd } from '@/lib/format';
import { trackVital } from '@/lib/telemetry';

interface QuickItem {
  committeeId: string;
  name: string;
  committeeType: string;
  committeeTypeFull: string;
  partyName: string;
  state: string | null;
  totalReceipts: number;
  cashOnHand: number;
}

let cachedFullCommittees: QuickItem[] | null = null;
let inflightFullFetch: Promise<QuickItem[]> | null = null;

async function loadFullCommittees(): Promise<QuickItem[]> {
  if (cachedFullCommittees) return cachedFullCommittees;
  if (!inflightFullFetch) {
    inflightFullFetch = fetch('/data/fec-party-committees-2026.json', {
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const list = Array.isArray(json?.committees) ? json.committees : [];
        const compact: QuickItem[] = list.map((c: Record<string, unknown>) => {
          const fin = (c.financials as Record<string, unknown>) || {};
          return {
            committeeId: String(c.committeeId || ''),
            name: String(c.name || ''),
            committeeType: String(c.committeeType || ''),
            committeeTypeFull: String(c.committeeTypeFull || ''),
            partyName: String(c.partyName || ''),
            state: typeof c.state === 'string' ? c.state : null,
            totalReceipts: Number(fin.totalReceipts || 0),
            cashOnHand: Number(fin.cashOnHand || 0),
          };
        });
        if (compact.length > 0) cachedFullCommittees = compact;
        return compact;
      })
      .catch(() => [])
      .finally(() => {
        inflightFullFetch = null;
      });
  }
  return inflightFullFetch;
}

interface LiveResult {
  committeeId: string;
  name: string;
  committeeType: string;
  committeeTypeFull: string;
  party: string | null;
  state: string | null;
  lastFileDate: string | null;
  sourceUrl: string;
}

export function LiveFecQuickSearch({
  committees,
  totalCount,
}: {
  committees: QuickItem[];
  totalCount?: number;
}) {
  const [query, setQuery] = useState('');
  const [allCommittees, setAllCommittees] = useState<QuickItem[]>(() => cachedFullCommittees || committees);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState('');
  const [liveResults, setLiveResults] = useState<LiveResult[] | null>(null);
  const hydratedRef = useRef(Boolean(cachedFullCommittees));
  const trackedRef = useRef(false);

  const ensureFullIndex = useCallback(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    void loadFullCommittees().then((full) => {
      if (full.length > 0) setAllCommittees(full);
    });
  }, []);

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const pool = allCommittees.length >= committees.length ? allCommittees : committees;
    return pool
      .filter(
        (c) =>
          c.committeeId.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.partyName.toLowerCase().includes(q) ||
          (c.state && c.state.toLowerCase() === q),
      )
      .slice(0, 6);
  }, [allCommittees, committees, query]);

  async function runLiveSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 2) return;
    ensureFullIndex();
    trackVital('tool_used', '/registry');
    setLiveLoading(true);
    setLiveError('');
    try {
      const res = await fetch(`/api/fec?query=${encodeURIComponent(q)}`, {
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Live OpenFEC search unavailable.');
      setLiveResults(data.committees || []);
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : 'Live OpenFEC search failed.');
      setLiveResults(null);
    } finally {
      setLiveLoading(false);
    }
  }

  const examples = ['Libertarian', 'Working Families', 'Green Party', 'Texas', 'C00255695'];

  return (
    <div className="border border-[#0b1220] bg-white">
      <form onSubmit={runLiveSearch} className="flex flex-col sm:flex-row">
        <label htmlFor="hero-fec-search" className="sr-only">
          Search official FEC political party committees by name, ID, state, or party
        </label>
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="hero-fec-search"
            type="search"
            value={query}
            onFocus={ensureFullIndex}
            onChange={(e) => {
              ensureFullIndex();
              const val = e.target.value;
              setQuery(val);
              if (val.trim().length >= 2 && !trackedRef.current) {
                trackedRef.current = true;
                trackVital('tool_used', '/registry');
              }
              if (liveResults) setLiveResults(null);
              if (liveError) setLiveError('');
            }}
            placeholder={`Search ${totalCount || committees.length} U.S. party committees or FEC ID (e.g. C00255695, Libertarian, TX)…`}
            className="w-full pl-10 pr-4 py-3.5 text-sm text-[#0b1220] placeholder:text-slate-500 bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={liveLoading || query.trim().length < 2}
          className="inline-flex items-center justify-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] disabled:bg-slate-400 text-white px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.1em] transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
        >
          {liveLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Querying FEC</span>
            </>
          ) : (
            <>
              <span>Live FEC Search</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>

      <div className="px-3.5 py-2 border-t border-slate-200 bg-[#f8fafc] flex flex-wrap items-center gap-2 text-xs">
        <span className="font-mono uppercase tracking-[0.08em] text-slate-500">Try:</span>
        {examples.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => {
              ensureFullIndex();
              trackVital('tool_used', '/registry');
              setQuery(ex);
              setLiveResults(null);
              setLiveError('');
            }}
            className="px-2 py-0.5 border border-slate-300 bg-white hover:border-[#1d4ed8] hover:text-[#1d4ed8] font-mono text-[11px] text-slate-700 transition-colors cursor-pointer"
          >
            {ex}
          </button>
        ))}
      </div>

      {liveError && (
        <div className="px-4 py-3 border-t border-red-200 bg-red-50 text-xs text-red-800" role="alert">
          {liveError} — Instant 2026 bulk matches remain available below.
        </div>
      )}

      {liveResults !== null ? (
        <div className="border-t border-slate-200 divide-y divide-slate-200">
          <div className="px-4 py-2 bg-[#0b1220] text-white flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.1em]">
            <span>Live api.open.fec.gov results ({liveResults.length})</span>
            <button
              type="button"
              onClick={() => setLiveResults(null)}
              className="text-slate-300 hover:text-white underline cursor-pointer"
            >
              Show 2026 local matches
            </button>
          </div>
          {liveResults.length === 0 ? (
            <div className="px-4 py-4 text-sm text-slate-600">
              No FEC party committee matched &ldquo;{query}&rdquo;. State- or local-only parties may
              register solely with their state election agency.{' '}
              <Link href="/states" className="text-[#1d4ed8] font-medium underline">
                Browse 56 jurisdictions →
              </Link>
            </div>
          ) : (
            liveResults.slice(0, 8).map((c) => (
              <div
                key={c.committeeId}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                    <span className="font-bold text-[#0b1220]">{c.committeeId}</span>
                    <span>·</span>
                    <span>{c.committeeTypeFull}</span>
                    {c.state && (
                      <>
                        <span>·</span>
                        <span>{c.state}</span>
                      </>
                    )}
                  </div>
                  <Link
                    href={`/committee/${c.committeeId}`}
                    className="block text-sm font-semibold text-[#0b1220] hover:text-[#1d4ed8] truncate"
                  >
                    {c.name}
                  </Link>
                  <p className="text-xs text-slate-600">
                    {c.party || 'Party not listed'}
                    {c.lastFileDate ? ` · Last filed ${c.lastFileDate}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/committee/${c.committeeId}`}
                    className="px-2.5 py-1.5 border border-[#0b1220] text-[11px] font-mono font-semibold uppercase hover:bg-[#0b1220] hover:text-white transition-colors"
                  >
                    Inspect
                  </Link>
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 text-slate-500 hover:text-[#1d4ed8]"
                    aria-label={`Open ${c.name} on FEC.gov`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        localMatches.length > 0 && (
          <div className="border-t border-slate-200 divide-y divide-slate-200">
            <div className="px-4 py-2 bg-slate-100 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.08em] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-[#1d4ed8]" />
                Instant 2026 FEC Bulk Matches
              </span>
              <Link href={`/registry?q=${encodeURIComponent(query)}`} className="text-[#1d4ed8] hover:underline">
                View all in Registry →
              </Link>
            </div>
            {localMatches.map((c) => (
              <div
                key={c.committeeId}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-500">
                    <span className="font-bold text-[#0b1220]">{c.committeeId}</span>
                    <span>·</span>
                    <span>{c.committeeTypeFull}</span>
                    {c.state && (
                      <>
                        <span>·</span>
                        <span>{c.state}</span>
                      </>
                    )}
                  </div>
                  <Link
                    href={`/committee/${c.committeeId}`}
                    className="block text-sm font-semibold text-[#0b1220] hover:text-[#1d4ed8] truncate"
                  >
                    {c.name}
                  </Link>
                  <p className="text-xs text-slate-600">
                    {c.partyName} · 2026 Receipts: <strong>{formatUsd(c.totalReceipts, true)}</strong> · Cash:{' '}
                    <strong>{formatUsd(c.cashOnHand, true)}</strong>
                  </p>
                </div>
                <Link
                  href={`/committee/${c.committeeId}`}
                  className="px-2.5 py-1.5 border border-[#0b1220] text-[11px] font-mono font-semibold uppercase hover:bg-[#0b1220] hover:text-white transition-colors shrink-0"
                >
                  Open Record
                </Link>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

export function toQuickItems(committees: PartyCommittee[]): QuickItem[] {
  return committees.map((c) => ({
    committeeId: c.committeeId,
    name: c.name,
    committeeType: c.committeeType,
    committeeTypeFull: c.committeeTypeFull,
    partyName: c.partyName,
    state: c.state,
    totalReceipts: c.financials.totalReceipts,
    cashOnHand: c.financials.cashOnHand,
  }));
}
