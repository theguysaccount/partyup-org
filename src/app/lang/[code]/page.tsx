import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { LOCALES, LOCALE_CODES, buildHreflangMap } from '@/lib/locales';

export const revalidate = false;

export async function generateStaticParams() {
  return LOCALE_CODES.map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const loc = LOCALES[code];
  if (!loc) return { title: 'Language not found' };
  return {
    title: `PARTYUP.ORG — ${loc.name}`,
    description: loc.lead,
    alternates: {
      canonical: `https://partyup.org/lang/${code}`,
      languages: buildHreflangMap(),
    },
  };
}

export default async function LocaleHubPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const loc = LOCALES[code];
  if (!loc) notFound();

  const sections = [
    { path: '/registry', label: loc.registryBtn },
    { path: '/states', label: loc.statesBtn },
    { path: '/tools/contribution-limits', label: '2025–2026 FEC Limits' },
    { path: '/tools/form-1-prep', label: 'FEC Form 1 & IRS 527' },
    { path: '/tools/petition-calculator', label: 'Petition Planner' },
    { path: '/tools/bylaws-builder', label: 'Bylaws Builder' },
    { path: '/workspace', label: 'Party Workspace' },
    { path: '/sources', label: 'Official Sources' },
  ];

  return (
    <main className="flex-1 bg-[#f8fafc]" lang={code}>
      <section className="bg-[#0b1220] text-white border-b border-white/15">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-5">
          <p className="eyebrow text-blue-300">{loc.label} · PARTYUP.ORG</p>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {loc.headline}
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">{loc.lead}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white px-5 py-3 text-xs font-mono font-bold uppercase"
            >
              <span>{loc.openBtn}</span>
            </Link>
            <a
              href="/llms.txt"
              className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 text-white px-5 py-3 text-xs font-mono font-bold uppercase"
            >
              <span>{loc.llmsBtn}</span>
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <p className="p-4 border border-slate-300 bg-white text-sm text-slate-700">{loc.note}</p>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#0b1220]">{loc.pagesHeading}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sections.map((s) => (
              <Link
                key={s.path}
                href={s.path}
                className="p-4 border border-[#0b1220] bg-white hover:bg-slate-50 flex items-center justify-between gap-2"
              >
                <div>
                  <span className="font-mono text-xs text-[#1d4ed8] block">{s.path}</span>
                  <strong className="text-sm text-[#0b1220]">{s.label}</strong>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>

        <nav className="pt-6 border-t border-slate-300 flex flex-wrap gap-2" aria-label="Languages">
          <Link href="/" className="px-3 py-1.5 border border-slate-300 bg-white text-xs font-mono">
            English
          </Link>
          {LOCALE_CODES.map((c) => (
            <Link
              key={c}
              href={`/lang/${c}`}
              aria-current={c === code ? 'page' : undefined}
              className={`px-3 py-1.5 border text-xs font-mono ${
                c === code
                  ? 'bg-[#0b1220] text-white border-[#0b1220] font-bold'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              {LOCALES[c].name}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
