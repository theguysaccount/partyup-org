import Link from 'next/link';
import { LOCALES, LOCALE_CODES } from '@/lib/locales';
import { fecDataset } from '@/lib/fec-data';
import { SpectrumBar } from './SpectrumBar';

export function SiteFooter() {
  return (
    <footer className="bg-[#0b1220] text-slate-300 border-t border-white/15 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center bg-[#1d4ed8] text-white font-mono text-xs font-bold border-b-2 border-[#c81e1e]">
              P↑
            </span>
            <span className="font-mono text-sm font-bold tracking-[0.14em] text-white uppercase">
              PARTYUP.ORG
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            Nonpartisan shared infrastructure to inspect official U.S. political party records,
            prepare statutory formation packets, verify federal contribution limits, and route
            cleanly to responsible federal and state authorities.
          </p>
          <p className="eyebrow text-slate-400">
            OFFICIAL RECORDS · EXPLICIT HANDOFFS · NO FAKE COMPLETION
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <h2 className="eyebrow text-white">Launch &amp; Public Records</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/start" className="hover:text-white transition-colors">Start-a-Party 10-Step Wizard</Link></li>
            <li><Link href="/ballot-access" className="hover:text-white transition-colors">50-State Ballot Access Matrix</Link></li>
            <li><Link href="/registry" className="hover:text-white transition-colors">2026 FEC Party Registry ({fecDataset.summary.totalCommittees})</Link></li>
            <li><Link href="/compare" className="hover:text-white transition-colors">Compare Committees Side-by-Side</Link></li>
            <li><Link href="/states" className="hover:text-white transition-colors">56 Jurisdiction Authorities</Link></li>
            <li><Link href="/network" className="hover:text-white transition-colors">Participating Party Network</Link></li>
            <li><Link href="/sources" className="hover:text-white transition-colors">Official Sources &amp; Open Data</Link></li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <h2 className="eyebrow text-white">Organizer Compliance Tools</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/workspace" className="hover:text-white transition-colors">9-Tab Private Party Workspace</Link></li>
            <li><Link href="/tools/contribution-limits" className="hover:text-white transition-colors">2025–2026 Contribution Limits</Link></li>
            <li><Link href="/tools/form-1-prep" className="hover:text-white transition-colors">FEC Form 1 &amp; IRS 527 Planner</Link></li>
            <li><Link href="/tools/banking-resolution" className="hover:text-white transition-colors">Banking Resolution &amp; EIN Kit</Link></li>
            <li><Link href="/tools/disclaimers" className="hover:text-white transition-colors">Paid-For-By Disclaimers &amp; Donor Kit</Link></li>
            <li><Link href="/tools/launch-budget" className="hover:text-white transition-colors">Launch Budget &amp; Donor Pyramid</Link></li>
            <li><Link href="/tools/petition-calculator" className="hover:text-white transition-colors">Ballot Access Petition Planner</Link></li>
            <li><Link href="/tools/bylaws-builder" className="hover:text-white transition-colors">Party Bylaws &amp; Charter Builder</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-2.5">
          <h2 className="eyebrow text-white">Stewardship & Machine Access</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/lead" data-vital-event="operator_applied" data-vital-path="/lead" className="hover:text-white transition-colors">Lead / Steward PartyUp</Link></li>
            <li><a href="/llms.txt" className="hover:text-white transition-colors font-mono text-xs">/llms.txt</a></li>
            <li><a href="/sitemap.xml" className="hover:text-white transition-colors font-mono text-xs">/sitemap.xml</a></li>
            <li><a href="/data/fec-party-committees-2026.csv" className="hover:text-white transition-colors font-mono text-xs">FEC 2026 CSV</a></li>
            <li><a href="/data/fec-party-committees-2026.json" className="hover:text-white transition-colors font-mono text-xs">FEC 2026 JSON</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="font-mono uppercase tracking-[0.1em] text-slate-500">Languages:</span>
            <Link href="/" className="text-slate-200 hover:text-white">English</Link>
            {LOCALE_CODES.map((code) => (
              <Link
                key={code}
                href={`/lang/${code}`}
                className="hover:text-white transition-colors"
              >
                {LOCALES[code].name}
              </Link>
            ))}
          </div>
          <p className="text-slate-400 shrink-0">
            Operational support, not legal advice. Zero public cookies.
          </p>
        </div>
      </div>
      <SpectrumBar />
    </footer>
  );
}
