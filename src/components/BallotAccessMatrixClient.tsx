'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Download,
  Filter,
  MapPin,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  BALLOT_ACCESS_RULES_51,
  PATHWAY_META,
  type QualificationPathway,
  type StateBallotAccessRule,
} from '@/data/ballot-access-51';
import type { JurisdictionRecord } from '@/lib/fec-data';

interface RowItem {
  jurisdiction: JurisdictionRecord;
  rule: StateBallotAccessRule;
}

export function BallotAccessMatrixClient({
  jurisdictions,
}: {
  jurisdictions: JurisdictionRecord[];
}) {
  const [query, setQuery] = useState('');
  const [pathway, setPathway] = useState<'all' | QualificationPathway>('all');
  const [onlyGeoTrap, setOnlyGeoTrap] = useState(false);
  const [onlyFixedCap, setOnlyFixedCap] = useState(false);

  const rows = useMemo<RowItem[]>(() => {
    return jurisdictions
      .filter((j) => Boolean(BALLOT_ACCESS_RULES_51[j.code]))
      .map((j) => ({
        jurisdiction: j,
        rule: BALLOT_ACCESS_RULES_51[j.code],
      }))
      .sort((a, b) => a.jurisdiction.name.localeCompare(b.jurisdiction.name));
  }, [jurisdictions]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: rows.length };
    for (const r of rows) {
      map[r.rule.pathway] = (map[r.rule.pathway] || 0) + 1;
    }
    return map;
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(({ jurisdiction: j, rule: r }) => {
      if (pathway !== 'all' && r.pathway !== pathway) return false;
      if (onlyGeoTrap && !r.geographicDistribution) return false;
      if (onlyFixedCap && r.statutoryFixedThreshold === null) return false;
      if (q) {
        const hay = `${j.name} ${j.code} ${r.statute} ${r.formula} ${r.pathwayLabel} ${r.organizationalNotes} ${r.retentionRule}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, pathway, onlyGeoTrap, onlyFixedCap]);

  function exportCsv() {
    const header = [
      'code',
      'jurisdiction',
      'pathway',
      'statute',
      'formula',
      'geographic_distribution',
      'retention_rule',
      'organizational_notes',
      'fixed_statutory_threshold',
      'active_2026_fec_committees',
    ].join(',');
    const esc = (v: unknown) => {
      const s = v === null || v === undefined ? '' : String(v);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const body = filtered.map(({ jurisdiction: j, rule: r }) =>
      [
        j.code,
        j.name,
        r.pathwayLabel,
        r.statute,
        r.formula,
        r.geographicDistribution || '',
        r.retentionRule,
        r.organizationalNotes,
        r.statutoryFixedThreshold ?? '',
        j.fec2026.committeeCount,
      ]
        .map(esc)
        .join(','),
    );
    const blob = new Blob([[header, ...body].join('\n') + '\n'], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'partyup-50-state-ballot-access-statutes.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Pathway Summary Filter Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border border-[#0b1220] bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        {(Object.keys(PATHWAY_META) as QualificationPathway[]).map((key) => {
          const m = PATHWAY_META[key];
          const active = pathway === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setPathway(active ? 'all' : key)}
              className={`p-4 text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                active ? 'bg-[#0b1220] text-white' : 'bg-white hover:bg-slate-50 text-[#0b1220]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`eyebrow ${active ? 'text-blue-300' : 'text-slate-500'}`}>
                  {m.short}
                </span>
                <span className="font-mono text-lg font-black">{counts[key] || 0}</span>
              </div>
              <p className={`text-xs leading-snug ${active ? 'text-slate-300' : 'text-slate-600'}`}>
                {m.summary}
              </p>
            </button>
          );
        })}
      </div>

      {/* Controls Bar */}
      <section className="border border-[#0b1220] bg-white">
        <div className="p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between border-b border-slate-200">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search state, statute, fusion, word cap, registration %, or convention rules…"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 text-sm focus:border-[#1d4ed8] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none px-3 py-2 border border-slate-300 bg-[#f8fafc]">
              <input
                type="checkbox"
                checked={onlyGeoTrap}
                onChange={(e) => setOnlyGeoTrap(e.target.checked)}
              />
              <span className="font-mono">District/County Spread Required</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none px-3 py-2 border border-slate-300 bg-[#f8fafc]">
              <input
                type="checkbox"
                checked={onlyFixedCap}
                onChange={(e) => setOnlyFixedCap(e.target.checked)}
              />
              <span className="font-mono">Fixed Statutory Count</span>
            </label>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0b1220] hover:bg-[#1d4ed8] text-white font-mono font-bold uppercase cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-blue-400" />
            Showing <strong>{filtered.length}</strong> of {rows.length} U.S. jurisdictions
          </span>
          {(query || pathway !== 'all' || onlyGeoTrap || onlyFixedCap) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setPathway('all');
                setOnlyGeoTrap(false);
                setOnlyFixedCap(false);
              }}
              className="text-blue-300 hover:text-white underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Full Matrix Table */}
        <div className="divide-y divide-slate-200">
          {filtered.map(({ jurisdiction: j, rule: r }) => {
            const meta = PATHWAY_META[r.pathway];
            return (
              <article
                key={j.code}
                className="p-5 hover:bg-slate-50/80 transition-colors grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
              >
                <div className="lg:col-span-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#1d4ed8]">
                      <MapPin className="w-3.5 h-3.5" />
                      {j.code}
                    </span>
                    <h2 className="text-lg font-black text-[#0b1220]">{j.name}</h2>
                  </div>
                  <span
                    className={`inline-block px-2 py-0.5 text-[10px] font-mono font-bold uppercase border ${meta.badgeClass}`}
                  >
                    {meta.short}
                  </span>
                  <p className="text-xs font-mono text-slate-600">{r.statute}</p>
                  <p className="text-[11px] font-mono text-slate-500">
                    {j.fec2026.committeeCount} active 2026 FEC committees ({j.fec2026.nonMajorCount} non-major)
                  </p>
                </div>

                <div className="lg:col-span-6 space-y-2 text-sm">
                  <p className="font-semibold text-[#0b1220]">{r.pathwayLabel}</p>
                  <p className="text-slate-700 leading-relaxed">{r.formula}</p>
                  {r.geographicDistribution && (
                    <p className="text-xs text-amber-950 bg-amber-50 border border-amber-300 px-3 py-2 flex items-start gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Geographic Distribution Rule:</strong> {r.geographicDistribution}
                      </span>
                    </p>
                  )}
                  <p className="text-xs text-slate-600">
                    <strong className="text-slate-800">Retention:</strong> {r.retentionRule}
                  </p>
                  <p className="text-xs text-slate-600">
                    <strong className="text-slate-800">Organizer Note:</strong> {r.organizationalNotes}
                  </p>
                </div>

                <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col gap-2 lg:items-end">
                  <Link
                    href={`/start?state=${j.code}`}
                    className="inline-flex items-center justify-center gap-1.5 bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-3.5 py-2 text-xs font-mono font-bold uppercase w-full lg:w-auto"
                  >
                    <span>Launch in {j.code}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={`/states/${j.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 border border-[#0b1220] bg-white hover:bg-[#0b1220] hover:text-white text-[#0b1220] px-3.5 py-2 text-xs font-mono font-semibold uppercase w-full lg:w-auto transition-colors"
                  >
                    <span>{j.code} Agencies &amp; Calc</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}

          {filtered.length === 0 && (
            <div className="p-8 text-center text-sm text-slate-600">
              No jurisdictions match your active filters.
            </div>
          )}
        </div>
      </section>

      <div className="border border-amber-300 bg-amber-50 p-5 flex items-start gap-3 text-xs text-amber-950">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Statutory verification boundary:</strong> State legislatures and federal courts
          frequently revise ballot-access formulas, petition circulation windows, and post-election
          turnout denominators. Always obtain the current-cycle official party qualification packet
          directly from the state Secretary of State or Board of Elections before printing petitions
          or collecting signatures.
        </p>
      </div>
    </div>
  );
}
