'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { SpectrumBar } from './SpectrumBar';

const NAV_LINKS = [
  { href: '/start', label: 'Start a Party' },
  { href: '/ballot-access', label: '50-State Rules' },
  { href: '/registry', label: 'FEC Registry' },
  { href: '/compare', label: 'Compare' },
  { href: '/tools/contribution-limits', label: 'Limits' },
  { href: '/tools/form-1-prep', label: 'Form 1' },
  { href: '/sources', label: 'Sources' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0b1220] text-white border-b border-white/15 no-print">
      <SpectrumBar />
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-2.5 group shrink-0"
          aria-label="PARTYUP.ORG Home"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center bg-[#1d4ed8] text-white font-mono text-xs font-bold tracking-tight border-b-2 border-[#c81e1e] group-hover:bg-[#2563eb] transition-colors">
            P↑
          </span>
          <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.12em] sm:tracking-[0.14em] uppercase">
            PARTYUP.ORG
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-2 text-[11px] font-mono uppercase tracking-[0.08em] whitespace-nowrap transition-colors ${
                  active
                    ? 'text-white bg-white/12 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/6'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/workspace"
            className="inline-flex items-center gap-1.5 bg-white text-[#0b1220] hover:bg-slate-100 px-3 sm:px-3.5 py-2 text-[11px] font-mono font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors"
          >
            <span>
              <span className="hidden sm:inline">Party </span>Workspace
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center h-9 w-9 border border-white/20 text-white hover:bg-white/10"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="lg:hidden border-t border-white/15 bg-[#0e1729] px-4 py-3 grid grid-cols-2 gap-1.5"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`px-3 py-2.5 text-xs font-mono uppercase tracking-[0.08em] border ${
                  active
                    ? 'border-white/40 bg-white/10 text-white font-semibold'
                    : 'border-white/10 text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/states"
            onClick={() => setOpen(false)}
            className="px-3 py-2.5 text-xs font-mono uppercase tracking-[0.08em] border border-white/10 text-slate-300 hover:text-white"
          >
            56 Jurisdictions
          </Link>
          <Link
            href="/tools/banking-resolution"
            onClick={() => setOpen(false)}
            className="px-3 py-2.5 text-xs font-mono uppercase tracking-[0.08em] border border-white/10 text-slate-300 hover:text-white"
          >
            Banking &amp; EIN
          </Link>
          <Link
            href="/tools/disclaimers"
            onClick={() => setOpen(false)}
            className="px-3 py-2.5 text-xs font-mono uppercase tracking-[0.08em] border border-white/10 text-slate-300 hover:text-white"
          >
            Disclaimers
          </Link>
          <Link
            href="/tools/launch-budget"
            onClick={() => setOpen(false)}
            className="px-3 py-2.5 text-xs font-mono uppercase tracking-[0.08em] border border-white/10 text-slate-300 hover:text-white"
          >
            Launch Budget
          </Link>
          <Link
            href="/tools/bylaws-builder"
            onClick={() => setOpen(false)}
            className="px-3 py-2.5 text-xs font-mono uppercase tracking-[0.08em] border border-white/10 text-slate-300 hover:text-white"
          >
            Bylaws Builder
          </Link>
          <Link
            href="/lead"
            onClick={() => setOpen(false)}
            data-vital-event="operator_applied"
            data-vital-path="/lead"
            className="px-3 py-2.5 text-xs font-mono uppercase tracking-[0.08em] border border-white/10 text-slate-300 hover:text-white"
          >
            Lead This Vision
          </Link>
        </nav>
      )}
    </header>
  );
}
