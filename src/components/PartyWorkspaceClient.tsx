'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Calendar,
  Calculator,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  FileText,
  Landmark,
  Loader2,
  LogOut,
  Plus,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Wallet,
} from 'lucide-react';
import {
  clearWorkspace,
  createEmptyWorkspace,
  decodePortableReceipt,
  encodePortableReceipt,
  getMonogram,
  loadWorkspace,
  saveWorkspace,
  type LedgerEntry,
  type LinkedFecCommittee,
  type PartyWorkspace,
} from '@/lib/workspace-store';
import {
  formatDate,
  formatExactUsd,
  getJurisdictionByCode,
  jurisdictionDataset,
} from '@/lib/fec-data';
import { FEC_REPORTING_DEADLINES, OFFICIAL_SOURCES } from '@/data/fec-rules';
import { getBallotAccessRule, PATHWAY_META } from '@/data/ballot-access-51';
import { Form1PrepClient } from './Form1PrepClient';
import { PetitionPlannerWidget } from './PetitionPlannerWidget';

type TabKey =
  | 'launch'
  | 'record'
  | 'calendar'
  | 'ledger'
  | 'form1'
  | 'docs'
  | 'petitions'
  | 'handoffs'
  | 'settings';

interface SearchResultItem {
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
  lastFileDate: string | null;
  sourceUrl: string;
}

