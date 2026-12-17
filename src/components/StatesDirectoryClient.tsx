'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowUpRight, MapPin, Search } from 'lucide-react';
import type { JurisdictionRecord } from '@/lib/fec-data';
import { formatUsd } from '@/lib/fec-data';

export function StatesDirectoryClient({
  jurisdictions,
}: {
  jurisdictions: JurisdictionRecord[];
}) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | 'state' | 'district' | 'territory'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jurisdictions.filter((j) => {
      if (kind !== 'all' && j.kind !== kind) return false;
      if (!q) return true;
      const agencyNames = j.disclosureAgencies.map((a) => a.name).join(' ');
      return `${j.name} ${j.code} ${agencyNames}`.toLowerCase().includes(q);
    });
  }, [jurisdictions, query, kind]);

  return (
    <div className="space-y-6">
      <div className="border border-[#0b1220] bg-white p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by state, code, or disclosure agency (e.g. Texas, California, Ethics Commission)…"
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 focus:border-[#1d4ed8] focus:outline-none text-sm"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {(
            [
              ['all', 'All (56)'],
              ['state', 'States (50)'],
              ['district', 'DC (1)'],
              ['territory', 'Territories (5)'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`px-3 py-2 text-xs font-mono uppercase tracking-[0.06em] border cursor-pointer transition-colors ${
                kind === k
                  ? 'bg-[#0b1220] text-white border-[#0b1220] font-bold'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-[#0b1220]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((j) => (
          <Link
            key={j.code}
            href={`/states/${j.slug}`}
            className="group border border-[#0b1220] bg-white hover:bg-[#f8fafc] p-5 flex flex-col justify-between gap-4 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#1d4ed8]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{j.code}</span>
                </span>
                <span className="text-[11px] font-mono text-slate-500 uppercase">
                  {j.fec2026.committeeCount} FEC {j.fec2026.committeeCount === 1 ? 'committee' : 'committees'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-[#0b1220] group-hover:text-[#1d4ed8] transition-colors">
                {j.name}
              </h2>
              <p className="text-xs text-slate-600 line-clamp-2">
                {j.disclosureAgencies.map((a) => a.name).join(' · ') || 'State Election Authority'}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-600">
                2026 Federal: <strong className="text-[#0b1220]">{formatUsd(j.fec2026.totalReceipts, true)}</strong>
              </span>
              <span className="inline-flex items-center gap-0.5 text-[#1d4ed8] font-semibold">
                <span>Open Hub</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
