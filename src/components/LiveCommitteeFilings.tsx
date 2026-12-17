'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, BadgeCheck, CheckCircle2, FileText, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { formatDate } from '@/lib/fec-data';
import {
  createEmptyWorkspace,
  loadWorkspace,
  saveWorkspace,
  type LinkedFecCommittee,
} from '@/lib/workspace-store';

interface FilingItem {
  reportType: string;
  formType: string;
  receiptDate: string | null;
  coverageStartDate: string | null;
  coverageEndDate: string | null;
  fileNumber: number | string | null;
  isAmended: boolean;
  pdfUrl: string | null;
  totalReceipts: number | null;
  totalDisbursements: number | null;
  cashOnHandEnd: number | null;
}

interface LiveCommitteePayload {
  committee: {
    committeeId: string;
    name: string;
    committeeType: string;
    committeeTypeFull: string;
    party: string | null;
    partyCode: string | null;
    state: string | null;
    city: string | null;
    treasurer: string | null;
    designation: string | null;
    filingFrequency: string | null;
    firstFileDate: string | null;
    lastFileDate: string | null;
    sourceUrl: string;
  };
  filingCount: number;
  filings: FilingItem[];
  retrievedAt: string;
}

export function LiveCommitteeFilings({
  committeeId,
  fallbackMeta,
}: {
  committeeId: string;
  fallbackMeta?: LinkedFecCommittee;
}) {
  const router = useRouter();
  const [data, setData] = useState<LiveCommitteePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imported, setImported] = useState(false);

  async function fetchLive() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/fec?committeeId=${encodeURIComponent(committeeId)}`, {
        headers: { Accept: 'application/json' },
      });
      const json = await res.json();
      if (!res.ok || !json.committee) {
        throw new Error(json.error || 'Could not load live FEC filings.');
      }
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Live OpenFEC request failed.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchLive();
    const existing = loadWorkspace();
    if (existing?.linkedCommittees.some((c) => c.committeeId === committeeId)) {
      setImported(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [committeeId]);

  function importToWorkspace() {
    const live = data?.committee;
    const record: LinkedFecCommittee = {
      committeeId,
      name: live?.name || fallbackMeta?.name || committeeId,
      committeeType: live?.committeeType || fallbackMeta?.committeeType || 'X',
      committeeTypeFull: live?.committeeTypeFull || fallbackMeta?.committeeTypeFull || 'Party Committee',
      partyCode: live?.partyCode || fallbackMeta?.partyCode || null,
      partyName: live?.party || fallbackMeta?.partyName || 'Not reported by FEC',
      state: live?.state || fallbackMeta?.state || null,
      city: live?.city || fallbackMeta?.city || null,
      treasurer: live?.treasurer || fallbackMeta?.treasurer || null,
      designation: live?.designation || fallbackMeta?.designation || 'Unauthorized',
      filingFrequency: live?.filingFrequency || fallbackMeta?.filingFrequency || 'Not reported',
      sourceUrl: live?.sourceUrl || `https://www.fec.gov/data/committee/${committeeId}/`,
      verifiedAt: data?.retrievedAt || new Date().toISOString(),
      totalReceipts: fallbackMeta?.totalReceipts,
      totalDisbursements: fallbackMeta?.totalDisbursements,
      cashOnHand: fallbackMeta?.cashOnHand,
      debtsOwed: fallbackMeta?.debtsOwed,
      coverageEndDate: fallbackMeta?.coverageEndDate,
    };

    let ws = loadWorkspace();
    if (!ws) {
      ws = createEmptyWorkspace({
        partyName: record.name,
        organizerName: record.treasurer || 'Committee Organizer',
        organizerEmail: '',
        jurisdiction: record.state || 'US',
        scope: record.state ? 'state' : 'national',
        phase: 'operating',
        affiliation: record.partyName,
        goals: `Track official FEC filings and compliance obligations for ${record.name} (${record.committeeId}).`,
        primaryColor: '#1D4ED8',
      });
    }
    const filtered = ws.linkedCommittees.filter((c) => c.committeeId !== committeeId);
    ws.linkedCommittees = [record, ...filtered];
    saveWorkspace(ws);
    setImported(true);
  }

  return (
    <div className="space-y-6">
      {/* Workspace Import Action Strip */}
      <div className="border border-[#0b1220] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="eyebrow text-emerald-800">AUTHORITY VERIFIED RECORD</p>
            <p className="text-sm text-slate-700 mt-0.5">
              Import <strong>{committeeId}</strong> into your local PartyUp workspace to monitor
              filings, check statutory caps, and prepare Form 1 / Form 3X packets.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {imported ? (
            <button
              type="button"
              onClick={() => router.push('/workspace')}
              className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.08em] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Linked · Open Workspace</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={importToWorkspace}
              className="inline-flex items-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.08em] cursor-pointer"
            >
              <BadgeCheck className="w-4 h-4" />
              <span>Import into Workspace</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Filed PDFs Panel */}
      <section className="border border-[#0b1220] bg-white">
        <div className="px-5 py-4 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-emerald-300">LIVE API.OPEN.FEC.GOV FILINGS</p>
            <h2 className="text-lg font-bold mt-0.5">
              {loading
                ? 'Reading official filings from the Federal Election Commission…'
                : data
                  ? `${data.filingCount.toLocaleString()} official filings received by the FEC`
                  : 'Official FEC Filings'}
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            {data?.retrievedAt && (
              <span className="text-slate-300">Checked {formatDate(data.retrievedAt)}</span>
            )}
            <button
              type="button"
              onClick={() => void fetchLive()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:bg-white/10 text-white cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {loading && (
          <div className="p-8 flex items-center gap-3 text-sm text-slate-600 font-mono">
            <Loader2 className="w-4 h-4 animate-spin text-[#1d4ed8]" />
            <span>Querying FEC filing endpoint for {committeeId}…</span>
          </div>
        )}

        {!loading && error && (
          <div className="p-6 text-sm text-amber-900 bg-amber-50 border-t border-amber-200">
            <p className="font-semibold">Live FEC filing lookup note: {error}</p>
            <p className="mt-1 text-xs">
              You can inspect all filed PDFs directly on the official FEC portal:{' '}
              <a
                href={`https://www.fec.gov/data/committee/${committeeId}/?tab=filings`}
                target="_blank"
                rel="noreferrer"
                className="underline font-mono text-[#1d4ed8]"
              >
                fec.gov/data/committee/{committeeId}/?tab=filings ↗
              </a>
            </p>
          </div>
        )}

        {!loading && data && (
          <>
            {data.committee.firstFileDate && (
              <div className="px-5 py-3 bg-[#f8fafc] border-b border-slate-200 flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono text-slate-600">
                <span>
                  First filed: <strong className="text-[#0b1220]">{formatDate(data.committee.firstFileDate)}</strong>
                </span>
                <span>
                  Most recent filing:{' '}
                  <strong className="text-[#0b1220]">{formatDate(data.committee.lastFileDate)}</strong>
                </span>
                <span>Showing up to 15 most recent filings received by the FEC</span>
              </div>
            )}

            {data.filings.length === 0 ? (
              <div className="p-6 text-sm text-slate-600">
                No filings were returned for {committeeId} in the OpenFEC filings endpoint.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {data.filings.map((f, idx) => (
                  <article
                    key={`${f.fileNumber ?? idx}-${f.receiptDate}`}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-slate-100 border border-slate-300 text-[#0b1220]">
                          Form {f.formType}
                        </span>
                        <strong className="text-sm text-[#0b1220]">{f.reportType}</strong>
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase ${
                            f.isAmended
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {f.isAmended ? 'Amended' : 'Filed'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 font-mono">
                        Received {formatDate(f.receiptDate)}
                        {f.coverageStartDate || f.coverageEndDate
                          ? ` · Coverage ${formatDate(f.coverageStartDate)} – ${formatDate(f.coverageEndDate)}`
                          : ''}
                        {f.fileNumber ? ` · FEC-${f.fileNumber}` : ''}
                      </p>
                    </div>
                    {f.pdfUrl && (
                      <a
                        href={f.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#0b1220] bg-white hover:bg-[#0b1220] hover:text-white text-xs font-mono font-bold uppercase tracking-[0.06em] transition-colors shrink-0"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Open Official PDF</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