function buildIcsCalendar(partyName: string): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PARTYUP.ORG//FEC Compliance Calendar//EN',
    `X-WR-CALNAME:${partyName} — FEC Party Deadlines`,
  ];
  for (const d of FEC_REPORTING_DEADLINES) {
    const dt = d.filingDeadline.replace(/-/g, '');
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${d.id}@partyup.org`);
    lines.push(`DTSTART;VALUE=DATE:${dt}`);
    lines.push(`SUMMARY:FEC Deadline: ${d.reportName}`);
    lines.push(
      `DESCRIPTION:Close of books: ${d.closeOfBooks}. Applies to: ${d.appliesTo}. Electronic filings due 11:59 PM ET. Verify at https://www.fec.gov/help-candidates-and-committees/dates-and-deadlines/`,
    );
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function PartyWorkspaceClient() {
  const searchParams = useSearchParams();
  const [ws, setWs] = useState<PartyWorkspace | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<TabKey>('launch');

  // Creation form state
  const [partyName, setPartyName] = useState('');
  const [organizerName, setOrganizerName] = useState('');
  const [organizerEmail, setOrganizerEmail] = useState('');
  const [jurisdiction, setJurisdiction] = useState(
    (searchParams.get('jurisdiction') || 'US').toUpperCase(),
  );
  const [scope, setScope] = useState<'local' | 'state' | 'national'>('state');
  const [phase, setPhase] = useState<'forming' | 'filing' | 'organizing' | 'operating'>('forming');
  const [affiliation, setAffiliation] = useState('');
  const [goals, setGoals] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#1D4ED8');
  const [secondaryColor, setSecondaryColor] = useState('');
  const [ackBoundary, setAckBoundary] = useState(false);
  const [createError, setCreateError] = useState('');

  // Resume receipt state
  const [receiptInput, setReceiptInput] = useState('');
  const [resumeError, setResumeError] = useState('');

  // Live FEC search inside workspace
  const [fecQuery, setFecQuery] = useState('');
  const [fecLoading, setFecLoading] = useState(false);
  const [fecError, setFecError] = useState('');
  const [fecResults, setFecResults] = useState<SearchResultItem[] | null>(null);
  const [linkingId, setLinkingId] = useState('');

  // Ledger form state
  const [entryDate, setEntryDate] = useState(new Date().toISOString().slice(0, 10));
  const [entryKind, setEntryKind] = useState<'receipt' | 'disbursement'>('receipt');
  const [entryParty, setEntryParty] = useState('');
  const [entryDonorType, setEntryDonorType] = useState<LedgerEntry['donorType']>('individual');
  const [entryOccupation, setEntryOccupation] = useState('');
  const [entryEmployer, setEntryEmployer] = useState('');
  const [entryAmount, setEntryAmount] = useState('');
  const [entryMemo, setEntryMemo] = useState('');

  // Receipt copy feedback
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  useEffect(() => {
    const loaded = loadWorkspace();
    if (loaded) {
      setWs(loaded);
      setFecQuery(loaded.partyName);
    }
    setHydrated(true);
  }, []);

  function updateWs(next: PartyWorkspace) {
    saveWorkspace(next);
    setWs({ ...next, updatedAt: new Date().toISOString() });
  }

  function handleCreateWorkspace(e: React.FormEvent) {
    e.preventDefault();
    if (partyName.trim().length < 2) {
      setCreateError('Enter your party or organizing committee name.');
      return;
    }
    if (organizerName.trim().length < 2) {
      setCreateError('Enter the lead organizer or treasurer name.');
      return;
    }
    if (!ackBoundary) {
      setCreateError('Please acknowledge the PartyUp official filing boundary before opening the workspace.');
      return;
    }
    setCreateError('');
    const created = createEmptyWorkspace({
      partyName,
      organizerName,
      organizerEmail,
      jurisdiction,
      scope,
      phase,
      affiliation,
      goals: goals || 'Organize party infrastructure and verify official federal/state records.',
      primaryColor,
      secondaryColor,
    });
    updateWs(created);
    setFecQuery(created.partyName);
    setTab('record');
  }

  function handleResumeReceipt(e: React.FormEvent) {
    e.preventDefault();
    setResumeError('');
    try {
      const decoded = decodePortableReceipt(receiptInput);
      updateWs(decoded);
      setFecQuery(decoded.partyName);
      setTab('record');
    } catch (err) {
      setResumeError(err instanceof Error ? err.message : 'Could not decode receipt.');
    }
  }

  function handleUploadJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PartyWorkspace;
        if (!parsed || parsed.version !== 2 || !parsed.partyName) {
          throw new Error('Invalid .partyup.json backup file.');
        }
        updateWs(parsed);
        setFecQuery(parsed.partyName);
        setResumeError('');
      } catch (err) {
        setResumeError(err instanceof Error ? err.message : 'Invalid backup file.');
      }
    };
    reader.readAsText(file);
  }

  async function runWorkspaceFecSearch(e: React.FormEvent) {
    e.preventDefault();
    if (fecQuery.trim().length < 2) return;
    setFecLoading(true);
    setFecError('');
    try {
      const res = await fetch(`/api/fec?query=${encodeURIComponent(fecQuery.trim())}`, {
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'FEC lookup failed.');
      setFecResults(data.committees || []);
    } catch (err) {
      setFecError(err instanceof Error ? err.message : 'FEC lookup failed.');
      setFecResults(null);
    } finally {
      setFecLoading(false);
    }
  }

  async function verifyAndLinkCommittee(committeeId: string) {
    if (!ws) return;
    setLinkingId(committeeId);
    setFecError('');
    try {
      const res = await fetch(`/api/fec?committeeId=${encodeURIComponent(committeeId)}`, {
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      if (!res.ok || !data.committee) {
        throw new Error(data.error || 'Server-side FEC verification failed.');
      }
      const c = data.committee;
      const linked: LinkedFecCommittee = {
        committeeId: c.committeeId,
        name: c.name,
        committeeType: c.committeeType || 'X',
        committeeTypeFull: c.committeeTypeFull || 'Party Committee',
        partyCode: c.partyCode || null,
        partyName: c.party || 'Not reported by FEC',
        state: c.state || null,
        city: c.city || null,
        treasurer: c.treasurer || null,
        designation: c.designation || 'Unauthorized',
        filingFrequency: c.filingFrequency || 'Not reported',
        sourceUrl: c.sourceUrl,
        verifiedAt: data.retrievedAt || new Date().toISOString(),
      };
      const next: PartyWorkspace = {
        ...ws,
        linkedCommittees: [linked, ...ws.linkedCommittees.filter((x) => x.committeeId !== linked.committeeId)],
      };
      updateWs(next);
    } catch (err) {
      setFecError(err instanceof Error ? err.message : 'Could not verify committee.');
    } finally {
      setLinkingId('');
    }
  }

  function unlinkCommittee(committeeId: string) {
    if (!ws) return;
    updateWs({
      ...ws,
      linkedCommittees: ws.linkedCommittees.filter((c) => c.committeeId !== committeeId),
    });
  }

  function addLedgerEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!ws) return;
    const amt = Number(entryAmount);
    if (!entryParty.trim() || !Number.isFinite(amt) || amt <= 0) return;
    const item: LedgerEntry = {
      id: `LE-${Date.now().toString(36)}`,
      date: entryDate,
      kind: entryKind,
      counterparty: entryParty.trim(),
      donorType: entryKind === 'receipt' ? entryDonorType : undefined,
      occupation: entryKind === 'receipt' ? entryOccupation.trim() || undefined : undefined,
      employer: entryKind === 'receipt' ? entryEmployer.trim() || undefined : undefined,
      amount: Math.round(amt * 100) / 100,
      memo: entryMemo.trim(),
    };
    updateWs({ ...ws, ledger: [item, ...ws.ledger] });
    setEntryParty('');
    setEntryOccupation('');
    setEntryEmployer('');
    setEntryAmount('');
    setEntryMemo('');
  }

  function deleteLedgerEntry(id: string) {
    if (!ws) return;
    updateWs({ ...ws, ledger: ws.ledger.filter((x) => x.id !== id) });
  }

  function exportLedgerCsv() {
    if (!ws) return;
    const header = 'date,kind,counterparty,donor_type,occupation,employer,amount_usd,memo,status';
    const rows = ws.ledger.map((e) =>
      [
        e.date,
        e.kind,
        `"${e.counterparty.replace(/"/g, '""')}"`,
        e.donorType || '',
        `"${(e.occupation || '').replace(/"/g, '""')}"`,
        `"${(e.employer || '').replace(/"/g, '""')}"`,
        e.amount.toFixed(2),
        `"${(e.memo || '').replace(/"/g, '""')}"`,
        'ORGANIZER_LOCAL_DRAFT_NOT_FILED',
      ].join(','),
    );
    const blob = new Blob([[header, ...rows].join('\n') + '\n'], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ws.partyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-local-ledger.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadIcs() {
    if (!ws) return;
    const ics = buildIcsCalendar(ws.partyName);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'partyup-fec-deadlines-2026-2027.ics';
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadBackupJson() {
    if (!ws) return;
    const blob = new Blob([JSON.stringify(ws, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ws.partyName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.partyup.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const ledgerStats = useMemo(() => {
    if (!ws) return { receipts: 0, disbursements: 0, net: 0, donorAggregates: new Map<string, number>() };
    let receipts = 0;
    let disbursements = 0;
    const donorAggregates = new Map<string, number>();
    for (const e of ws.ledger) {
      if (e.kind === 'receipt') {
        receipts += e.amount;
        const key = e.counterparty.toLowerCase();
        donorAggregates.set(key, (donorAggregates.get(key) || 0) + e.amount);
      } else {
        disbursements += e.amount;
      }
    }
    return { receipts, disbursements, net: receipts - disbursements, donorAggregates };
  }, [ws]);

  if (!hydrated) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-sm font-mono text-slate-600">
        Loading local workspace…
      </div>
    );
  }

  // ONBOARDING / RESUME VIEW
  if (!ws) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7 border border-[#0b1220] bg-white">
          <div className="px-6 py-5 bg-[#0b1220] text-white">
            <p className="eyebrow text-blue-300">PRIVATE LOCAL-FIRST WORKSPACE</p>
            <h1 className="text-2xl sm:text-3xl font-black mt-1">
              Open a Party Operating Workspace
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
              Stored locally in your browser with portable recovery receipts — zero server accounts,
              zero passwords, and zero custody of government credentials.
            </p>
          </div>

          <form onSubmit={handleCreateWorkspace} className="p-6 space-y-5">
            {/* Live Identity Preview */}
            <div className="p-4 border border-slate-200 bg-[#f8fafc] flex items-center gap-4">
              <div
                className="h-12 w-12 flex items-center justify-center text-white font-mono font-bold text-lg shrink-0"
                style={{
                  backgroundColor: primaryColor,
                  borderBottom: secondaryColor ? `4px solid ${secondaryColor}` : undefined,
                }}
              >
                {getMonogram(partyName || 'PU')}
              </div>
              <div className="min-w-0">
                <strong className="block text-base text-[#0b1220] truncate">
                  {partyName || 'Your Political Party'}
                </strong>
                <span className="text-xs font-mono text-slate-500">
                  {jurisdiction} · {scope} · {phase} · Identity color applies to identity zones only
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block sm:col-span-2">
                <span className="block eyebrow text-slate-600 mb-1">Party or Committee Name *</span>
                <input
                  type="text"
                  required
                  value={partyName}
                  onChange={(e) => setPartyName(e.target.value)}
                  placeholder="e.g. Civic Commons Party of Texas"
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">Lead Organizer / Treasurer *</span>
                <input
                  type="text"
                  required
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">Organizer Contact Email</span>
                <input
                  type="email"
                  value={organizerEmail}
                  onChange={(e) => setOrganizerEmail(e.target.value)}
                  placeholder="organizer@yourparty.org"
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">Primary Jurisdiction</span>
                <select
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="US">US — National / Multi-State</option>
                  {jurisdictionDataset.jurisdictions.map((j) => (
                    <option key={j.code} value={j.code}>
                      {j.code} — {j.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">Organizing Scope</span>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value as typeof scope)}
                  className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="local">Local / County</option>
                  <option value="state">State</option>
                  <option value="national">National / Multi-State</option>
                </select>
              </label>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">Current Operating Stage</span>
                <select
                  value={phase}
                  onChange={(e) => setPhase(e.target.value as typeof phase)}
                  className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="forming">Forming / Founding Circle</option>
                  <option value="filing">Filing / Committee Registration</option>
                  <option value="organizing">Organizing / Ballot Access</option>
                  <option value="operating">Operating / Active Reporting</option>
                </select>
              </label>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">Affiliation (Optional)</span>
                <input
                  type="text"
                  value={affiliation}
                  onChange={(e) => setAffiliation(e.target.value)}
                  placeholder="Independent, coalition, parent party…"
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              <div className="block">
                <span className="block eyebrow text-slate-600 mb-1">Primary Party Color</span>
                <div className="flex items-center gap-2 border border-slate-300 px-3 py-1.5">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value.toUpperCase())}
                    aria-label="Primary party color"
                  />
                  <span className="font-mono text-xs font-bold">{primaryColor}</span>
                </div>
              </div>

              <div className="block">
                <span className="block eyebrow text-slate-600 mb-1">Secondary Color (Optional)</span>
                {secondaryColor ? (
                  <div className="flex items-center justify-between gap-2 border border-slate-300 px-3 py-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value.toUpperCase())}
                        aria-label="Secondary party color"
                      />
                      <span className="font-mono text-xs font-bold">{secondaryColor}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSecondaryColor('')}
                      className="text-[11px] font-mono text-slate-500 hover:text-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSecondaryColor('#047857')}
                    className="w-full border border-dashed border-slate-400 px-3 py-2 text-xs font-mono text-slate-600 hover:border-[#0b1220] cursor-pointer"
                  >
                    + Add Secondary Color
                  </button>
                )}
              </div>

              <label className="block sm:col-span-2">
                <span className="block eyebrow text-slate-600 mb-1">First Concrete Objective</span>
                <textarea
                  rows={2}
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="What must become true first? (Remains private inside your browser)"
                  className="w-full border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>

            <label className="flex items-start gap-3 p-3.5 border border-[#0b1220] bg-[#f8fafc] cursor-pointer">
              <input
                type="checkbox"
                checked={ackBoundary}
                onChange={(e) => setAckBoundary(e.target.checked)}
                className="mt-1"
              />
              <span className="text-xs text-slate-800 leading-relaxed">
                <strong className="block text-[#0b1220]">
                  I understand PartyUp does not submit government filings *
                </strong>
                Authorized officers file directly with the FEC, IRS, or state election authority.
                Local drafts and ledgers are never represented as official filings.
              </span>
            </label>

            {createError && (
              <p className="text-xs font-semibold text-red-700" role="alert">
                {createError}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer"
            >
              <span>Create Private Party Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </section>

        {/* Resume Existing Workspace Panel */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="border border-[#0b1220] bg-white p-6 space-y-4">
            <p className="eyebrow text-[#1d4ed8]">ALREADY STARTED?</p>
            <h2 className="text-xl font-bold text-[#0b1220]">
              Restore via Portable Receipt or Backup File
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Paste your <code className="bg-slate-100 px-1">PU-V2-...</code> recovery receipt or
              upload a saved <code className="bg-slate-100 px-1">.partyup.json</code> file to resume
              your workspace on this device.
            </p>

            <form onSubmit={handleResumeReceipt} className="space-y-3">
              <textarea
                rows={3}
                value={receiptInput}
                onChange={(e) => setReceiptInput(e.target.value)}
                placeholder="Paste PU-V2-... portable receipt string"
                className="w-full border border-slate-300 px-3 py-2 text-xs font-mono"
              />
              <button
                type="submit"
                disabled={!receiptInput.trim()}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0b1220] hover:bg-[#1d4ed8] disabled:bg-slate-400 text-white px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.08em] cursor-pointer"
              >
                <span>Open Workspace From Receipt</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="pt-3 border-t border-slate-200">
              <label className="inline-flex items-center gap-2 px-4 py-2 border border-[#0b1220] hover:bg-slate-50 text-xs font-mono font-semibold uppercase cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload .partyup.json Backup</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleUploadJson}
                  className="hidden"
                />
              </label>
            </div>

            {resumeError && (
              <p className="text-xs text-red-700 font-medium" role="alert">
                {resumeError}
              </p>
            )}
          </div>

          <div className="border border-slate-300 bg-[#0b1220] text-white p-6 space-y-3">
            <p className="eyebrow text-emerald-300">WHAT YOU GET INSIDE</p>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <li>• Live FEC committee search &amp; server-side ID verification (zero 429s)</li>
              <li>• 2026–2027 statutory FEC reporting calendar with .ics export</li>
              <li>• Local finance ledger with automatic $200 itemization &amp; cap alerts</li>
              <li>• FEC Form 1 &amp; IRS Section 527 preparation packet generator</li>
              <li>• State-scoped election authority handoffs &amp; petition drive planner</li>
            </ul>
          </div>
        </aside>
      </div>
    );
  }

  // ACTIVE WORKSPACE VIEW
  const jurisdictionObj =
    ws.jurisdiction && ws.jurisdiction !== 'US' ? getJurisdictionByCode(ws.jurisdiction) : undefined;
  const ballotRule =
    ws.jurisdiction && ws.jurisdiction !== 'US' ? getBallotAccessRule(ws.jurisdiction) : undefined;
  const portableReceipt = encodePortableReceipt(ws);

  const navTabs: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'launch', label: 'Launch Checklist', icon: Rocket },
    { key: 'record', label: 'FEC Record Desk', icon: Landmark },
    { key: 'calendar', label: 'Deadlines (.ics)', icon: Calendar },
    { key: 'ledger', label: 'Local Ledger', icon: Wallet },
    { key: 'form1', label: 'Form 1 & 527', icon: FileCheck2 },
    { key: 'docs', label: 'Governance & Docs', icon: FileText },
    { key: 'petitions', label: 'Petitions', icon: Calculator },
    { key: 'handoffs', label: 'Authority Handoffs', icon: Building2 },
    { key: 'settings', label: 'Identity & Receipt', icon: Settings },
  ];

  const checklistItems = [
    { id: 'name', label: 'Verify party name distinctiveness & check FEC records / word-count limits', href: '/registry' },
    { id: 'officers', label: 'Recruit independent Chair, Treasurer, Assistant Treasurer, and Secretary', href: '/tools/bylaws-builder' },
    { id: 'bylaws', label: 'Adopt founding bylaws & conflict-of-interest policy (counsel reviewed)', href: '/tools/bylaws-builder' },
    { id: 'ein', label: 'Obtain free IRS Employer Identification Number (EIN — Section 527 Political Org)', href: '/tools/banking-resolution' },
    { id: 'bank', label: 'Pass Banking Resolution & open segregated committee checking account(s)', href: '/tools/banking-resolution' },
    { id: 'filing', label: 'File FEC Form 1 (within 10 days of trigger) and/or State Committee Registration', href: '/tools/form-1-prep' },
    { id: 'security', label: 'Enable domain registrar lock, SPF/DMARC email, and hardware MFA (CISA)', href: '/sources' },
    { id: 'disclaimers', label: 'Publish 11 CFR 110.11 Paid-For-By disclaimers & 5-point donor attestation', href: '/tools/disclaimers' },
    { id: 'budget', label: 'Finalize Year-1 launch budget & statutory donor-pyramid plan', href: '/tools/launch-budget' },
    { id: 'ballot', label: 'Launch jurisdiction ballot-access / voter-registration drive & verify official FEC ID', href: '/ballot-access' },
  ];
  const checklistState = ws.launchChecklist || {};
  const checklistDoneCount = checklistItems.filter((i) => checklistState[i.id]).length;

  function toggleChecklist(id: string) {
    if (!ws) return;
    updateWs({
      ...ws,
      launchChecklist: { ...(ws.launchChecklist || {}), [id]: !checklistState[id] },
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Workspace Sidebar */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="border border-[#0b1220] bg-white p-4 space-y-4">
          <div className="flex items-center gap-3">
            <div
              className="h-11 w-11 flex items-center justify-center text-white font-mono font-bold text-base shrink-0"
              style={{
                backgroundColor: ws.primaryColor,
                borderBottom: ws.secondaryColor ? `4px solid ${ws.secondaryColor}` : undefined,
              }}
            >
              {getMonogram(ws.partyName)}
            </div>
            <div className="min-w-0">
              <p className="eyebrow text-slate-500">PARTY WORKSPACE</p>
              <h1 className="text-sm font-bold text-[#0b1220] truncate">{ws.partyName}</h1>
              <span className="text-[11px] font-mono text-slate-500">
                {ws.jurisdiction} · {ws.scope} · {ws.phase}
              </span>
            </div>
          </div>

          <nav className="space-y-1" aria-label="Workspace modules">
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-mono uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0b1220] text-white font-bold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
            <button
              type="button"
              onClick={downloadBackupJson}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-300 hover:border-[#0b1220] text-[11px] font-mono uppercase cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .partyup.json</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clearWorkspace();
                setWs(null);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-mono uppercase text-slate-500 hover:text-red-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Close Local Workspace</span>
            </button>
          </div>
        </div>

        <div className="border border-slate-300 bg-white p-4 text-xs space-y-1.5">
          <p className="eyebrow text-emerald-800">LINKED FEC RECORDS</p>
          <p className="font-mono text-lg font-black text-[#0b1220]">{ws.linkedCommittees.length}</p>
          <p className="text-slate-600">
            {ws.linkedCommittees.length
              ? ws.linkedCommittees.map((c) => c.committeeId).join(', ')
              : 'No federal FEC committee linked yet.'}
          </p>
        </div>
      </aside>

      {/* Main Workspace Stage */}
      <section className="lg:col-span-9 space-y-6">
        {/* TAB 0: LAUNCH CHECKLIST */}
        {tab === 'launch' && (
          <div className="space-y-6">
            <div className="border border-[#0b1220] bg-[#0b1220] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="eyebrow text-emerald-300">FOUNDER READINESS TRACKER · LOCAL PREP ONLY</p>
                <h2 className="text-2xl font-black mt-1">
                  {ws.partyName} — Launch Progress ({checklistDoneCount}/{checklistItems.length})
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Check off preparation steps locally as you complete them. Government filing status
                  is verified strictly through the FEC Record Desk — never by a checkbox.
                </p>
              </div>
              <Link
                href={`/start${ws.jurisdiction !== 'US' ? `?state=${ws.jurisdiction}` : ''}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-mono font-bold uppercase shrink-0"
              >
                <span>Open Full Wizard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {ballotRule && jurisdictionObj && (
              <div className="border-2 border-[#1d4ed8] bg-white p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="eyebrow text-[#1d4ed8]">
                      {jurisdictionObj.name.toUpperCase()} QUALIFICATION PATHWAY
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase border ${PATHWAY_META[ballotRule.pathway].badgeClass}`}
                    >
                      {PATHWAY_META[ballotRule.pathway].short}
                    </span>
                  </div>
                  <Link
                    href={`/states/${jurisdictionObj.slug}`}
                    className="text-xs font-mono font-bold text-[#1d4ed8] hover:underline"
                  >
                    Open {jurisdictionObj.code} Hub →
                  </Link>
                </div>
                <p className="text-sm font-bold text-[#0b1220]">{ballotRule.pathwayLabel}</p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong className="font-mono">{ballotRule.statute}:</strong> {ballotRule.formula}
                </p>
                {ballotRule.geographicDistribution && (
                  <p className="text-xs text-amber-900 font-medium">
                    Geographic Distribution Rule: {ballotRule.geographicDistribution}
                  </p>
                )}
              </div>
            )}

            <div className="border border-[#0b1220] bg-white divide-y divide-slate-200">
              {checklistItems.map((item, idx) => {
                const done = Boolean(checklistState[item.id]);
                return (
                  <div
                    key={item.id}
                    className={`px-5 py-3.5 flex items-center justify-between gap-4 ${
                      done ? 'bg-emerald-50/40' : ''
                    }`}
                  >
                    <label className="flex items-center gap-3 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleChecklist(item.id)}
                      />
                      <span className="font-mono text-xs text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className={`text-sm ${done ? 'line-through text-slate-500' : 'text-[#0b1220] font-medium'}`}>
                        {item.label}
                      </span>
                    </label>
                    <Link
                      href={item.href}
                      className="text-xs font-mono font-bold text-[#1d4ed8] hover:underline shrink-0"
                    >
                      Open Tool →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 1: OFFICIAL FEC RECORD DESK */}
        {tab === 'record' && (
          <div className="space-y-6">
            <div className="border border-[#0b1220] bg-[#0b1220] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="eyebrow text-emerald-300">REALITY DESK · LIVE API.OPEN.FEC.GOV</p>
                <h2 className="text-2xl font-black mt-1">
                  Link &amp; verify official FEC party committees.
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  Every linked ID is re-fetched server-side from the Federal Election Commission before saving.
                </p>
              </div>
              <Link
                href="/registry"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-[#0b1220] text-xs font-mono font-bold uppercase shrink-0"
              >
                <span>Browse Official Registry</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Linked Committees */}
            {ws.linkedCommittees.length > 0 && (
              <div className="space-y-3">
                <p className="eyebrow text-emerald-800">VERIFIED LINKED COMMITTEES ({ws.linkedCommittees.length})</p>
                {ws.linkedCommittees.map((c) => (
                  <article key={c.committeeId} className="border border-[#0b1220] bg-white p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-emerald-800">
                          <BadgeCheck className="w-4 h-4" />
                          <span className="font-bold">{c.committeeId}</span>
                          <span>·</span>
                          <span>{c.committeeTypeFull}</span>
                          {c.state && <span>· {c.state}</span>}
                        </div>
                        <h3 className="text-lg font-bold text-[#0b1220] mt-1">{c.name}</h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {c.partyName} · Treasurer: {c.treasurer || 'Not listed'} · Verified {formatDate(c.verifiedAt)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <Link
                          href={`/committee/${c.committeeId}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#1d4ed8] text-white text-xs font-mono font-bold uppercase"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Open Filed PDFs</span>
                        </Link>
                        <a
                          href={c.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#0b1220] text-xs font-mono font-semibold uppercase"
                        >
                          <span>FEC.gov</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => unlinkCommittee(c.committeeId)}
                          className="p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                          aria-label={`Remove ${c.committeeId}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Live FEC Search Box */}
            <div className="border border-[#0b1220] bg-white p-6 space-y-4">
              <div>
                <p className="eyebrow text-[#1d4ed8]">SEARCH OFFICIAL FEC REGISTRY</p>
                <h3 className="text-lg font-bold text-[#0b1220] mt-0.5">
                  Find an existing party committee by legal name or FEC ID
                </h3>
              </div>

              <form onSubmit={runWorkspaceFecSearch} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={fecQuery}
                    onChange={(e) => setFecQuery(e.target.value)}
                    placeholder="e.g. C00255695 or Libertarian National Committee"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={fecLoading || fecQuery.trim().length < 2}
                  className="inline-flex items-center justify-center gap-2 bg-[#1d4ed8] hover:bg-[#1e40af] disabled:bg-slate-400 text-white px-5 py-2.5 text-xs font-mono font-bold uppercase cursor-pointer"
                >
                  {fecLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>Search FEC</span>
                </button>
              </form>

              {fecError && (
                <p className="text-xs text-red-700 font-medium" role="alert">
                  {fecError}
                </p>
              )}

              {fecResults !== null && (
                <div className="divide-y divide-slate-200 border border-slate-200">
                  {fecResults.length === 0 ? (
                    <div className="p-5 text-sm text-slate-600">
                      No federal FEC party committee matched &ldquo;{fecQuery}&rdquo;. If your party
                      is state- or local-only, open the <strong>Authority Handoffs</strong> tab.
                    </div>
                  ) : (
                    fecResults.map((r) => {
                      const alreadyLinked = ws.linkedCommittees.some((x) => x.committeeId === r.committeeId);
                      return (
                        <div key={r.committeeId} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-mono text-slate-500">
                              <strong className="text-[#0b1220]">{r.committeeId}</strong> · {r.committeeTypeFull}{' '}
                              {r.state ? `· ${r.state}` : ''}
                            </p>
                            <p className="text-sm font-bold text-[#0b1220]">{r.name}</p>
                            <p className="text-xs text-slate-600">
                              {r.party || 'Party not listed'} · Last filed {formatDate(r.lastFileDate)}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={alreadyLinked || linkingId === r.committeeId}
                            onClick={() => void verifyAndLinkCommittee(r.committeeId)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0b1220] hover:bg-[#1d4ed8] disabled:bg-emerald-700 text-white text-xs font-mono font-bold uppercase cursor-pointer shrink-0"
                          >
                            {alreadyLinked ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Linked</span>
                              </>
                            ) : linkingId === r.committeeId ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Verifying…</span>
                              </>
                            ) : (
                              <>
                                <BadgeCheck className="w-3.5 h-3.5" />
                                <span>Verify &amp; Link</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: COMPLIANCE CALENDAR */}
        {tab === 'calendar' && (
          <div className="border border-[#0b1220] bg-white">
            <div className="px-5 py-4 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow text-blue-300">STATUTORY FEC FORM 3X SCHEDULE · 2026–2027</p>
                <h2 className="text-lg font-bold">Federal Party Committee Reporting Deadlines</h2>
              </div>
              <button
                type="button"
                onClick={downloadIcs}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-mono font-bold uppercase cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .ics Calendar</span>
              </button>
            </div>
            <div className="divide-y divide-slate-200">
              {FEC_REPORTING_DEADLINES.map((d) => (
                <article key={d.id} className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-slate-100 border border-slate-300">
                        {d.schedule.replace('_', '-')}
                      </span>
                      <strong className="text-sm text-[#0b1220]">{d.reportName}</strong>
                      {d.weekendOrHoliday && (
                        <span className="px-1.5 py-0.5 text-[10px] font-mono bg-amber-100 text-amber-900 border border-amber-300">
                          Weekend/Holiday — Not Extended
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{d.appliesTo}</p>
                    {d.notes && <p className="text-xs text-amber-900 mt-1">{d.notes}</p>}
                  </div>
                  <div className="text-left sm:text-right font-mono text-xs shrink-0">
                    <div className="text-slate-500">Close: {formatDate(d.closeOfBooks)}</div>
                    <div className="font-bold text-[#1d4ed8] text-sm">Due {formatDate(d.filingDeadline)}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: LOCAL COMPLIANCE LEDGER */}
        {tab === 'ledger' && (
          <div className="space-y-6">
            <div className="border border-[#0b1220] bg-white">
              <div className="px-5 py-4 bg-[#0b1220] text-white flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow text-amber-300">LOCAL ORGANIZER LEDGER — NOT FILED WITH FEC</p>
                  <h2 className="text-lg font-bold">Private Receipts &amp; Disbursements Tracker</h2>
                </div>
                <button
                  type="button"
                  onClick={exportLedgerCsv}
                  disabled={ws.ledger.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/25 hover:bg-white/10 disabled:opacity-40 text-xs font-mono uppercase cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 bg-[#f8fafc]">
                <div className="p-4">
                  <span className="eyebrow text-slate-500">Local Receipts</span>
                  <strong className="block text-xl font-mono font-black text-emerald-800 mt-1">
                    {formatExactUsd(ledgerStats.receipts)}
                  </strong>
                </div>
                <div className="p-4">
                  <span className="eyebrow text-slate-500">Local Disbursements</span>
                  <strong className="block text-xl font-mono font-black text-[#0b1220] mt-1">
                    {formatExactUsd(ledgerStats.disbursements)}
                  </strong>
                </div>
                <div className="p-4">
                  <span className="eyebrow text-slate-500">Net Local Balance</span>
                  <strong className="block text-xl font-mono font-black text-[#1d4ed8] mt-1">
                    {formatExactUsd(ledgerStats.net)}
                  </strong>
                </div>
              </div>

              <form onSubmit={addLedgerEntry} className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border-b border-slate-200">
                <input
                  type="date"
                  required
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                  className="border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                <select
                  value={entryKind}
                  onChange={(e) => setEntryKind(e.target.value as 'receipt' | 'disbursement')}
                  className="border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  <option value="receipt">Receipt (Contribution / Transfer)</option>
                  <option value="disbursement">Disbursement (Expense)</option>
                </select>
                <input
                  type="text"
                  required
                  value={entryParty}
                  onChange={(e) => setEntryParty(e.target.value)}
                  placeholder={entryKind === 'receipt' ? 'Donor full name *' : 'Payee / vendor name *'}
                  className="border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={entryAmount}
                  onChange={(e) => setEntryAmount(e.target.value)}
                  placeholder="Amount (USD) *"
                  className="border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                {entryKind === 'receipt' && (
                  <>
                    <select
                      value={entryDonorType}
                      onChange={(e) => setEntryDonorType(e.target.value as LedgerEntry['donorType'])}
                      className="border border-slate-300 px-3 py-2 text-xs bg-white"
                    >
                      <option value="individual">Individual</option>
                      <option value="multicandidate_pac">Multicandidate PAC</option>
                      <option value="nonmulticandidate_pac">Nonmulticandidate PAC</option>
                      <option value="party_transfer">Party Transfer</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      type="text"
                      value={entryOccupation}
                      onChange={(e) => setEntryOccupation(e.target.value)}
                      placeholder="Occupation (req > $200)"
                      className="border border-slate-300 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={entryEmployer}
                      onChange={(e) => setEntryEmployer(e.target.value)}
                      placeholder="Employer (req > $200)"
                      className="border border-slate-300 px-3 py-2 text-xs"
                    />
                  </>
                )}
                <input
                  type="text"
                  value={entryMemo}
                  onChange={(e) => setEntryMemo(e.target.value)}
                  placeholder="Memo / purpose"
                  className="border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-4 py-2 text-xs font-mono font-bold uppercase cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Entry</span>
                </button>
              </form>

              <div className="divide-y divide-slate-200">
                {ws.ledger.length === 0 ? (
                  <p className="p-6 text-sm text-slate-600 text-center">
                    No local entries recorded yet. Entries stay strictly inside your browser and
                    automatically check the $200 FEC Schedule A itemization threshold and annual
                    federal donor limits.
                  </p>
                ) : (
                  ws.ledger.map((e) => {
                    const ytd = ledgerStats.donorAggregates.get(e.counterparty.toLowerCase()) || 0;
                    const itemizeFlag = e.kind === 'receipt' && e.donorType === 'individual' && ytd > 200;
                    const capFlag = e.kind === 'receipt' && e.donorType === 'individual' && ytd > 10000;
                    return (
                      <div key={e.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-slate-500">{e.date}</span>
                            <span
                              className={`px-1.5 py-0.5 font-mono uppercase text-[10px] font-bold ${
                                e.kind === 'receipt'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-700 border border-slate-300'
                              }`}
                            >
                              {e.kind}
                            </span>
                            <strong className="text-sm text-[#0b1220]">{e.counterparty}</strong>
                            {itemizeFlag && (
                              <span className="px-1.5 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 font-mono text-[10px]">
                                &gt;$200 Itemize
                              </span>
                            )}
                            {capFlag && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 font-mono text-[10px]">
                                <AlertTriangle className="w-3 h-3" /> &gt;$10k State Cap
                              </span>
                            )}
                          </div>
                          {(e.occupation || e.employer || e.memo) && (
                            <p className="text-slate-500 mt-0.5">
                              {[e.occupation, e.employer, e.memo].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <strong className="font-mono text-sm">
                            {e.kind === 'receipt' ? '+' : '-'}
                            {formatExactUsd(e.amount)}
                          </strong>
                          <button
                            type="button"
                            onClick={() => deleteLedgerEntry(e.id)}
                            className="text-slate-400 hover:text-red-700 cursor-pointer"
                            aria-label="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: FORM 1 & IRS 527 */}
        {tab === 'form1' && <Form1PrepClient />}

        {/* TAB 5B: GOVERNANCE & COMPLIANCE DOCUMENTS HUB */}
        {tab === 'docs' && (
          <div className="space-y-6">
            <div className="border border-[#0b1220] bg-[#0b1220] text-white p-6">
              <p className="eyebrow text-amber-300">ORGANIZER DRAFTS · COUNSEL-READY PACKETS</p>
              <h2 className="text-2xl font-black mt-1">Governance, Banking &amp; Compliance Templates</h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Generate printable drafts and ready-to-paste legal notices locally in your browser.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  eyebrow: 'GOVERNANCE',
                  title: 'Party Bylaws & Founding Charter',
                  desc: 'Officer separation, treasurer controls, quorum rules, dual-signature policy, CISA security, and nomination procedures.',
                  href: '/tools/bylaws-builder',
                },
                {
                  eyebrow: 'TREASURY & BANKING',
                  title: 'Committee Banking Resolution & EIN Kit',
                  desc: 'Printable officer incumbency certificate, segregated federal/state account authorization, and IRS Form SS-4 cheat sheet.',
                  href: '/tools/banking-resolution',
                },
                {
                  eyebrow: '11 CFR 110.11 & IRC § 6113',
                  title: 'Paid-For-By Disclaimers & Donor Attestations',
                  desc: 'Boxed web/print/email disclaimers, tax non-deductibility notice, Best-Efforts statement, and 5-point donor screening checkboxes.',
                  href: '/tools/disclaimers',
                },
                {
                  eyebrow: 'FINANCIAL PLANNING',
                  title: 'Launch Budget & Donor Pyramid Modeler',
                  desc: 'Editable infrastructure, legal, and petition budget with automatic $1k/$25k/$50k federal compliance trigger alerts.',
                  href: '/tools/launch-budget',
                },
              ].map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="border border-[#0b1220] bg-white hover:bg-slate-50 p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div>
                    <span className="eyebrow text-[#1d4ed8]">{card.eyebrow}</span>
                    <h3 className="text-base font-bold text-[#0b1220] mt-1">{card.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{card.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#0b1220] uppercase">
                    <span>Open Builder</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PETITION PLANNER */}
        {tab === 'petitions' && (
          <PetitionPlannerWidget
            defaultJurisdiction={jurisdictionObj?.name || ws.jurisdiction}
            defaultTarget={ballotRule?.statutoryFixedThreshold ?? 10000}
          />
        )}

        {/* TAB 6: AUTHORITY HANDOFFS */}
        {tab === 'handoffs' && (
          <div className="space-y-6">
            <div className="border border-[#0b1220] bg-white p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#1d4ed8]">
                <ShieldCheck className="w-5 h-5" />
                <p className="eyebrow">EXPLICIT AUTHORITY ROUTING · {ws.jurisdiction}</p>
              </div>
              <h2 className="text-xl font-bold text-[#0b1220]">
                Official Government Systems for {ws.partyName}
              </h2>
              <p className="text-sm text-slate-600">
                PartyUp never asks for your FECFile+, IRS, or state filing passwords. Continue
                directly in the official portals below:
              </p>

              {jurisdictionObj && (
                <div className="p-4 border-2 border-[#1d4ed8] bg-blue-50/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-[#0b1220]">
                      Your State Hub: {jurisdictionObj.name} ({jurisdictionObj.code})
                    </strong>
                    <Link
                      href={`/states/${jurisdictionObj.slug}`}
                      className="text-xs font-mono font-bold text-[#1d4ed8] underline"
                    >
                      Open full {jurisdictionObj.code} hub →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {jurisdictionObj.disclosureAgencies.map((a) => (
                      <a
                        key={a.url}
                        href={a.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 bg-white border border-slate-300 hover:border-[#1d4ed8] text-xs flex items-center justify-between gap-2"
                      >
                        <span className="font-semibold text-[#0b1220]">{a.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#1d4ed8] shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {OFFICIAL_SOURCES.slice(0, 8).map((src) => (
                  <a
                    key={src.id}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-4 border border-slate-200 hover:border-[#0b1220] bg-[#f8fafc] flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="eyebrow text-slate-500">{src.authority}</span>
                      <strong className="block text-sm text-[#0b1220] mt-0.5">{src.title}</strong>
                      <p className="text-xs text-slate-600 mt-1">{src.description}</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#1d4ed8] shrink-0 mt-1" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: IDENTITY & PORTABLE RECEIPT */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-[#0b1220] bg-white p-6 space-y-4">
              <p className="eyebrow text-[#1d4ed8]">PARTY IDENTITY ZONES</p>
              <h2 className="text-lg font-bold text-[#0b1220]">Colors &amp; Operating Phase</h2>
              <p className="text-xs text-slate-600">
                Party colors appear exclusively in identity marks — never in status, verification,
                or compliance controls.
              </p>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">Primary Identity Color</span>
                <div className="flex items-center gap-2 border border-slate-300 px-3 py-2">
                  <input
                    type="color"
                    value={ws.primaryColor}
                    onChange={(e) =>
                      updateWs({ ...ws, primaryColor: e.target.value.toUpperCase() })
                    }
                  />
                  <span className="font-mono text-xs font-bold">{ws.primaryColor}</span>
                </div>
              </label>

              <label className="block">
                <span className="block eyebrow text-slate-600 mb-1">Operating Phase</span>
                <select
                  value={ws.phase}
                  onChange={(e) =>
                    updateWs({ ...ws, phase: e.target.value as PartyWorkspace['phase'] })
                  }
                  className="w-full border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="forming">Forming</option>
                  <option value="filing">Filing</option>
                  <option value="organizing">Organizing</option>
                  <option value="operating">Operating</option>
                </select>
              </label>
            </div>

            <div className="border border-[#0b1220] bg-white p-6 space-y-4">
              <p className="eyebrow text-emerald-800">PORTABLE RECOVERY RECEIPT</p>
              <h2 className="text-lg font-bold text-[#0b1220]">Move Across Devices</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Copy this encoded <code className="bg-slate-100 px-1">PU-V2-...</code> receipt
                (includes your identity and verified FEC IDs) or download the complete{' '}
                <code className="bg-slate-100 px-1">.partyup.json</code> backup (also includes your
                local ledger).
              </p>
              <textarea
                readOnly
                rows={4}
                value={portableReceipt}
                className="w-full border border-slate-300 bg-[#f8fafc] p-2.5 text-[11px] font-mono break-all"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(portableReceipt);
                    setCopiedReceipt(true);
                    setTimeout(() => setCopiedReceipt(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#0b1220] hover:bg-[#1d4ed8] text-white px-4 py-2 text-xs font-mono font-bold uppercase cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedReceipt ? 'Copied!' : 'Copy Receipt'}</span>
                </button>
                <button
                  type="button"
                  onClick={downloadBackupJson}
                  className="inline-flex items-center gap-1.5 border border-[#0b1220] px-4 py-2 text-xs font-mono font-bold uppercase cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Full JSON Backup</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
